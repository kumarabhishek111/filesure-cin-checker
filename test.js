const assert=require("node:assert/strict");
const {check,batch,csv}=require("./checker");
const cin="L17110MH1973PLC019786";
const sample=check(cin);
assert.deepEqual([sample.listing,sample.state,sample.year,sample.type],["Listed","Maharashtra","1973","Public limited"]);
assert.equal(check(" u62013mh2023ptc411571 ").listing,"Unlisted");
assert.equal(check("aaa-1234").year,"Not encoded");
for(const code of ["OPC","NPL","GOI","SGC","FTC","FLC","GAP","GAT","ULT","ULL"])
 assert.ok(check("U12345KA2020"+code+"000001").type);
for(const bad of ["","A1A-1234","AAA 1234","AAA-123","AAA-12345","AAA-１２３４","ABC1234","AAA–1234","AAAA-1234","AAA-12A4",cin+cin,cin.slice(1),"a".repeat(100000)])
 assert.ok(check(bad).errors.length,bad.slice(0,30));
for(const [a,b] of [["L1","X1"],["17110","17A10"],["MH","ZZ"],["1973","0000"],["1973","2027"],["PLC","XYZ"],["019786","01978X"]])
 assert.equal(check(cin.replace(a,b),1,2026).errors.length,1);
assert.equal(check("X12A45ZZ3000XYZ00000A").errors.length,6);
assert.deepEqual(batch("AAA-1234\r\n \r\nAAA-1234").map(r=>r.line),[1,3]);
assert.equal(batch("AAA-1234\n".repeat(10000)).length,10000);
assert.ok(csv(batch('=SUM(1,2)')).includes("'=SUM(1,2)"));
console.log("All checks passed");
