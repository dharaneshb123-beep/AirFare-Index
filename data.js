const $=s=>document.querySelector(s);
const CITY={MAA:"Chennai",DEL:"Delhi",BOM:"Mumbai",BLR:"Bengaluru",CCU:"Kolkata",HYD:"Hyderabad",PNQ:"Pune",GOI:"Goa"};
// Placeholder weights: replace with figures derived from DGCA city-pair traffic.
const WEIGHTS={"DEL-BOM":22,"BOM-BLR":15,"MAA-DEL":14,"DEL-CCU":11,"BLR-HYD":8,"MAA-BOM":7,"HYD-MAA":6,"CCU-BLR":6,"PNQ-DEL":6,"GOI-BOM":5};
const live=window.LIVE||{meta:null,rows:[]};
const rows=live.rows.map(r=>({...r,window:+r.window,fare:+r.fare}));
const esc=v=>String(v).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const money=n=>"₹"+Math.round(n).toLocaleString("en-IN");
const name=c=>c.split("-").map(x=>CITY[x]).join(" → ");
const mean=a=>a.reduce((x,y)=>x+y,0)/a.length;
const match=r=>[["route","route"],["airline","airline"],["window","window"]].every(([f,k])=>$(`#${f}Select`).value==="all"||String(r[k])===$(`#${f}Select`).value);
// Base = first collection of each route + window. Jevons over matched airlines.
const base={},first={};
rows.forEach(r=>{const c=r.route+"|"+r.window;if(!first[c]||r.date<first[c])first[c]=r.date});
rows.forEach(r=>{const c=r.route+"|"+r.window;if(r.date===first[c])base[c+"|"+r.airline]=r.fare});
function routeIndex(list){
 const cells={};
 list.forEach(r=>{const c=r.route+"|"+r.window,b=base[c+"|"+r.airline];if(b)(cells[c]??=[]).push(Math.log(r.fare/b))});
 const v=Object.values(cells).map(a=>100*Math.exp(mean(a)));
 return v.length?mean(v):null;
}
function summary(list){
 const parts=Object.keys(WEIGHTS).map(code=>{const l=list.filter(r=>r.route===code),i=routeIndex(l);return i===null?null:{code,index:i,fare:mean(l.map(r=>r.fare)),airlines:[...new Set(l.map(r=>r.airline))]}}).filter(Boolean);
 if(!parts.length)return null;
 const w=parts.reduce((a,p)=>a+WEIGHTS[p.code],0);
 return {parts,w,index:parts.reduce((a,p)=>a+WEIGHTS[p.code]*p.index,0)/w,fare:mean(parts.map(p=>p.fare))};
}
let view={list:[],series:[]};
const pct=(a,b)=>(a/b-1)*100;
const signed=v=>v===null?"—":`${v>=0?"↗ +":"↘ "}${v.toFixed(1)}%`;
function badge(id,v){$(id).textContent=signed(v);$(id).className="trend "+(v===null||v>=0?"up":"down")}
function render(){
 const list=rows.filter(match),all=[...new Set(list.map(r=>r.date))].sort();
 const since=new Date(Date.parse(all.at(-1)||0)-$("#periodSelect").value*864e5).toISOString().slice(0,10);
 const series=all.filter(d=>d>=since).map(d=>({date:d,...summary(list.filter(r=>r.date===d))})).filter(s=>s.parts);
 const now=series.at(-1),start=series.length>1?series[0]:null;
 const latest=now?list.filter(r=>r.date===now.date):[];
 view={list:latest,series};
 $("#indexValue").textContent=now?now.index.toFixed(1):"—";
 $("#avgFare").textContent=now?money(now.fare):"—";
 badge("#indexTrend",start?pct(now.index,start.index):null);badge("#fareTrend",start?pct(now.fare,start.fare):null);
 $("#routeCount").textContent=now?now.parts.length:0;$("#routeShare").textContent=(now?now.w:0)+"% of weight";
 $("#recordCount").textContent=list.length.toLocaleString("en-IN");$("#recordShare").textContent=`${all.length} collection days`;
 $("#routeTable").innerHTML=now?now.parts.map(p=>{const old=start&&start.parts.find(x=>x.code===p.code),c=old?pct(p.index,old.index):null;return `<tr><td><span class="route-name">${name(p.code)}</span><span class="route-code">${p.code}</span></td><td>${esc(p.airlines.join(", "))}</td><td class="fare">${money(p.fare)}</td><td>${p.index.toFixed(1)}</td><td>${signed(c)}</td><td><span class="status">${c===null?"New":c>=2?"Rising":c<=-2?"Falling":"Stable"}</span></td></tr>`}).join(""):`<tr><td colspan="6">No data. Run collect.py or widen the filters.</td></tr>`;
 $("#recordTable").innerHTML=latest.map(r=>`<tr><td>${r.date}</td><td>${esc(r.airline)}</td><td>${name(r.route)}</td><td>${r.travel} (T+${r.window})</td><td class="fare">${money(r.fare)}</td><td><span class="source-tag">Google Flights</span></td></tr>`).join("");
 $("#insightTitle").textContent=start?(now.index>=start.index?"Prices trending upward":"Prices trending downward"):"Trend not available yet";
 $("#insightIndex").textContent=now?`Index ${now.index.toFixed(1)}, with first collection = 100.`:"Collect fares to see highlights.";
 $("#insightFare").textContent=now?`${name(now.parts.reduce((a,p)=>p.fare>a.fare?p:a).code)} has the highest average fare.`:"";
 draw();
}
function draw(){
 const c=$("#indexChart"),{width:w,height:h}=c.getBoundingClientRect(),d=devicePixelRatio||1,s=view.series,x=c.getContext("2d");
 c.width=w*d;c.height=h*d;x.scale(d,d);
 $("#chartDates").innerHTML=s.length?`<span>${s[0].date}</span><span>${s.at(-1).date}</span>`:"";
 $("#chartSub").textContent="Collected fares · First collection = 100";
 if(!s.length)return;
 const v=s.map(p=>p.index),lo=Math.min(...v)-3,hi=Math.max(...v)+3;
 const X=i=>s.length<2?w/2:30+i*(w-40)/(s.length-1),Y=n=>8+(hi-n)*(h-16)/(hi-lo);
 x.font="9px DM Sans";x.fillStyle="#9aa5b5";x.fillText(hi.toFixed(0),2,12);x.fillText(lo.toFixed(0),2,h-6);
 x.strokeStyle=x.fillStyle="#5872ee";x.lineWidth=2.5;x.beginPath();v.forEach((n,i)=>x.lineTo(X(i),Y(n)));x.stroke();
 v.forEach((n,i)=>{x.beginPath();x.arc(X(i),Y(n),3,0,7);x.fill()});
}
function csv(file,data){
 const a=document.createElement("a");
 a.href=URL.createObjectURL(new Blob(["\ufeff"+data.map(r=>r.map(v=>`"${String(v).replaceAll('"','""')}"`).join(",")).join("\r\n")],{type:"text/csv"}));
 a.download=file;a.click();
}
const fill=(id,items,label)=>$(id).insertAdjacentHTML("beforeend",items.map(v=>`<option value="${esc(v)}">${esc(label(v))}</option>`).join(""));
fill("#routeSelect",Object.keys(WEIGHTS),name);fill("#airlineSelect",[...new Set(rows.map(r=>r.airline))].sort(),v=>v);
["route","airline","window","period"].forEach(k=>$(`#${k}Select`).addEventListener("change",render));
$("#exportRoutes").onclick=()=>{const n=view.series.at(-1);csv("routes.csv",[["Date","Route","Average fare INR","Index"],...(n?n.parts.map(p=>[n.date,p.code,Math.round(p.fare),p.index.toFixed(1)]):[])])};
$("#exportRecords").onclick=()=>csv("observations.csv",[["Date","Route","Window","Travel date","Airline","Fare"],...view.list.map(r=>[r.date,r.route,"T+"+r.window,r.travel,r.airline,r.fare])]);
function method(){
 $("#modalTitle").textContent="Index methodology";
 $("#modalBody").innerHTML=`<p>Cheapest non-stop fare per airline, route and booking window. Matched airline price ratios are combined by geometric mean (Jevons); windows are averaged equally; routes use Laspeyres-type weights.</p><div class="formula">I<sub>t</sub> = Σ w<sub>i</sub> I<sub>i,t</sub></div><p>Base: first collection = 100. Missing routes are dropped and weights re-scaled. Weights are placeholders.</p><p>${Object.entries(WEIGHTS).map(([k,v])=>`${k}: ${v}%`).join(", ")}</p>`;
 $("#modal").showModal();
}
$("#methodBtn").onclick=method;$("#modalClose").onclick=()=>$("#modal").close();
document.querySelectorAll(".nav-link").forEach(a=>a.onclick=e=>{e.preventDefault();document.querySelectorAll(".nav-link").forEach(b=>b.classList.toggle("active",a===b));$("#sidebar").classList.remove("open");$(a.hash).scrollIntoView({behavior:"smooth"});if(a.hash==="#methodology")method()});
$("#menuBtn").onclick=()=>$("#sidebar").classList.toggle("open");
$("#dismissNotice").onclick=()=>$(".notice").remove();
$("#chartInfo").onclick=()=>{$("#toast").textContent="One point per collection day.";$("#toast").classList.add("show");setTimeout(()=>$("#toast").classList.remove("show"),2500)};
$("#statusPill").onclick=()=>$("#statusPop").hidden=!$("#statusPop").hidden;
const m=live.meta;
$("#statusPop").innerHTML=m?`<strong>Last collection</strong><p>${esc(m.time)}<br>${m.ok} of ${m.attempted} searches returned fares</p>`:"<strong>No data collected yet</strong>";
$("#todayLabel").textContent=new Intl.DateTimeFormat("en-IN",{month:"long",year:"numeric"}).format(new Date());
render();addEventListener("resize",draw);
