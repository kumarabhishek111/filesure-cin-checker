const states = {
 AN:"Andaman and Nicobar Islands", AP:"Andhra Pradesh", AR:"Arunachal Pradesh", AS:"Assam",
 BR:"Bihar", CH:"Chandigarh", CT:"Chhattisgarh", CG:"Chhattisgarh", DN:"Dadra and Nagar Haveli",
 DD:"Daman and Diu", DH:"Dadra and Nagar Haveli and Daman and Diu", DL:"Delhi", GA:"Goa",
 GJ:"Gujarat", HR:"Haryana", HP:"Himachal Pradesh", JK:"Jammu and Kashmir", JH:"Jharkhand",
 KA:"Karnataka", KL:"Kerala", LA:"Ladakh", LD:"Lakshadweep", MP:"Madhya Pradesh", MH:"Maharashtra",
 MN:"Manipur", ML:"Meghalaya", MZ:"Mizoram", NL:"Nagaland", OR:"Odisha", OD:"Odisha",
 PY:"Puducherry", PB:"Punjab", RJ:"Rajasthan", SK:"Sikkim", TN:"Tamil Nadu", TG:"Telangana",
 TS:"Telangana", TR:"Tripura", UP:"Uttar Pradesh", UR:"Uttarakhand", UT:"Uttarakhand",
 UK:"Uttarakhand", WB:"West Bengal"
};
const types = {
 PLC:"Public limited", PTC:"Private limited", OPC:"One person company", NPL:"Non-profit (Section 8)",
 GOI:"Central government company", SGC:"State government company", FTC:"Foreign subsidiary (private)",
 FLC:"Foreign company (public)", ULL:"Unlimited liability (public)", ULT:"Unlimited liability (private)",
 GAP:"Guarantee association (public)", GAT:"Guarantee association (private)"
};
function check(raw, line=1, now=new Date().getFullYear()){
 const value=raw.trim(), id=value.replace(/[a-z]/g,c=>c.toUpperCase());
 const errors=[], row={line,id,errors};
 if (!id) errors.push("Enter a CIN or LLPIN.");
 else if (id.length>21) errors.push("Found "+id.length+" characters. A CIN needs 21 and an LLPIN needs 8. Use one per line.");
 else if (id.length<=10 && (id.includes("-") || /^[A-Z]{2}/.test(id) || id.length===8)){
   if(id.length!==8) errors.push("LLPIN needs 8 characters (AAA-1234). Found "+id.length+".");
   if(!/^[A-Z]{3}/.test(id)) errors.push("Start with three letters A–Z.");
   if(id[3]!=="-") errors.push("Use a hyphen (-) at position 4.");
   if(!/^\d{4}$/.test(id.slice(4))) errors.push("End with four digits after the hyphen.");
   if(!errors.length) Object.assign(row,{entity:"LLP",type:"Limited liability partnership",listing:"N/A",state:"Not encoded",year:"Not encoded"});
 } else if(id.length!==21){
   errors.push("Found "+id.length+" characters. Expected a 21-character CIN or an 8-character LLPIN (AAA-1234).");
 } else {
   const state=id.slice(6,8), year=id.slice(8,12), type=id.slice(12,15);
   if(!/^[LU]/.test(id)) errors.push("Listing (1) must be L or U.");
   if(!/^\d{5}$/.test(id.slice(1,6))) errors.push("Industry (2–6) needs five digits.");
   if(!Object.hasOwn(states,state)) errors.push("Unknown state or territory “"+state+"” (7–8).");
   if(!/^\d{4}$/.test(year)||+year<1850||+year>now) errors.push("Incorporation year (9–12) must be four digits from 1850 to "+now+".");
   if(!Object.hasOwn(types,type)) errors.push("Unknown company type “"+type+"” (13–15).");
   if(!/^\d{6}$/.test(id.slice(15))) errors.push("Registration (16–21) needs six digits.");
   if(!errors.length) Object.assign(row,{entity:"Company",listing:id[0]==="L"?"Listed":"Unlisted",state:states[state],year,type:types[type]});
 }
 return row;
}
function batch(input){
 return input.split(/\r\n?|\n/).flatMap((s,i)=>s.trim()?[check(s,i+1)]:[]);
}
function csv(rows){
 function escapeCell(v){
   let s=String(v??"");
   if(/^[=+@-]/.test(s)) s="'"+s;
   return '"'+s.replaceAll('"','""')+'"';
 }
 return ["Line,Identifier,Format,Entity,Listing,State,Year,Type,Errors",...rows.map(r=>
   [r.line,r.id,r.errors.length?"Invalid":"Valid",r.entity,r.listing,r.state,r.year,r.type,r.errors.join(" ")].map(escapeCell).join(",")
 )].join("\r\n");
}
if(typeof module!=="undefined") module.exports={check,batch,csv};
