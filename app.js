const routes = [
 {code:"MAA-DEL",from:"Chennai",to:"Delhi",airlines:"IndiGo, Air India, Akasa",fare:6420,index:128.4,change:8.2,status:"Rising"},
 {code:"BOM-BLR",from:"Mumbai",to:"Bengaluru",airlines:"IndiGo, Air India",fare:5710,index:116.2,change:3.1,status:"Rising"},
 {code:"DEL-CCU",from:"Delhi",to:"Kolkata",airlines:"IndiGo, Air India, SpiceJet",fare:4980,index:109.6,change:1.4,status:"Stable"},
 {code:"BLR-HYD",from:"Bengaluru",to:"Hyderabad",airlines:"IndiGo, Akasa Air",fare:4260,index:104.8,change:-1.2,status:"Stable"},
 {code:"MAA-BOM",from:"Chennai",to:"Mumbai",airlines:"IndiGo, Air India",fare:7830,index:134.1,change:6.7,status:"Rising"},
 {code:"DEL-BOM",from:"Delhi",to:"Mumbai",airlines:"IndiGo, Air India",fare:6890,index:121.7,change:4.5,status:"Rising"},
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
const WEIGHTS = {"DEL-BOM":22,"BOM-BLR":15,"MAA-DEL":14,"DEL-CCU":11,"BLR-HYD":8,"MAA-BOM":7,"HYD-MAA":6,"CCU-BLR":6,"PNQ-DEL":6,"GOI-BOM":5};
const MULT = {all:1,1:1.35,7:1.15,15:0.97,30:0.85};
const VOL = {all:1,1:1.5,7:1.2,15:0.9,30:0.6};
const PERIODS = {
 30:{days:30,factor:1,label:"Daily",shape:[0,.1,.18,.15,.3,.27,.49,.4,.58,.61,.76,.7,.84,.91,.83,.94,1]},
 90:{days:90,factor:2,label:"Weekly",shape:[0,.08,.2,.31,.24,.18,.29,.41,.55,.73,.66,.82,1]},
 365:{days:365,factor:3.2,label:"Monthly",shape:[0,-.15,-.3,.1,.55,.82,.35,.15,.4,.75,.95,.84,1]}
};
const SNAPSHOT = new Date(2026,11,26);
const FEES = {Chennai:520,Delhi:610,Mumbai:640,Bengaluru:590,Hyderabad:560,Kolkata:480,Pune:450,Goa:470};
const money = n => "₹"+n.toLocaleString("en-IN");
const fmt = (d,o={day:"2-digit",month:"short",year:"numeric"}) => new Intl.DateTimeFormat("en-GB",o).format(d);
const state = {route:"all",airline:"all",window:"all",period:30};

// Each sample observation gets a booking window; travel date and fare follow from it.
const observations = records.map((r,i)=>{
 const win=[15,7,30,1][i%4], obs=new Date(r[0]), travel=new Date(obs);
 travel.setDate(obs.getDate()+win);
 const fare=Math.round(Number(r[4].replace(/\D/g,""))*MULT[win]/10)*10;
 return {date:r[0],airline:r[1],route:r[2],travel:fmt(travel),window:win,fare};
});
const routeName = r => `${r.from} → ${r.to}`;
function split(o){
 const fees=FEES[o.route.split(" → ")[0]], base=Math.round((o.fare-fees)/1.05);
 return {base,fees,gst:o.fare-fees-base};
}
function filteredRoutes(){
 return routes.filter(r=>(state.route==="all"||r.code===state.route)&&(state.airline==="all"||r.airlines.includes(state.airline.split(" ")[0])));
}
function filteredRecords(){
 return observations.filter(o=>(state.route==="all"||o.route===routeName(routes.find(r=>r.code===state.route)))&&(state.airline==="all"||o.airline===state.airline)&&(state.window==="all"||o.window===Number(state.window)));
}
const movement = change => change*VOL[state.window]*PERIODS[state.period].factor;
function summary(){
 const list=filteredRoutes(); if(!list.length) return null;
 const m=MULT[state.window], total=list.reduce((a,r)=>a+WEIGHTS[r.code],0);
 const weighted=k=>list.reduce((a,r)=>a+WEIGHTS[r.code]*r[k],0)/total;
 return {list,total,index:weighted("index")*m,indexMove:movement(weighted("change")),
  fare:Math.round(list.reduce((a,r)=>a+r.fare,0)/list.length*m),
  fareMove:movement(list.reduce((a,r)=>a+r.change,0)/list.length)};
}
const signed = v => `${v>=0?"↗ +":"↘ "}${v.toFixed(1)}%`;
function badge(id,v){
 const el=$(id); el.textContent=v===null?"—":signed(v);
 el.className="trend "+(v===null||v>=0?"up":"down");
}
function render(){
 const s=summary(), recs=filteredRecords(), m=MULT[state.window];
 $("#indexValue").textContent=s?s.index.toFixed(1):"—";
 $("#avgFare").textContent=s?money(s.fare):"—";
 badge("#indexTrend",s?s.indexMove:null); badge("#fareTrend",s?s.fareMove:null);
 $("#routeCount").textContent=s?s.list.length:0;
 $("#routeShare").textContent=(s?s.total:0)+"% of weight";
 $("#recordCount").textContent=recs.length;
 $("#recordShare").textContent=`of ${observations.length} records`;
 $("#routeTable").innerHTML=s?s.list.map(r=>{const c=movement(r.change);return `<tr><td><span class="route-name">${routeName(r)}</span><span class="route-code">${r.code}</span></td><td>${r.airlines}</td><td class="fare">${money(Math.round(r.fare*m))}</td><td>${(r.index*m).toFixed(1)}</td><td class="${c>=0?"change-up":"change-down"}">${signed(c)}</td><td><span class="status ${c<2?"stable":""}">${c>=2?"Rising":"Stable"}</span></td></tr>`}).join(""):`<tr><td colspan="6">No routes match. Try another airline or route.</td></tr>`;
 $("#recordTable").innerHTML=recs.length?recs.map(o=>`<tr class="clickable" data-i="${observations.indexOf(o)}"><td>${o.date}</td><td class="route-name">${o.airline}</td><td>${o.route}</td><td>${o.travel}<span class="route-code">T+${o.window}</span></td><td class="fare">${money(o.fare)}</td><td><span class="source-tag">Demo record</span></td><td><button class="outline-btn">View split</button></td></tr>`).join(""):`<tr><td colspan="7">No observations match. Widen the booking window, airline or route.</td></tr>`;
 if(s){
  const top=s.list.reduce((a,r)=>r.fare>a.fare?r:a);
  $("#insightIndex").textContent=`The sample index is ${Math.abs(s.index-100).toFixed(1)} points ${s.index>=100?"above":"below"} its base level.`;
  $("#insightTitle").textContent=s.indexMove>=0?"Prices trending upward":"Prices trending downward";
  $("#insightFare").textContent=`${routeName(top)} has the highest average fare in this view.`;
 }else{
  $("#insightTitle").textContent="No matching routes";
  $("#insightIndex").textContent=$("#insightFare").textContent="Change the filters to see highlights.";
 }
 drawChart();
}
function drawChart(){
 const canvas=$("#indexChart"), rect=canvas.getBoundingClientRect(), dpr=window.devicePixelRatio||1;
 canvas.width=rect.width*dpr;canvas.height=rect.height*dpr;
 const ctx=canvas.getContext("2d");ctx.scale(dpr,dpr);
 const P=PERIODS[state.period], s=summary();
 const dates=[0,1,2,3].map(i=>{const d=new Date(SNAPSHOT);d.setDate(d.getDate()-Math.round(P.days*(3-i)/3));return fmt(d,state.period===365?{month:"short",year:"2-digit"}:{day:"2-digit",month:"short"})});
 $("#chartDates").innerHTML=dates.map(d=>`<span>${d}</span>`).join("");
 $("#chartSub").textContent=`${P.label} illustrative index · Base 2024 = 100`;
 if(!s){canvas.setAttribute("aria-label","No data for these filters");return}
 const start=s.index/(1+s.indexMove/100), vals=P.shape.map(v=>start+(s.index-start)*v);
 const min=Math.floor((Math.min(...vals)-2)/5)*5, max=Math.ceil((Math.max(...vals)+2)/5)*5;
 const w=rect.width,h=rect.height,p={l:30,r:12,t:12,b:12};
 const x=i=>p.l+i*(w-p.l-p.r)/(vals.length-1), y=v=>p.t+(max-v)*(h-p.t-p.b)/(max-min);
 const line=()=>{ctx.beginPath();vals.forEach((v,i)=>i?ctx.lineTo(x(i),y(v)):ctx.moveTo(x(i),y(v)))};
 ctx.font="9px DM Sans";ctx.fillStyle="#9aa5b5";ctx.strokeStyle="#edf0f5";
 const step=Math.ceil((max-min)/25)*5;
 for(let v=min;v<=max;v+=step){ctx.beginPath();ctx.moveTo(p.l,y(v));ctx.lineTo(w-p.r,y(v));ctx.stroke();ctx.fillText(v,2,y(v)+3)}
 line();ctx.lineTo(x(vals.length-1),h-p.b);ctx.lineTo(x(0),h-p.b);ctx.fillStyle="rgba(85,111,235,.10)";ctx.fill();
 line();ctx.strokeStyle="#5872ee";ctx.lineWidth=2.5;ctx.lineJoin="round";ctx.stroke();
 ctx.beginPath();ctx.arc(x(vals.length-1),y(s.index),4,0,Math.PI*2);ctx.fillStyle="#5872ee";ctx.fill();
 canvas.setAttribute("aria-label",`Airfare index from ${start.toFixed(1)} to ${s.index.toFixed(1)}`);
}
function openModal(title,html){$("#modalTitle").textContent=title;$("#modalBody").innerHTML=html;if(!$("#modal").open)$("#modal").showModal()}
function showSplit(o){
 const c=split(o);
 openModal("Fare component split",`<p>${o.airline}, ${o.route}<br>Observed ${o.date}, travel ${o.travel} (T+${o.window})</p><table><tbody><tr><td>Base fare</td><td>${money(c.base)}</td></tr><tr><td>UDF / PSF airport fees</td><td>${money(c.fees)}</td></tr><tr><td>GST (5% on base fare)</td><td>${money(c.gst)}</td></tr><tr><td><b>Total observed fare</b></td><td><b>${money(o.fare)}</b></td></tr></tbody></table><p>Simplified, illustrative split. Actual airport charges and taxable value differ by airport and ticket.</p>`);
}
function showMethod(){
 openModal("Index methodology",`<p>Laspeyres index with base-period weights:</p><div class="formula">I<sub>t</sub> = Σ w<sub>i</sub> (p<sub>i,t</sub> / p<sub>i,0</sub>) × 100<br><small>w<sub>i</sub> = route share in the base period, Σ w<sub>i</sub> = 1</small></div><p>Filtered views re-scale the weights of the remaining routes to 100%. The weights below are placeholders modelled on passenger traffic, not published DGCA figures.</p><table><thead><tr><th>ROUTE</th><th>WEIGHT</th><th>ROUTE INDEX</th></tr></thead><tbody>${Object.entries(WEIGHTS).map(([k,v])=>`<tr><td>${k}</td><td>${v}%</td><td>${routes.find(r=>r.code===k).index.toFixed(1)}</td></tr>`).join("")}</tbody></table>`);
}
let timer;
function toast(msg){const t=$("#toast");t.textContent=msg;t.classList.add("show");clearTimeout(timer);timer=setTimeout(()=>t.classList.remove("show"),2600)}
function csvDownload(name,rows){
 const csv=rows.map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(",")).join("\r\n");
 const a=document.createElement("a");a.href=URL.createObjectURL(new Blob(["\ufeff"+csv],{type:"text/csv;charset=utf-8;"}));a.download=name;a.click();
 setTimeout(()=>URL.revokeObjectURL(a.href),1000);toast("CSV export downloaded");
}
const windowLabel = () => state.window==="all"?"All":"T+"+state.window;

$("#routeSelect").insertAdjacentHTML("beforeend",routes.map(r=>`<option value="${r.code}">${routeName(r)}</option>`).join(""));
["route","airline","window","period"].forEach(k=>{
 const el=$(`#${k}Select`); el.value=state[k];
 el.addEventListener("change",()=>{state[k]=k==="period"?Number(el.value):el.value;render()});
});
$("#exportRoutes").addEventListener("click",()=>csvDownload("aeroindex-route-summary.csv",[["Route","From","To","Average fare INR","Index","Change percent","Booking window","Airline filter","Period days"],...filteredRoutes().map(r=>[r.code,r.from,r.to,Math.round(r.fare*MULT[state.window]),(r.index*MULT[state.window]).toFixed(1),movement(r.change).toFixed(1),windowLabel(),state.airline,state.period])]));
// Observation export follows route, airline and window; period only drives the trend.
$("#exportRecords").addEventListener("click",()=>csvDownload("aeroindex-fare-observations.csv",[["Observation date","Airline","Route","Travel date","Booking window","Base fare","Airport fees","GST","Total fare"],...filteredRecords().map(o=>{const c=split(o);return [o.date,o.airline,o.route,o.travel,"T+"+o.window,c.base,c.fees,c.gst,o.fare]})]));
$("#recordTable").addEventListener("click",e=>{const row=e.target.closest("tr[data-i]");if(row)showSplit(observations[row.dataset.i])});
$("#dismissNotice").addEventListener("click",()=>$(".notice").remove());
$("#methodBtn").addEventListener("click",showMethod);
$("#modalClose").addEventListener("click",()=>$("#modal").close());
$("#modal").addEventListener("click",e=>{if(e.target===$("#modal"))$("#modal").close()});
$("#chartInfo").addEventListener("click",()=>toast("Illustrative index series ending at the current filtered value."));

const links=[...document.querySelectorAll(".nav-link")];
const setActive=hash=>links.forEach(a=>a.classList.toggle("active",a.hash===hash));
let lockUntil=0;
links.forEach(a=>a.addEventListener("click",e=>{
 e.preventDefault();$("#sidebar").classList.remove("open");setActive(a.hash);lockUntil=Date.now()+1000;
 $(a.hash).scrollIntoView({behavior:"smooth"});
 if(a.hash==="#methodology")showMethod();
}));
window.addEventListener("scroll",()=>{
 if(Date.now()<lockUntil)return;
 let current="#overview";
 ["#trends","#routes","#data","#methodology"].forEach(h=>{if($(h).getBoundingClientRect().top<140)current=h});
 if(innerHeight+scrollY>=document.body.scrollHeight-4)current="#about";
 setActive(current);
},{passive:true});
$("#menuBtn").addEventListener("click",()=>$("#sidebar").classList.toggle("open"));

const pill=$("#statusPill"), pop=$("#statusPop");
const setPop=open=>{pop.hidden=!open;pill.setAttribute("aria-expanded",open)};
pill.addEventListener("click",()=>setPop(pop.hidden));
document.addEventListener("click",e=>{if(!e.target.closest(".status-wrap"))setPop(false)});
document.addEventListener("keydown",e=>{if(e.key==="Escape")setPop(false)});
$("#todayLabel").textContent=fmt(SNAPSHOT,{month:"long",year:"numeric"});
render();window.addEventListener("resize",drawChart);
