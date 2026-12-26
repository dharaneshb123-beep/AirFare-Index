const routes = [
 {code:"MAA-DEL",from:"Chennai",to:"Delhi",airlines:"IndiGo, Air India, Akasa",fare:6420,index:128.4,change:8.2,status:"Rising"},
 {code:"BOM-BLR",from:"Mumbai",to:"Bengaluru",airlines:"IndiGo, Air India",fare:5710,index:116.2,change:3.1,status:"Rising"},
 {code:"DEL-CCU",from:"Delhi",to:"Kolkata",airlines:"IndiGo, Air India, SpiceJet",fare:4980,index:109.6,change:1.4,status:"Stable"},
 {code:"BLR-HYD",from:"Bengaluru",to:"Hyderabad",airlines:"IndiGo, Akasa Air",fare:4260,index:104.8,change:-1.2,status:"Stable"},
 {code:"MAA-BOM",from:"Chennai",to:"Mumbai",airlines:"IndiGo, Air India",fare:7830,index:134.1,change:6.7,status:"Rising"},
 {code:"DEL-BOM",from:"Delhi",to:"Mumbai",airlines:"IndiGo, Air India, Vistara",fare:6890,index:121.7,change:4.5,status:"Rising"},
 {code:"HYD-MAA",from:"Hyderabad",to:"Chennai",airlines:"IndiGo, Air India",fare:4520,index:107.3,change:1.8,status:"Stable"},
 {code:"CCU-BLR",from:"Kolkata",to:"Bengaluru",airlines:"IndiGo, Akasa Air",fare:7350,index:125.2,change:5.6,status:"Rising"},
 {code:"PNQ-DEL",from:"Pune",to:"Delhi",airlines:"IndiGo, Air India",fare:6120,index:114.9,change:2.7,status:"Rising"},
 {code:"GOI-BOM",from:"Goa",to:"Mumbai",airlines:"IndiGo, Air India, Akasa",fare:3890,index:98.6,change:-2.4,status:"Stable"}
];
const records = [
 ["25 Dec 2026","IndiGo","Chennai → Delhi","08 Jan 2027","₹6,420"],
 ["25 Dec 2026","Air India","Mumbai → Bengaluru","09 Jan 2027","₹5,710"],
 ["24 Dec 2026","Akasa Air","Delhi → Kolkata","12 Jan 2027","₹4,980"],
 ["24 Dec 2026","IndiGo","Bengaluru → Hyderabad","05 Jan 2027","₹4,260"],
 ["23 Dec 2026","Air India","Chennai → Mumbai","10 Jan 2027","₹7,830"],
 ["23 Dec 2026","SpiceJet","Chennai → Delhi","15 Jan 2027","₹6,180"],
 ["22 Dec 2026","IndiGo","Delhi → Mumbai","11 Jan 2027","₹6,890"],
 ["22 Dec 2026","Air India","Hyderabad → Chennai","14 Jan 2027","₹4,520"],
 ["21 Dec 2026","Akasa Air","Kolkata → Bengaluru","16 Jan 2027","₹7,350"],
 ["21 Dec 2026","IndiGo","Pune → Delhi","13 Jan 2027","₹6,120"],
 ["20 Dec 2026","Air India","Goa → Mumbai","07 Jan 2027","₹3,890"],
 ["20 Dec 2026","IndiGo","Mumbai → Bengaluru","18 Jan 2027","₹5,940"],
 ["19 Dec 2026","Akasa Air","Chennai → Mumbai","20 Jan 2027","₹7,250"],
 ["19 Dec 2026","Air India","Delhi → Kolkata","22 Jan 2027","₹5,120"],
 ["18 Dec 2026","IndiGo","Bengaluru → Hyderabad","19 Jan 2027","₹4,390"]
];
const $ = s => document.querySelector(s);
let selected = "all";
function money(n){return "₹"+n.toLocaleString("en-IN")}
function renderRoutes(){
 const list = selected==="all"?routes:routes.filter(r=>r.code===selected);
 $("#routeTable").innerHTML=list.map(r=>`<tr><td><span class="route-name">${r.from} → ${r.to}</span><span class="route-code">${r.code}</span></td><td>${r.airlines}</td><td class="fare">${money(r.fare)}</td><td>${r.index.toFixed(1)}</td><td class="${r.change>=0?'change-up':'change-down'}">${r.change>=0?'↗ +':'↘ '}${Math.abs(r.change).toFixed(1)}%</td><td><span class="status ${r.status==='Stable'?'stable':''}">${r.status}</span></td></tr>`).join("");
 $("#routeCount").textContent=list.length;
 const avg=list.reduce((a,r)=>a+r.fare,0)/list.length;
 const idx=list.reduce((a,r)=>a+r.index,0)/list.length;
 $("#avgFare").textContent=money(Math.round(avg));
 $("#indexValue").textContent=idx.toFixed(1);
}
function renderRecords(){
 $("#recordTable").innerHTML=records.map(r=>`<tr><td>${r[0]}</td><td class="route-name">${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td><td class="fare">${r[4]}</td><td><span class="source-tag">Demo record</span></td></tr>`).join("");
}
function drawChart(){
 const canvas=$("#indexChart"), rect=canvas.getBoundingClientRect(), dpr=window.devicePixelRatio||1;
 canvas.width=rect.width*dpr;canvas.height=rect.height*dpr;
 const ctx=canvas.getContext("2d");ctx.scale(dpr,dpr);
 const w=rect.width,h=rect.height,p={l:30,r:12,t:12,b:20};
 const vals=[100,101.8,103.1,102.6,105.4,106.2,108.9,107.8,110.4,111.2,113.7,112.9,115.3,116.1,114.8,117.2,118.6];
 const min=96,max=122,x=i=>p.l+i*(w-p.l-p.r)/(vals.length-1),y=v=>p.t+(max-v)*(h-p.t-p.b)/(max-min);
 ctx.font="9px DM Sans";ctx.fillStyle="#9aa5b5";ctx.strokeStyle="#edf0f5";ctx.lineWidth=1;
 [100,105,110,115,120].forEach(v=>{ctx.beginPath();ctx.moveTo(p.l,y(v));ctx.lineTo(w-p.r,y(v));ctx.stroke();ctx.fillText(v,p.l-25,y(v)+3)});
 ctx.beginPath();vals.forEach((v,i)=>i?ctx.lineTo(x(i),y(v)):ctx.moveTo(x(i),y(v)));ctx.lineTo(x(vals.length-1),h-p.b);ctx.lineTo(x(0),h-p.b);ctx.closePath();ctx.fillStyle="rgba(85,111,235,.10)";ctx.fill();
 ctx.beginPath();vals.forEach((v,i)=>i?ctx.lineTo(x(i),y(v)):ctx.moveTo(x(i),y(v)));ctx.strokeStyle="#5872ee";ctx.lineWidth=2.5;ctx.lineJoin="round";ctx.stroke();
 vals.forEach((v,i)=>{if(i===vals.length-1){ctx.beginPath();ctx.arc(x(i),y(v),4,0,Math.PI*2);ctx.fillStyle="#5872ee";ctx.fill();ctx.strokeStyle="#fff";ctx.lineWidth=2;ctx.stroke()}});
}
function toast(msg){const t=$("#toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2600)}
function csvDownload(name,rows){const csv=rows.map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(",")).join("\\n");const blob=new Blob(["\\ufeff"+csv],{type:"text/csv;charset=utf-8;"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;a.click();URL.revokeObjectURL(a.href);toast("CSV export downloaded");}
$("#routeSelect").addEventListener("change",e=>{selected=e.target.value;renderRoutes()});
$("#periodSelect").addEventListener("change",e=>toast("Showing illustrative "+e.target.options[e.target.selectedIndex].text.toLowerCase()+" view"));
$("#exportRoutes").addEventListener("click",()=>csvDownload("aeroindex-route-summary.csv",[["Route","From","To","Average fare INR","Index","Change percent"],...routes.map(r=>[r.code,r.from,r.to,r.fare,r.index,r.change])]));
$("#exportRecords").addEventListener("click",()=>csvDownload("aeroindex-fare-observations.csv",[["Observation date","Airline","Route","Travel date","Fare"],...records]));
$("#dismissNotice").addEventListener("click",()=>$(".notice").remove());
$("#methodBtn").addEventListener("click",()=>$("#methodology").scrollIntoView({behavior:"smooth"}));
$("#chartInfo").addEventListener("click",()=>toast("Illustrative daily index series; base period equals 100."));
$("#menuBtn").addEventListener("click",()=>$("#sidebar").classList.toggle("open"));
document.querySelectorAll(".nav-link").forEach(a=>a.addEventListener("click",()=>$("#sidebar").classList.remove("open")));
$("#todayLabel").textContent=new Intl.DateTimeFormat("en-IN",{month:"long",year:"numeric"}).format(new Date());
renderRoutes();renderRecords();drawChart();window.addEventListener("resize",drawChart);
