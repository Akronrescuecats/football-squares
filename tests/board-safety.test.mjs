import {test} from "node:test";
import assert from "node:assert/strict";
import safety from "../lib/board-safety.cjs";

test("GETs use one cached response, but POSTs require a lock",async t=>{
 let calls=0;
 const request=new Request("https://example.invalid/test-cache");
 const run=()=>{calls++;return Response.json({success:true,squares:[]});};
 const responses=await Promise.all([safety.boardRequest(request,"id",run),safety.boardRequest(request,"id",run)]);
 assert.equal(calls,1);
 for(const r of responses){assert.equal(r.headers.get("Cache-Control"),"public, max-age=0, s-maxage=15");assert.equal((await r.json()).success,true);}
 const res=await safety.boardRequest(new Request(request.url,{method:"POST",body:"{}"}),"id",run);
 assert.equal(res.status,503);assert.equal(calls,1);
});
test("expired pending projection does not modify source or release paid rows",()=>{
 const old=new Date(Date.now()-3600000).toISOString();
 const rows=[[1,"Pending","Name","mail","",old,"Zeffy","Awaiting Payment"],[2,"Pending","Name","mail","",old,"Zeffy","Paid","payment-id"]];
 const result=safety.projectedRows(rows,15);
 assert.equal(result[0][1],"Available");assert.equal(result[1][1],"Pending");
 assert.equal(rows[0][1],"Pending");
});
test("Sheets read quota error retries and concurrent ranges batch",async t=>{
 let calls=0;
 t.mock.method(globalThis,"fetch",async url=>{
   calls++;assert.match(url,/values:batchGet/);
   if(calls===1)return Response.json({error:{message:"quota"}},{status:429});
   return Response.json({valueRanges:[{values:[[25]]},{values:[[1,"Available"]]}]});
 });
 const prefix="https://sheets.googleapis.com/v4/spreadsheets/mock/values/";
 const results=await Promise.all([safety.sheetsFetch(prefix+"Settings!B2"),safety.sheetsFetch(prefix+"Squares!A2:L101")]);
 assert.equal(calls,2);assert.deepEqual((await results[0].json()).values,[[25]]);
 assert.deepEqual((await results[1].json()).values,[[1,"Available"]]);
});
test("busy lock fails closed without running a writer",async t=>{
 process.env.UPSTASH_REDIS_REST_URL="https://redis.example.invalid";process.env.UPSTASH_REDIS_REST_TOKEN="fake";
 t.after(()=>{delete process.env.UPSTASH_REDIS_REST_URL;delete process.env.UPSTASH_REDIS_REST_TOKEN;});
 t.mock.method(globalThis,"fetch",async()=>Response.json({result:null}));
 await assert.rejects(safety.withBoardLock("id",()=>assert.fail("must not write")),/busy/);
});
