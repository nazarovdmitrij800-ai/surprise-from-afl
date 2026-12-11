"use strict";
const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const glyphs = {
 calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18m-14 4h3m3 0h3"/>',
 shirt:'<path d="m8 3-6 4 3 5 3-2v11h8V10l3 2 3-5-6-4c-1 3-7 3-8 0Z"/>',
 down:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>',
 pin:'<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2"/>',
 menu:'<path d="M3 7h18M3 12h18M3 17h18"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'
};
const icon = name => '<svg class="ico" aria-hidden="true" viewBox="0 0 24 24">'+glyphs[name]+'</svg>';
const abbr = name => {
 const words = name.replace(/^ФК\s+/i,"").split(/[\s-]+/).filter(Boolean);
 return (words.length>1 ? words[0][0]+words[1][0] : (words[0]||"ФК").slice(0,2)).toUpperCase();
};
function badge(team, prefix="") {
 const remote=/^https:\/\/(?:www\.)?lfl\.ru\/photo\/clubs\/[\w.\/-]+$/.test(team.badgeUrl||"")?"https://i0.wp.com/"+team.badgeUrl.slice(8):"";
 if(team.badge||remote){const fb=team.badge&&remote?' data-fallback="'+esc(remote)+'"':"";return '<span class="badge" aria-hidden="true"><img src="'+esc(team.badge?prefix+team.badge:remote)+'"'+fb+' loading="lazy" referrerpolicy="no-referrer" alt=""></span>'}
 const color=team.color || "#738d9c";
 const design=team.shape||0;
 const shape=['M5 5l19-4 19 4v21c0 12-12 20-19 24C17 46 5 38 5 26Z','M24 1 46 12v18L24 50 2 30V12Z','M24 2C10 2 3 12 3 25s9 24 21 24 21-11 21-24S38 2 24 2Z'][design%3];
 return '<span class="badge" aria-hidden="true"><svg viewBox="0 0 48 52"><path d="'+shape+'" fill="'+esc(color)+'" stroke="#262829" stroke-width="1.5"/><path d="M12 12 23 9m-11 6 14-4M14 37l10 6 10-7" fill="none" stroke="#fff" stroke-width="1.6"/><text x="24" y="32" fill="#121314" text-anchor="middle" font-family="Oswald,Arial,sans-serif" font-weight="700" font-size="19">'+esc(abbr(team.name))+'</text></svg></span>';
}

function clubBrand(t,prefix){
 return '<span class="brand">'+badge(t,prefix)+'<span><b class="display">'+esc(t.name)+'</b><small>'+esc(t.region)+'</small></span></span>';
}
function clubCover(t,prefix){
 const name=esc(t.name),city=esc(t.region),brand=clubBrand(t,prefix);
 const button=(kind,label)=>'<button class="btn accent" data-kind="'+kind+'">'+label+'</button>';
 return '<header id="top"><div class="head wrap"><a href="#top">'+brand+'</a><nav id="nav"><a href="#matches">Матчи</a><a href="#roster">Состав</a><a href="#kit">Форма</a><a href="#partners">Партнёрам</a></nav>'+button("player",icon("shirt")+"В команду")+'<button class="menu" aria-label="Меню" aria-expanded="false">'+icon("menu")+'</button></div></header><section class="hero" data-monogram="'+esc(abbr(t.name))+'" style="--photo:url(&quot;'+esc(prefix+"media/"+t.photo+".webp")+'&quot;)"><div class="photo"></div><div class="shade"></div><div class="grain"></div><div class="slash"></div><div class="wrap hero-inner"><div class="hero-copy"><div class="micro kicker">Футбольный клуб</div><h1 class="'+(t.name.length>16?"long":"")+'">'+name+'</h1><p class="city">'+city+'</p><div class="hero-actions"><a class="btn accent" href="#matches">'+icon("calendar")+'Матч-центр</a><a class="btn ghost" href="#club"><span>О команде</span></a></div></div></div></section>';
}
if(typeof module!=="undefined"&&module.exports)module.exports={clubCover};
