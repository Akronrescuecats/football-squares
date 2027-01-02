import {test} from "node:test";
import assert from "node:assert/strict";
import {generateKeyPairSync} from "node:crypto";
const {privateKey}=generateKeyPairSync("rsa",{modulusLength:2048});
process.env.GOOGLE_SERVICE_ACCOUNT_JSON=JSON.stringify({client_email:"test@example.invalid",private_key:privateKey.export({type:"pkcs8",format:"pem"})});
const cases=[];
for(const n of [1,2,3,4,5,6,8,9,10,11,12,13,14,15,16,17,18]){
 cases.push(["regular-"+n,"REGULAR_"+n+"_SPREADSHEET_ID","",25,[11,13,14,15,16,17,18].includes(n)]);
 if(n<=9)cases.push(["regular","REGULAR_"+n+"_SPREADSHEET_ID","?week="+n,25,false]);
}
for(const [slug,env,price,two] of [["wild-card","PLAYOFF_WILD_CARD",25,true],["divisional","PLAYOFF_DIVISIONAL",25,true],["afc-championship","PLAYOFF_AFC_CHAMPIONSHIP",25,true],["super-bowl-50","SUPER_BOWL_50",50,false],["super-bowl-100","SUPER_BOWL_100",100,false]]){
 cases.push(["postseason",env+"_SPREADSHEET_ID","?board="+slug+(two?"&combined=1":""),price,two]);
 if(two)for(const suffix of ["","-2"])cases.push(["postseason",env+"_SPREADSHEET_ID","?board="+slug+suffix,price,false]);
}
for(const [api,env,query,price,two] of cases)test(api+query+" GET loads correct board(s) read-only",async t=>{
 process.env[env]="mock-"+env;t.after(()=>delete process.env[env]);
 const requests=[];
 function rangeValues(range){
   if(range.includes("Settings"))return [[price],["Test board"],[15],[175],[300],[175],[500],[25],["Open"],["https://www.zeffy.com/en-US/ticketing/test"],["TBD"],[0],[4],["TBD"]];
   return Array.from({length:100},(_,i)=>[i+1,"Available"]);
 }
 t.mock.method(globalThis,"fetch",async (url,opts)=>{
   if(url==="https://oauth2.googleapis.com/token")return Response.json({access_token:"mock"});
   assert.match(url,new RegExp("mock-"+env+"/values"));assert.ok(!opts.method||opts.method==="GET");
   requests.push(url);
   if(url.includes("batchGet"))return Response.json({valueRanges:new URL(url).searchParams.getAll("ranges").map(r=>({values:rangeValues(r)}))});
   return Response.json({values:rangeValues(decodeURIComponent(url.split("/values/")[1]))});
 });
 const {default:handler}=await import("../api/"+api+".js");
 const result=await handler.fetch(new Request("https://example.invalid/api/"+api+query));
 assert.equal(result.status,200,await result.clone().text());
 const data=await result.json();assert.equal(data.squares.length,100);assert.equal(data.settings.pricePerSquare,price);
 if(two){assert.equal(data.boards[2].squares.length,100);assert.equal(requests.length,1);}
});
