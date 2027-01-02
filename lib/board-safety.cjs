const {randomUUID} = require("node:crypto");

// All automated writers for the same spreadsheet must share this lock.
// A long lease exceeds the hosting function's maximum execution time.
async function redis(command) {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) throw Error("Shared board storage is not configured.");
  const response = await fetch(url, {method:"POST", headers: {
    Authorization: "Bearer " + token, "Content-Type":"application/json"
  }, body:JSON.stringify(command), signal:AbortSignal.timeout(5000)});
  const data = await response.json();
  if (!response.ok || data.error) throw Error("Shared board storage request failed.");
  return data.result;
}
async function withBoardLock(id, action) {
  if (!id) throw Error("Missing spreadsheet ID.");
  const key = "arc:board-lock:" + id, owner = randomUUID();
  if (await redis(["SET",key,owner,"NX","EX",1200]) !== "OK") {
    throw Error("Board is busy. Please retry shortly.");
  }
  try { return await action(); }
  finally {
    try { await redis(["EVAL","if redis.call('get',KEYS[1]) == ARGV[1] then return redis.call('del',KEYS[1]) else return 0 end",1,key,owner]); }
    catch { console.error("BOARD LOCK RELEASE FAILED",key); }
  }
}
async function recordFailure(eventId, details) {
  // No buyer address, phone, email or card data in durable failure tracking.
  await redis(["SET","arc:zeffy-review:"+eventId,JSON.stringify(details),"EX",60*60*24*90]);
}
async function clearFailure(eventId) {
  await redis(["DEL","arc:zeffy-review:"+eventId]);
}
async function retryRead(url, options = {}) {
  // Retry only reads; a write may have succeeded even if the connection failed.
  if (options.method && options.method !== "GET") return fetch(url,options);
  let response;
  for (let i=0;i<4;i++) {
    response = await fetch(url,options);
    if (![429,500,502,503,504].includes(response.status) || i===3) return response;
    const delay = Number(response.headers.get("Retry-After"));
    await new Promise(r=>setTimeout(r, Math.min(5000, Math.max(delay>0?delay*1000:0, 300*2**i+Math.random()*200))));
  }
  return response;
}
const pendingReads=new Map();
function sheetsFetch(url,options={}) {
  const match=String(url).match(/^(https:\/\/sheets\.googleapis\.com\/v4\/spreadsheets\/[^/]+)\/values\/(.+)$/);
  if(!match||options.method&&options.method!=="GET")return retryRead(url,options);
  const key=match[1]+"|"+options.headers?.Authorization;
  return new Promise((resolve,reject)=>{
    if(!pendingReads.has(key)){
      pendingReads.set(key,[]);
      queueMicrotask(async()=>{
        const requests=pendingReads.get(key);pendingReads.delete(key);
        try{
          if(requests.length===1){requests[0].resolve(await retryRead(requests[0].url,options));return;}
          const params=new URLSearchParams();
          requests.forEach(r=>params.append("ranges",decodeURIComponent(r.range)));
          const response=await retryRead(match[1]+"/values:batchGet?"+params,options);
          const data=await response.json();
          if(!response.ok){requests.forEach(r=>r.resolve(Response.json(data,{status:response.status})));return;}
          if(data.valueRanges?.length!==requests.length)throw Error("Incomplete batched Google Sheets read.");
          requests.forEach((r,i)=>r.resolve(Response.json(data.valueRanges[i])));
        }catch(error){requests.forEach(r=>r.reject(error));}
      });
    }
    pendingReads.get(key).push({url,range:match[2],resolve,reject});
  });
}
function projectedRows(rows, holdMinutes) {
  return rows.map(row => {
    const time = Date.parse(row[5]);
    return String(row[1]).trim().toLowerCase()==="pending" &&
      !row[8] && String(row[7]).trim().toLowerCase()!=="paid" &&
      Number.isFinite(time) && Date.now()-time>=holdMinutes*60000
      ? [row[0],"Available",...Array(10).fill("")] : row;
  });
}
// Short-lived public board responses only. Purchases always read live Sheets.
const cache = new Map();
async function boardRequest(request, id, action) {
  try {
    if (request.method === "POST") {
      const body=await request.clone().json().catch(()=>null);
      if([body?.type,body?.event,body?.event_type,body?.eventType].some(x=>String(x||"").trim().toLowerCase()==="payment.completed"))
        return Response.json({success:false,message:"Use the signed central Zeffy webhook."},{status:403});
      const result = await withBoardLock(id, action);
      cache.clear();
      return result;
    }
    if (request.method !== "GET") return action();
    const key = request.url;
    const now = Date.now(), hit = cache.get(key);
    if (hit && hit.until>now) return (await hit.promise).clone();
    const promise = (async()=>{
      const res = await action();
      if (!res.ok) {cache.delete(key);return res;}
      const headers = new Headers(res.headers);
      headers.set("Cache-Control","public, max-age=0, s-maxage=15");
      return new Response(await res.text(),{status:res.status,headers});
    })();
    if(cache.size>100)cache.clear();
    cache.set(key,{promise,until:now+15000});
    try {return (await promise).clone();} catch(e){cache.delete(key);throw e;}
  } catch(error) {
    return Response.json({success:false,message:error.message},{status:503});
  }
}
module.exports = {redis,withBoardLock,recordFailure,clearFailure,sheetsFetch,projectedRows,boardRequest};
