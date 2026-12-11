"use strict";
function publicPhoto(url){
 if(!/^https?:\/\/(?:www\.)?lfl\.ru\/photo\/(?:persons|clubs)\/[\w./-]+$/i.test(url||""))return "";
 return "https://i0.wp.com/"+url.replace(/^https?:\/\/(?:www\.)?/i,"www.");
}
function photoTag(record,field,prefix,alt){
 const local=record[field+"Local"],remote=publicPhoto(record[field]),src=local?prefix+local:remote;
 return src?'<img loading="lazy" decoding="async" referrerpolicy="no-referrer" src="'+esc(src)+'" data-fallback="'+esc(local?remote:"")+'" alt="'+esc(alt)+'">':"";
}
function profileDate(value){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(value||""))return "";
 const d=new Date(value+"T12:00:00");return 'Сведения на '+d.toLocaleDateString("ru",{day:"numeric",month:"long",year:"numeric"});
}
function peopleGrid(people,prefix){
 return '<div class="people-grid">'+people.map(p=>{
 const initials=p.name.split(/\s+/).slice(0,2).map(w=>w.charAt(0)).join("");
 return '<article class="person"><div class="portrait"><span aria-hidden="true">'+esc(initials)+'</span>'+photoTag(p,"photo",prefix,p.name)+'</div><div><h3>'+esc(p.name)+'</h3><p>'+esc([p.role,p.number?"№ "+p.number:""].filter(Boolean).join(" · "))+'</p></div></article>'
 }).join("")+'</div>';
}
function rosterSection(profile,prefix){
 const players=profile.players||[],staff=profile.staff||[],kits=profile.kits||[];
 const block=(title,rows,asOf,empty)=>'<div class="roster-head"><h3>'+title+'</h3><small>'+esc(profileDate(asOf))+'</small></div>'+(rows.length?peopleGrid(rows,prefix):'<p class="roster-empty">'+empty+'</p>');
 const cut=8;
 return '<section id="roster" class="section wrap squad"><h2>Команда</h2>'+block('Игроки'+(players.length?' · '+players.length:''),players.slice(0,cut),profile.playersAsOf,profile.playersAsOf?'В доступной заявке игроки не указаны.':'Подтверждённая заявка пока недоступна.')+(players.length>cut?'<details><summary>Весь состав · '+players.length+'</summary>'+peopleGrid(players.slice(cut),prefix)+'</details>':'')+block('Представители',staff,profile.staffAsOf,'Сведения о представителях пока не опубликованы.')+'<div class="roster-head" id="kit"><h3>Игровая форма</h3><small>'+esc(profileDate(profile.kitsAsOf||profile.kitAsOf))+'</small></div>'+(profile.kit?'<p>'+esc(profile.kit)+'</p>':'')+(kits.length?'<div class="kits">'+kits.map(k=>'<figure><div>'+photoTag(k,'url',prefix,k.label||'Игровая форма')+'</div><figcaption>'+esc(k.label||'Комплект')+'</figcaption></figure>').join('')+'</div>':profile.kit?'':'<p class="roster-empty">Изображение и цвета формы пока не подтверждены.</p>')+'</section>';
}
document.addEventListener("error",event=>{const img=event.target;if(!(img instanceof HTMLImageElement))return;if(img.dataset.fallback){img.src=img.dataset.fallback;delete img.dataset.fallback}else if(img.closest('.portrait,.kits,.badge'))img.hidden=true},true);
async function clubPayload(){
 const data=JSON.parse(document.querySelector("#club-data").textContent);
 if(location.protocol==="file:")return data;
 try{
  const res=await fetch("/api/club-sync?id="+encodeURIComponent(data.team.id),{signal:AbortSignal.timeout(3500)});if(!res.ok)return null;
  const live=await res.json(),old=data.profile||{};
  if(!Object.keys(live).some(k=>k!=="remoteId"))return null;
  for(const [field,dateKey,media] of [["players","playersAsOf","photo"],["staff","staffAsOf","photo"],["kits","kitsAsOf","url"]]){
   if(!Array.isArray(live[field])||!live[dateKey]||live[dateKey]<(old[dateKey]||""))continue;
   const files=new Map((old[field]||[]).filter(p=>p[media]).map(p=>[p[media],p[media+"Local"]]));
   old[field]=live[field].map(p=>({...p,[media+"Local"]:files.get(p[media])}));old[dateKey]=live[dateKey];
  }
  if(live.badge&&live.badge!==data.team.badgeUrl){data.team.badgeUrl=live.badge;delete data.team.badge}
  if(live.matches?.length){const index=new Map(),logos=new Map();for(const m of data.matches)for(const side of [m.home,m.away])logos.set(side.id,side);
   for(const m of [...data.matches,...live.matches]){for(const key of ["home","away"]){const s=m[key];m[key]={...logos.get(s.id),...s};}index.set([m.date,m.home.id,m.away.id].join("|"),m)}data.matches=[...index.values()];
  }
  data.profile=old;data.matchesAsOf=live.matchesAsOf;
 }catch{return null}return data;
}
