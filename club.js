"use strict";
function startClub(){
let {team:t,matches,prefix,profile={},matchesAsOf}=JSON.parse(document.querySelector("#club-data").textContent);
const $=s=>document.querySelector(s),modal=$("#modal"),name=esc(t.name),city=esc(t.region);
const dateText=(m,year=false)=>new Intl.DateTimeFormat("ru",{day:"numeric",month:"long",...(year?{year:"numeric"}:{})}).format(new Date(m.date+"T12:00:00"));
const scored=m=>Number.isInteger(m.homeScore)&&Number.isInteger(m.awayScore);
const now=new Date(),today=[now.getFullYear(),String(now.getMonth()+1).padStart(2,"0"),String(now.getDate()).padStart(2,"0")].join("-");
let past,next,focus;
function deriveMatches(){
 past=matches.filter(scored).sort((a,b)=>b.date.localeCompare(a.date));
 next=matches.filter(m=>!scored(m)&&m.date>=today).sort((a,b)=>a.date.localeCompare(b.date));
 focus=next[0]||past[0];
}
deriveMatches();
const brand=clubBrand(t,prefix);
document.body.className="theme-"+t.theme+(t.theme==="press"?"":" type-poster");document.body.style.setProperty("--accent",t.color);
const row=(s,score)=>'<div class="side">'+badge(s,prefix)+'<span>'+esc(s.name)+'</span><b>'+esc(score)+'</b></div>';
const outcome=m=>{if(!scored(m))return ["Матч","next"];const diff=(m.homeScore-m.awayScore)*(m.home.id===t.id?1:-1);return diff>0?["Победа","green"]:diff<0?["Поражение","red"]:["Ничья",""]};
const button=(kind,label)=>'<button class="btn accent" data-kind="'+kind+'">'+label+'</button>';
const facts=()=>(past.length?[[past.length,"Матчей с результатом"],[past.filter(m=>outcome(m)[1]==="green").length,"Побед"],[past.reduce((a,m)=>a+(m.home.id===t.id?m.homeScore:m.awayScore),0),"Забито мячей"]].map(([n,l])=>'<div class="fact"><b>'+n+'</b><small>'+l+'</small></div>').join(""):'<p>По вопросам участия в команде и сотрудничества можно оставить обращение.</p>');
const strip=()=>(focus?'<div class="upnext"><div class="wrap strip"><span class="micro strip-tag">'+(scored(focus)?"Последний матч":"Ближайший матч")+'</span><span class="strip-main">'+esc(focus.home.name)+' &nbsp;'+(scored(focus)?focus.homeScore+" : "+focus.awayScore:"×")+'&nbsp; '+esc(focus.away.name)+'</span><span class="strip-when">'+icon("calendar")+dateText(focus)+' '+esc(focus.time)+'</span><button data-match="'+matches.indexOf(focus)+'">О матче</button></div></div>':'');
if(!$(".hero"))$("#app").innerHTML=clubCover(t,prefix);
$("#app").insertAdjacentHTML("beforeend",strip()+'<section class="section wrap" id="matches"><div class="section-top"><h2>Матч-центр</h2><div class="tabs"><button data-tab="all">Обзор</button><button data-tab="next">Расписание</button><button data-tab="past">Результаты</button></div></div><div id="cards"></div></section><section class="club section" id="club"><div class="wrap club-row"><div class="club-heading"><div class="kicker micro">О команде</div><h2>'+name+'</h2><p>'+[city,"Футбольный клуб"].filter(Boolean).join(" · ")+'</p></div><div class="facts">'+facts()+'</div></div></section><section class="club-band player-band" id="join" aria-labelledby="join-title"><div class="wrap band-content"><h2 id="join-title">Играть за клуб</h2><div class="band-action"><p>Расскажите о своей позиции и игровом опыте для знакомства с командой.</p>'+button("player","Заполнить анкету")+'</div></div></section><section class="club-band partner-band" id="partners" aria-labelledby="partners-title"><div class="wrap band-content"><h2 id="partners-title">Партнёрам</h2><div class="band-action"><p>Форма, площадка или совместное мероприятие. Предложите свой формат сотрудничества.</p>'+button("partner","Предложить партнёрство")+'</div></div></section><footer class="foot"><div class="wrap">'+brand+'<a href="#top">Наверх</a></div></footer>');
$("#club").insertAdjacentHTML("afterend",rosterSection(profile,prefix));
if(matchesAsOf)$("#matches").insertAdjacentHTML("beforeend",'<p class="data-date">'+esc(profileDate(matchesAsOf))+'</p>');
let activeTab="all",visibleLimit=6;
function cards(tab,limit=6){
 activeTab=tab;visibleLimit=limit;
 document.querySelectorAll("[data-tab]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.tab===tab));
 const list=tab==="next"?next:tab==="past"?past:[...next.slice(0,1),...past].slice(0,3);
 $("#cards").innerHTML=list.length?'<div class="grid">'+list.slice(0,limit).map(m=>{const [label,color]=outcome(m);return '<button class="match" data-match="'+matches.indexOf(m)+'"><div class="match-top">'+dateText(m,true)+'<span class="tag '+color+'">'+label+'</span></div>'+row(m.home,m.homeScore??"–")+row(m.away,m.awayScore??"–")+'<div class="card-end">'+icon(m.venue?"pin":"calendar")+esc(m.venue||m.time||"Матч клуба")+'</div></button>'}).join("")+'</div>'+(list.length>limit?'<button id="more" class="btn outline more">Показать ещё</button>':''):'<p class="empty">'+(tab==="next"?"Даты ближайших игр пока не опубликованы.":tab==="past"?"Подтверждённых результатов пока нет.":"Матчи появятся после публикации календаря.")+'</p>';
 if($("#more"))$("#more").onclick=()=>cards(tab,limit+12)
}
cards("all");
function show(body){modal.innerHTML='<button class="close" aria-label="Закрыть">×</button><div class="dialog-tag micro">'+name+'</div>'+body;modal.setAttribute("aria-label",modal.querySelector("h2")?.textContent||t.name);if(!modal.open)modal.showModal();$(".close").onclick=()=>modal.close()}
function download(blob,file){const u=URL.createObjectURL(blob),a=document.createElement("a");a.href=u;a.download=file;a.click();setTimeout(()=>URL.revokeObjectURL(u),3000)}
function match(m){
 show('<h2>'+dateText(m,true)+'</h2><div class="dialog-score">'+row(m.home,m.homeScore??"–")+row(m.away,m.awayScore??"–")+'</div>'+(m.time?'<p class="dialog-info">'+icon("clock")+esc(m.time)+' · местное время</p>':'')+(m.venue?'<p class="dialog-info">'+icon("pin")+esc(m.venue)+'</p>':'')+'<div class="dialog-actions">'+(!scored(m)?'<button id="ics" class="btn accent">В календарь</button>':'')+'<button id="poster" class="btn outline">Скачать афишу</button></div>');
 if($("#ics"))$("#ics").onclick=()=>{const clean=v=>String(v||"").replaceAll("\\","\\\\").replaceAll(",","\\,").replaceAll(";","\\;").replace(/[\r\n]/g," "),d=m.date.replaceAll("-","");download(new Blob([["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Club//Match//RU","BEGIN:VEVENT","UID:"+t.slug+"-"+d+"-"+encodeURIComponent(m.away.id)+"@club","DTSTAMP:"+new Date().toISOString().replace(/[-:]/g,"").split(".")[0]+"Z",(m.time?"DTSTART:"+d+"T"+m.time.replace(":","")+"00":"DTSTART;VALUE=DATE:"+d),"SUMMARY:"+clean(m.home.name+" — "+m.away.name),"LOCATION:"+clean(m.venue),"END:VEVENT","END:VCALENDAR",""].join("\r\n")],{type:"text/calendar"}),"match-"+d+".ics")};
 $("#poster").onclick=async()=>{await document.fonts.ready;const c=document.createElement("canvas");c.width=1080;c.height=1350;const g=c.getContext("2d");g.fillStyle="#151618";g.fillRect(0,0,1080,1350);g.fillStyle=t.color;g.fillRect(68,85,110,12);g.font="bold 35px Arial";g.fillText(scored(m)?"РЕЗУЛЬТАТ МАТЧА":"АФИША МАТЧА",68,168);g.fillStyle="#fff";g.font="bold 109px Oswald";g.fillText(m.home.name.toUpperCase(),68,515,950);g.fillStyle=t.color;g.fillText(scored(m)?m.homeScore+" : "+m.awayScore:"×",68,690);g.fillStyle="#fff";g.fillText(m.away.name.toUpperCase(),68,865,950);g.font="bold 45px Arial";g.fillText(dateText(m,true)+"   "+(m.time||""),68,1100,950);g.font="32px Arial";g.fillText(m.venue||"",68,1170,950);c.toBlob(b=>{if(b)download(b,t.slug+"-"+m.date+".png")})}
}
function form(kind){const player=kind==="player",links=t.links||{},url=player?links.player:links.partner;
 if(url){show('<h2>'+(player?"Анкета игрока":"Партнёрство")+'</h2><p class="sub">'+(player?"Анкета для тех, кто хочет играть за «'+name+'». Откроется в новой вкладке.":"Форма для партнёрских предложений клубу «'+name+'». Откроется в новой вкладке.")+'</p><div class="dialog-actions"><a class="btn accent" href="'+esc(url)+'" target="_blank" rel="noopener">'+(player?"Заполнить анкету":"Открыть форму")+'</a></div>');return}
 show('<h2>'+(player?"Анкета игрока":"Партнёрство")+'</h2><p class="sub">'+(player?"Команда готовит анкету для новых игроков. Ссылка появится на этой странице, как только клуб её пришлёт.":"Клуб готовит форму для партнёрских предложений. Ссылка появится на этой странице, как только команда её пришлёт.")+'</p>');
}
document.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.tab)cards(b.dataset.tab);if(b.dataset.match!==undefined)match(matches[Number(b.dataset.match)]);if(b.dataset.kind)form(b.dataset.kind);if(b.matches(".menu"))b.setAttribute("aria-expanded",$("#nav").classList.toggle("open"))});
modal.addEventListener("click",e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}});

if(location.protocol!=="file:")clubPayload().then(live=>{
 if(!live)return;
 t=live.team;matches=live.matches;profile=live.profile||{};
 deriveMatches();
 const oldStrip=$(".upnext");
 if(oldStrip)oldStrip.remove();
 $(".hero").insertAdjacentHTML("afterend",strip());
 $(".facts").innerHTML=facts();
 cards(activeTab,visibleLimit);
 const roster=$("#roster"),expanded=roster.querySelector("details")?.open;
 roster.outerHTML=rosterSection(profile,prefix);
 const details=$("#roster details");if(expanded&&details)details.open=true;
 document.querySelectorAll(".head .brand,.foot .brand").forEach(el=>el.outerHTML=clubBrand(t,prefix));
 if(live.matchesAsOf){let note=$("#matches .data-date");if(!note){note=document.createElement("p");note.className="data-date";$("#matches").append(note)}note.textContent=profileDate(live.matchesAsOf)}
});

}
startClub();
