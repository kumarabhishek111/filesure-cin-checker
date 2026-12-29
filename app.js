"use strict";
const el=id=>document.getElementById(id);
function add(parent,tag,text,cls=""){
 const item=document.createElement(tag);
 item.textContent=text;
 item.className=cls;
 parent.append(item);
 return item;
}
for(const [part,meaning,color] of [
 ["L","Listed","#69e3c9"],["17110","Industry code","#a5caff"],["MH","Maharashtra","#ffc881"],
 ["1973","Incorporation year","#d8bdff"],["PLC","Public limited","#94e1ff"],["019786","Registration number","#ffbdb4"]
]){
 const block=add(el("example"),"span",part);
 block.style.flexGrow=part.length+1;
 block.style.color=color;
 const box=add(el("key"),"div","");
 add(box,"dt",part).style.color=color;
 add(box,"dd",meaning);
}
let all=[],filtered=[],page=0;
const input=el("input"),size=50;
function change(){
 all=[];filtered=[];
 el("results").hidden=true;
 el("rows").replaceChildren();
 el("notice").textContent="";
 const count=input.value.split(/\r\n?|\n/).filter(s=>s.trim()).length;
 el("count").textContent=count.toLocaleString("en-IN")+" identifier"+(count===1?"":"s");
 el("clear").disabled=!input.value;
}
input.oninput=change;
el("clear").onclick=()=>{input.value="";change();input.focus()};
el("sample").onclick=()=>{
 input.value+=(input.value.trim()?"\n":"")+["L17110MH1973PLC019786","AAA-1234","U62013MH2023PTC411571","U12345ZZ2020PTC000123","ABC-12X4"].join("\n");
 change();run();
};
function cell(parent,name,value,cls=""){
 const box=add(parent,"div","",cls);
 add(box,"b",name);
 return add(box,"span",value);
}
function render(){
 const start=page*size,end=Math.min(start+size,filtered.length);
 const area=el("rows");
 area.replaceChildren();
 for(const r of filtered.slice(start,end)){
   const row=add(area,"div","","row");
   cell(row,"Line",r.line);
   cell(row,"Identifier",r.id.length>100?r.id.slice(0,97)+"…":r.id,"id");
   const invalid=r.errors.length;
   add(cell(row,"Format",""),"em",invalid?"Invalid":"Valid",invalid?"bad":"");
   if(invalid) cell(row,"What to fix",r.errors.join(" "),"issue");
   else for(const [key,label] of [["entity","Entity"],["state","State / UT"],["year","Year"],["type","Type"]]){
     cell(row,label,key==="entity"&&r.entity==="Company"?r.entity+" · "+r.listing:r[key]);
   }
 }
 el("pager").hidden=filtered.length<=size;
 el("prev").disabled=!page;
 el("next").disabled=end===filtered.length;
 el("range").textContent=(start+1)+"–"+end+" of "+filtered.length;
}
function run(){
 all=batch(input.value);
 if(!all.length){el("notice").textContent="Enter at least one CIN or LLPIN to check.";input.focus();return}
 el("results").hidden=false;
 el("summary").textContent=all.length+" identifier"+(all.length===1?"":"s")+" checked";
 const tabs=el("filters");
 tabs.replaceChildren();
 for(const [label,items] of [["All",all],["Valid",all.filter(r=>!r.errors.length)],["Invalid",all.filter(r=>r.errors.length)]]){
   const btn=add(tabs,"button",label+" ("+items.length+")");
   btn.disabled=!items.length;
   btn.onclick=()=>{
     for(const b of tabs.children) b.setAttribute("aria-pressed",String(btn===b));
     filtered=items;page=0;render();
   };
 }
 tabs.firstChild.click();
 el("results").focus({preventScroll:true});
 el("results").scrollIntoView({block:"start"});
}
el("run").onclick=run;
input.onkeydown=e=>{if((e.ctrlKey||e.metaKey)&&e.key==="Enter"){e.preventDefault();run()}};
for(const [id,step] of [["next",1],["prev",-1]]) el(id).onclick=()=>{
 page+=step;render();el("results").scrollIntoView();
};
el("download").onclick=()=>{
 const a=document.createElement("a");
 a.href=URL.createObjectURL(new Blob(["\ufeff",csv(all)],{type:"text/csv;charset=utf-8"}));
 a.download="identifier-check.csv";a.click();
 setTimeout(()=>URL.revokeObjectURL(a.href),30000);
};
change();
