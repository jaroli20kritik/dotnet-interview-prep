{
/* ===== APP ===== */
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]));
const store={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const ROAD=window.ROAD,DAYS=window.DAYS,WEAK=window.WEAK;
let marks=store.get("np45marks",{}),showHi=store.get("np45hi",true),done=store.get("np45done",{});
const pub=Object.keys(DAYS).map(Number).sort((x,y)=>x-y),latest=pub[pub.length-1];
const current=()=>pub.find(n=>!done[n])??latest;
const unlocked=n=>n===1||!!done[n-1];
const open_=n=>!!DAYS[n]&&unlocked(n);
let view="today",day=current(),tab="qa",filt="all",open={},welcome=null;
function head(){const c=current(),n=Object.keys(done).filter(k=>done[k]).length,pct=Math.round(n/45*100);
$("#pt").textContent="Day "+c+" of 45";$("#pb").style.width=Math.max(pct,2)+"%";$("#pp").textContent=pct+"%"}
head();
const okCount=d=>DAYS[d].qa.filter((q,i)=>marks[d+"-"+i]==="ok").length;
function complete(d){done[d]=true;store.set("np45done",done);head();const nx=d+1;
if(DAYS[nx]){welcome=d;location.hash="#day-"+nx;if(day===nx){tab="concepts";render()}scrollTo(0,0)}else render()}
function finishCard(d){const nx=d+1,has=!!DAYS[nx],t=ROAD[nx-1];
if(done[d])return `<div class="card fin done"><div><b>Day ${d} completed</b><span>${has?"Day "+nx+" is ready for you.":nx<=45?"Day "+nx+" ("+esc(t[2])+") will unlock here as soon as it's published.":"You've finished all 45 days."}</span></div>${has?`<a class="btn pri" href="#day-${nx}">Start Day ${nx} →</a>`:""}</div>`;
return `<div class="card fin"><div><b>Finished today's prep?</b><span>${okCount(d)} of ${DAYS[d].qa.length} questions marked understood. Completing the day opens ${has?"Day "+nx:"the next day as soon as it's published"}.</span></div><button class="btn pri" data-complete="${d}">Complete Day ${d}${has?" & start Day "+nx+" →":""}</button></div>`}
function solHtml(s){return `<details><summary>Show solution</summary>${codeBlock(s.code)}${s.expl||""}</details>`}

function side(){let h="",w="";for(const [n,wk,t] of ROAD){if(wk!==w){w=wk;h+=`<div class="wk">${esc(wk)}</div>`}
const has=open_(n);h+=has?`<a class="dl${view==="today"&&day===n?" on":""}" href="#day-${n}"><span>Day ${n} · ${esc(t)}</span>${done[n]?"<small>Done</small>":""}</a>`:`<div class="dl lock"><span>Day ${n} · ${esc(t)}</span><small>${unlocked(n)?"soon":"locked"}</small></div>`}
$("#side").innerHTML=h;$("#sideLbl").textContent=view==="today"?"Day "+day+" · "+DAYS[day].title:"Choose a day (1–45)"}
function codeBlock(c){return `<div class="code"><pre><code>${esc(c)}</code></pre><button data-copy>Copy</button></div>`}
function qCard(q,i,d){const id=d+"-"+i,m=marks[id],isOpen=open[id]??(i===0);
return `<article class="card q"><button class="qh" data-open="${id}" aria-expanded="${isOpen}"><span class="n">Q${i+1}</span><span class="t">${esc(q.t)}</span>${q.s||m?`<span class="tags">${q.s?'<span class="tag">Scenario</span>':""}${m==="ok"?'<span class="tag ok">Understood</span>':m==="rv"?'<span class="tag rv">Review</span>':""}</span>`:""}</button>
${isOpen?`<div class="qb"><div class="box en"><div class="lbl">Interview answer · English</div><p>${esc(q.a)}</p></div>
<div class="box hi"><div class="lbl">Samjho · Hinglish</div><p>${esc(q.h)}</p></div>
${q.c?codeBlock(q.c):""}
<div class="two"><div><div class="lbl" style="color:var(--mut)">Follow-up questions</div><ul>${q.f.map(x=>`<li>${esc(x)}</li>`).join("")}</ul></div><div class="tip"><div class="lbl">Interview tip</div>${esc(q.tip)}</div></div>
<div class="act"><button class="btn${m==="ok"?" pri":""}" data-mark="${id}|ok">Mark as understood</button><button class="btn${m==="rv"?" pri":""}" data-mark="${id}|rv">Review later</button></div></div>`:""}</article>`}
function dayView(){const D=DAYS[day];const tabs=[["concepts","Concepts"],["qa","Q&A · "+D.qa.length],["coding","Coding · "+D.coding.length],["sql","SQL (DB2) · "+D.sql.items.length],["turn","Your turn · "+D.yourTurn.length],["rev","Revision"]];
let body="";
if(tab==="concepts")body=`<div class="card sec">${D.concepts}</div>`;
if(tab==="qa"){const list=D.qa.map((q,i)=>[q,i]).filter(([q,i])=>filt==="all"||(filt==="sc"&&q.s)||(filt==="rv"&&marks[day+"-"+i]==="rv"));
body=`<div class="tools"><div class="pills">${[["all","All"],["sc","Scenario"],["rv","Review later"]].map(([k,l])=>`<button class="pill${filt===k?" on":""}" data-f="${k}">${l}</button>`).join("")}</div><label class="tg"><input type="checkbox" id="hiT"${showHi?" checked":""}> Show Hinglish explanations</label></div>
<div class="qlist${showHi?"":" hideHi"}">${list.length?list.map(([q,i])=>qCard(q,i,day)).join(""):'<div class="card empty">Nothing here yet.</div>'}</div>`+finishCard(day)}
if(tab==="coding")body=D.coding.map(c=>`<div class="card sec"><h2>${esc(c.t)}</h2><p>${c.p}</p><details><summary>Hint (Hinglish)</summary><p class="note">${c.hint}</p></details>${c.sol?solHtml(c.sol):'<p class="note">Attempt it yourself first. The solution is added after the practice round.</p>'}</div>`).join("");
if(tab==="sql")body=`<div class="card sec"><h2>Table used today</h2>${codeBlock(D.sql.schema)}</div>`+D.sql.items.map(s=>`<div class="card sec"><h2>${esc(s.t)}</h2><p>${esc(s.p)}</p>${s.sol?solHtml(s.sol):'<p class="note">Write it in DB2 syntax first. The solution is added after the practice round.</p>'}</div>`).join("");
if(tab==="turn")body=`<div class="card sec"><h2>Test yourself</h2><p class="note">Answer out loud or on paper before checking the Q&amp;A tab.</p><ol>${D.yourTurn.map((x,i)=>`<li>${esc(x)}${D.yourTurnAns&&D.yourTurnAns[i]?`<details><summary>Show answer</summary><p>${esc(D.yourTurnAns[i])}</p></details>`:""}</li>`).join("")}</ol></div>`;
if(tab==="rev")body=`<div class="card sec"><h2>Quick revision</h2><ul>${D.revision.map(x=>`<li>${esc(x)}</li>`).join("")}</ul></div>`;
if(tab!=="qa")body+=finishCard(day);
const ok=okCount(day),tot=D.qa.length;
$("#main").innerHTML=`<div style="display:flex;flex-direction:column;gap:10px"><div class="kick">${esc(D.week)}</div>${welcome&&welcome===day-1?`<div class="card fin done" role="status"><div><b>Day ${welcome} completed. Welcome to Day ${day}!</b><span>Start with Concepts, which includes a quick recap of Day ${welcome}.</span></div></div>`:""}<h1>Day ${day} — ${esc(D.title)}</h1><div class="chips">${D.chips.map(c=>`<span class="chip">${esc(c)}</span>`).join("")}</div><div class="dprog"><div class="mbar"><i style="width:${Math.round(ok/tot*100)}%"></i></div><span>${ok} / ${tot} understood${done[day]?" · Day completed":""}</span></div><p class="hint">Tip: hover any word for 2 seconds (press and hold on phone) to see its Hinglish meaning.</p></div>
<div class="tabs" role="tablist">${tabs.map(([k,l])=>`<button role="tab" aria-selected="${tab===k}" class="${tab===k?"on":""}" data-tab="${k}">${esc(l)}</button>`).join("")}</div>${body}`}
function lockView(){const t=ROAD[day-1],c=current();
$("#main").innerHTML=`<div class="card sec" style="text-align:center;padding:40px 20px"><h1 style="font-size:28px">Day ${day} is locked</h1><p class="note">${esc(t[2])}</p><p>${unlocked(day)?"This day hasn't been published yet. It will appear here automatically.":"Complete Day "+(day-1)+" to unlock it."}</p><a class="btn pri" style="display:inline-flex;align-items:center;min-height:48px;text-decoration:none" href="#day-${c}">Go to Day ${c}</a></div>`}
function roadView(){let h="",w="";for(const [n,wk,t] of ROAD){const D=DAYS[n];let st=!unlocked(n)?"Locked":"Coming soon";if(open_(n)){st=done[n]?"Completed":okCount(n)+" / "+D.qa.length+" understood"}
if(wk!==w){w=wk;h+=`<div class="rm-w">${esc(wk)}</div>`}
h+=`<div class="rm-r"><b>Day ${n}</b><span>${open_(n)?`<a href="#day-${n}">${esc(t)}</a>`:esc(t)}</span><span>${st}</span></div>`}
$("#main").innerHTML=`<h1>45-day roadmap</h1><p class="note" style="margin:0">Each day unlocks automatically when you complete the previous one.</p><div class="card rm">${h}</div>`}
function weakView(){const rv=[];for(const d in DAYS)DAYS[d].qa.forEach((q,i)=>{if(marks[d+"-"+i]==="rv")rv.push([d,i,q])});
$("#main").innerHTML=`<h1>Weak areas</h1>
<div class="card sec"><h2>Known weak areas</h2>${WEAK.length?`<ul>${WEAK.map(w=>`<li>${esc(w)}</li>`).join("")}</ul>`:'<p class="note">Nothing listed yet.</p>'}</div>
<div class="card sec"><h2>Marked "review later" on this device</h2>${rv.length?`<ul>${rv.map(([d,i,q])=>`<li><a href="#day-${d}" data-goq="${d}-${i}">Day ${d} · Q${i+1}</a> — ${esc(q.t)}</li>`).join("")}</ul>`:'<p class="note">No questions marked yet.</p>'}</div>`}
function searchView(){$("#main").innerHTML=`<h1>Search</h1><input type="search" id="sq" placeholder="Search all questions, e.g. boxing, DB2, StringBuilder" aria-label="Search questions"><div id="sr" style="display:flex;flex-direction:column;gap:10px"></div>`;
const run=()=>{const v=$("#sq").value.trim().toLowerCase();const out=[];if(v)for(const d in DAYS)if(open_(+d))DAYS[d].qa.forEach((q,i)=>{if((q.t+" "+q.a+" "+q.h).toLowerCase().includes(v))out.push(`<a class="card dl" href="#day-${d}" data-goq="${d}-${i}" style="padding:14px 16px"><span><b>Day ${d} · Q${i+1}</b> — ${esc(q.t)}</span></a>`)});
$("#sr").innerHTML=v?(out.join("")||'<div class="card empty">No matches.</div>'):""};$("#sq").addEventListener("input",run);$("#sq").focus()}
function render(){document.querySelectorAll("#nav a").forEach(a=>a.classList.toggle("on",a.dataset.v===view));side();
({today:dayView,roadmap:roadView,weak:weakView,search:searchView,locked:lockView})[view]()}
function route(){const h=location.hash.slice(1);const m=h.match(/^day-(\d+)$/);
if(m&&+m[1]>=1&&+m[1]<=45&&!open_(+m[1])){view="locked";day=+m[1]}
else if(m&&DAYS[+m[1]]){view="today";if(day!==+m[1]){day=+m[1];tab=welcome===day-1?"concepts":"qa";filt="all"}else if(welcome!==day-1)welcome=null}else if(["roadmap","weak","search"].includes(h))view=h;else{view="today";day=current();tab="qa"}
render();$("#side").classList.remove("open");$("#sideBtn").setAttribute("aria-expanded","false")}
document.addEventListener("click",e=>{const t=e.target.closest("button,a");if(!t)return;
if(t.dataset.tab){tab=t.dataset.tab;render()}
else if(t.dataset.f){filt=t.dataset.f;render()}
else if(t.dataset.open){const id=t.dataset.open,i=+id.split("-")[1];open[id]=!(open[id]??(i===0));render()}
else if(t.dataset.mark){const [id,v]=t.dataset.mark.split("|");marks[id]=marks[id]===v?undefined:v;store.set("np45marks",marks);const d=+id.split("-")[0];if(v==="ok"&&marks[id]==="ok"&&!done[d]&&okCount(d)===DAYS[d].qa.length){complete(d);return}render()}
else if(t.dataset.complete){complete(+t.dataset.complete)}
else if(t.dataset.goq){const [d,i]=t.dataset.goq.split("-");tab="qa";filt="all";open[d+"-"+i]=true;day=+d;view="today";render()}
else if(t.hasAttribute("data-copy")){const c=t.previousElementSibling.textContent;try{navigator.clipboard.writeText(c).then(()=>{t.textContent="Copied";setTimeout(()=>t.textContent="Copy",1500)},()=>{})}catch(err){}}
else if(t.id==="sideBtn"){const o=$("#side").classList.toggle("open");t.setAttribute("aria-expanded",o)}});
document.addEventListener("change",e=>{if(e.target.id==="hiT"){showHi=e.target.checked;store.set("np45hi",showHi);render()}});
addEventListener("hashchange",route);route();
}
