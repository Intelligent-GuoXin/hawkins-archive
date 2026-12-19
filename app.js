(() => {
'use strict';
const {seasons, characters, episodes, world, groups} = window.ARCHIVE;
const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const panel = $('#panel'), pane = $('#pane'), bar = $('#bar'), track = $('#locations');
const cast = id => characters.find(c => c.id === +id);
const originalIdentity = {...cast(25)};
const episode = key => episodes.find(e => e.key === key);
const uniqueCast = characters.filter((c,i) => characters.findIndex(x => x.key === c.key) === i);
const volumes = [episodes, uniqueCast, seasons, [{key:'cast',name:'全剧人物图鉴'}]];
const collection = key => volumes.find(items => items.some(x => x.key === key));
const icons = {
  map:'M2 5 9 2l6 3 7-3v17l-7 3-6-3-7 3ZM9 2v17m6-14v17',
  pin:'M20 10c0 5.5-8 12-8 12s-8-6.5-8-12a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  calendar:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM7 3v4m10-4v4M3 10h18',
  down:'m5 9 7 7 7-7', plus:'M4 12h16M12 4v16', minus:'M4 12h16',
  fit:'M4 9V4h5m6 0h5v5m0 6v5h-5M9 20H4v-5',
  timeline:'M3 5h11a3.5 3.5 0 0 1 0 7H9a3.5 3.5 0 0 0 0 7h12m-3-3 3 3-3 3M7 5a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
  sliders:'M3 7h3m5 0h10M3 17h10m5 0h3M11 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M18 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',
  bookmark:'M5 4q0-1.5 1.5-1.5h11Q19 2.5 19 4v17l-7-4.7L5 21z',
  shuffle:'M3 6h2c6 0 7 12 13 12h3m-3-3 3 3-3 3M3 18h2c2 0 3.5-1.4 5-3.4M14 9c1-2 2.5-3 4-3h3m-3-3 3 3-3 3',
  link:'M9 15l6-6m-4-2 3-3a4.25 4.25 0 0 1 6 6l-3 3m-4 4-3 3a4.25 4.25 0 0 1-6-6l3-3',
  check:'m4 12 5 5L20 6',
  search:'M17 17l4.5 4.5 M19 10.8a8.2 8.2 0 1 1-16.4 0 8.2 8.2 0 0 1 16.4 0',
  book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  network:'M15 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0M8 18a3 3 0 1 1-6 0 3 3 0 1 1 6 0M22 18a3 3 0 1 1-6 0 3 3 0 1 1 6 0M10.5 8 6.5 15M13.5 8l4 7M8 18h8',
  list:'M9 5h12M9 12h12M9 19h12M3 5h1M3 12h1M3 19h1',
  up:'M5 10l7-7 7 7M12 3v18', out:'M6 18 19 5M6 5h13v13', right:'m9 5 7 7-7 7',
  left:'m15 5-7 7 7 7', close:'M5 5l14 14M5 19 19 5', menu:'M3 6h18M3 12h18M3 18h18',
  mute:'M11 4 5.5 9H2v6h3.5l5.5 5zM16 9l6 6M16 15l6-6',
  sound:'M11 4 5.5 9H2v6h3.5l5.5 5zM15 8a6 6 0 0 1 0 8M18.5 4.5a11 11 0 0 1 0 15',
  lock:'M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3m-4 4v3',
  arrow:'M3 12h18m-7-7 7 7-7 7'
};
const icon = name => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[name]+'"/></svg>';
$$('[data-icon]').forEach(el => el.innerHTML = icon(el.dataset.icon));
function get(key) {
  try { return localStorage.getItem('hawkins.'+key); } catch { return null; }
}
function save(key, value) {
  try { localStorage.setItem('hawkins.'+key, value); } catch { /* Reading works without storage. */ }
}
let protectedMode = get('guard') !== 'off';
let historyStack = [], current, notification;
const safe = () => protectedMode && !current?.revealed;
const titleOf = e => protectedMode ? e.short : e.headline;
const relations = c => safe() ? c.friends : c.ties;
const labelOf = item => item.ep ? item.key+' · '+titleOf(item) : item.name+(item.title ? ' · '+item.title : '');
const action = (type, value='') => 'data-action="'+type+'" data-value="'+value+'"';
const img = (path, lazy=true) => '<img src="media/'+path+'.webp" alt="" '+(lazy?'loading="lazy"':'')+'>';
const btn = (type, value, label, glyph='book', kind='primary') => '<button class="btn '+kind+'" '+action(type,value)+'>'+icon(glyph)+label+'</button>';
const head = name => '<h3 class="subhead">'+name+'</h3>';
const caption = text => '<div class="eyebrow">'+text+'</div>';
const tabs = (items,type,selected) => items.map((name,i) => '<button class="tab" aria-pressed="'+(selected===i)+'" '+action(type,i)+'>'+name+'</button>').join('');
function announce(message) {
  const target = panel.open ? $('#notice') : $('#toast');
  clearTimeout(notification);
  $('#toast').textContent = $('#notice').textContent = '';
  target.textContent = message;
  notification = setTimeout(() => target.textContent = '',2300);
}
function syncGuard() {
  // The orderly's name is itself a reveal in season four.
  Object.assign(cast(25), protectedMode ? {name:'实验室护工', en:'The Orderly', role:'彩虹房间的帮手'} : originalIdentity);
  $$('.spoiler-switch').forEach(el => {
    el.setAttribute('aria-checked', String(protectedMode));
    el.title = protectedMode ? '已隐藏关键剧情，点击关闭防剧透' : '已显示完整剧情，点击开启防剧透';
  });
}
function drawCast(index) {
  $$('#groups button').forEach((el,i) => el.setAttribute('aria-pressed', String(index===i)));
  $('#cast').innerHTML = characters.filter(c => !groups[index] || c.group===groups[index]).map(c =>
    '<button class="actor" '+action('character',c.id)+'>'+img('cast/'+c.id)+'<b>'+c.name+'</b><small>'+c.role+'</small></button>').join('');
}
function resume() {
  const key = get('last');
  const item = collection(key)?.find(x => x.key===key);
  $('#resume').innerHTML = item ? '上次阅读 <button class="text-link" '+action('read',key)+'>'+labelOf(item)+icon('right')+'</button>' : '';
}
function start() {
  $('#seasons-grid').innerHTML = seasons.map(s =>
    '<button class="poster" '+action('season',s.id)+'>'+img('seasons/'+s.id,false)+'<span class="season-id">'+s.key+'</span><span class="poster-info"><strong>'+s.name+'</strong><small>'+s.title+' · '+s.count+' 集</small>'+icon('right')+'</span></button>').join('');
  $('#groups').innerHTML = tabs([...groups,'全部'],'group',0);
  syncGuard();
  timeline.init();
  atlas.init();
  drawCast(0);
  track.innerHTML = world.map(w => '<button class="topic" '+action('topic',w.id)+'>'+img('world/'+w.id)+'<b><small>'+w.en+'</small>'+w.name+'</b></button>').join('');
  $('#shelf').innerHTML = [
    ['episodes/S01E01','42 EPISODES','逐集漫画','comics'],
    ['episodes/S02E07','31 STORIES','人物故事','portraits'],
    ['world/starcourt','5 SEASONS','分季长图','posters']
  ].map(([photo,kicker,title,type]) => '<button class="shelf-card" '+action(type)+'>'+img(photo)+'<b><small>'+kicker+'</small>'+title+'</b>'+icon('arrow')+'</button>').join('');
  resume();
  updateNav();
  updateTrack();
}
function updateNav() {
  $('#mast').classList.toggle('solid', scrollY > 26);
  const links = $$('#nav a');
  let selected = links[0];
  for (const link of links) {
    if ($(link.hash).getBoundingClientRect().top <= innerHeight*.26) selected = link;
    link.removeAttribute('aria-current');
  }
  if (scrollY+innerHeight >= document.documentElement.scrollHeight-3) {
    const worldLink=links.find(link=>link.hash==='#world');
    selected = location.hash==='#world' && $('#world').getBoundingClientRect().top>0 ? worldLink : links.at(-1);
  }
  selected.setAttribute('aria-current','page');
}
function updateTrack() {
  $('[data-action="world-prev"]').disabled = track.scrollLeft < 3;
  $('[data-action="world-next"]').disabled = track.scrollLeft+track.clientWidth >= track.scrollWidth-4;
}
function menu(open) {
  $('#mast').classList.toggle('open',open);
  $('#burger').setAttribute('aria-expanded',String(open));
  $('#burger').innerHTML = icon(open?'close':'menu');
}
track.addEventListener('scroll',updateTrack,{passive:true});
addEventListener('resize', () => { updateTrack(); updateNav(); menu(false); });
addEventListener('scroll',updateNav,{passive:true});
addEventListener('hashchange',updateNav);

function row(type,id,path,hint,title,detail='') {
  return '<button class="entry" '+action(type,id)+'>'+img(path)+'<span>'+caption(hint)+'<b>'+title+'</b>'+(detail?'<small>'+detail+'</small>':'')+'</span>'+icon('right')+'</button>';
}
function episodeList(items, direct=false) {
  return '<div class="entries">'+items.map(e => row(direct?'read':'episode',e.key,'episodes/'+e.key,e.key,titleOf(e),e.intro)).join('')+'</div>';
}
function people(ids) {
  return '<div class="names">'+ids.map(id => '<button '+action('character',id)+'>'+img('cast/'+id)+cast(id).name+'</button>').join('')+'</div>';
}
function revealButton(label) {
  return '<button class="reveal" '+action('reveal')+'>'+icon('lock')+label+'<small>含剧透</small>'+icon('right')+'</button>';
}
function turn(type,items,index,value,label='篇') {
  const button = delta => {
    const next = items[index+delta];
    const lead = delta<0;
    return '<button class="turn" '+(next ? action(type,value(next)) : 'disabled')+'>'+(lead?icon('left')+'上':'下')+'一'+label+(lead?'':icon('right'))+'</button>';
  };
  return items.length>1 ? button(-1)+'<span>'+(index+1)+' / '+items.length+'</span>'+button(1) : '';
}
function seasonView(id) {
  const s = seasons[id-1];
  return [s.name+' · '+s.title,
    '<div class="feature">'+img('seasons/'+id,false)+'<div>'+caption(s.date+' · '+s.count+' 集')+'<h3>'+s.title+'</h3><p>'+s.intro+'</p>'+
    btn('read',s.key,'本季长图')+'</div></div>'+
    head('主要人物')+people(safe() && s.id===5 ? s.cast.filter(n=>n!==23) : s.cast)+head('分集故事')+episodeList(episodes.filter(e => e.s===s.id))+
    (safe()?revealButton('揭晓本季结局'):head('本季结局')+'<p>'+s.ending+'</p>'),
    turn('season',seasons,id-1,x=>x.id,'季')];
}
function listing(type, index) {
  const comics = type==='comics';
  const options = seasons.map(s=>s.name);
  if (!comics) options.unshift('全部');
  const list = episodes.filter(e=> (comics?e.s-1:e.s)===+index || (!comics && !+index));
  return [comics?'逐集漫画':'全部 42 集',
    '<div class="tabs">'+tabs(options,'switch',+index)+'</div>'+episodeList(list,comics)];
}
function episodeView(key) {
  const e = episode(key);
  const text = e.script.map(([name,body],i) => '<article>'+caption('0'+(i+1))+'<div><h4>'+name+'</h4><p>'+body+'</p></div></article>').join('');
  return [e.key+' · '+titleOf(e),
    '<div class="still">'+img('episodes/'+key,false)+'</div>'+caption(seasons[e.s-1].name+' · 第 '+e.ep+' 集')+
    '<h3>'+titleOf(e)+'</h3>'+(safe()?'':'<p class="english">'+e.title+'</p>')+'<p>'+e.intro+'</p>'+
    '<div class="actions">'+btn('read',key,'阅读六格漫画')+btn('season',e.s,'本季目录','list','ghost')+'</div>'+
    head('出场人物')+people(safe() && e.key==="S05E04" ? e.cast.filter(n=>n!==23) : e.cast)+timeline.entry(key)+(safe()?revealButton('展开六幕剧情'):head('六幕剧情')+'<div class="story">'+text+'</div>'),
    turn('episode',episodes,e.ord-1,x=>x.key,'集')];
}
function characterView(id) {
  const c = cast(id);
  const text = c.steps.map(([when,name,body]) => '<article>'+caption(when)+'<div><h4>'+name+'</h4><p>'+body+'</p></div></article>').join('');
  return [c.name+' · 人物档案',
    '<div class="feature portrait">'+img('cast/'+id,false)+'<div>'+caption(c.group+' · '+seasons[c.first-1].name+'登场')+'<h3>'+c.name+'</h3><p class="english">'+c.en+'</p><p>'+c.intro+'</p></div></div>'+
    '<div class="actions">'+btn('read',c.key,'人物长图')+btn('network',id,'人物关系图','network','ghost')+'</div>'+
    head(safe()?'初识关系':'关键关系')+'<div class="ties">'+relations(c).map(([n,rel]) => '<button '+action('character',n)+'>'+img('cast/'+n)+'<span><b>'+cast(n).name+'</b><small>'+rel+'</small></span></button>').join('')+'</div>'+
    timeline.related(c.id)+(safe()?revealButton('展开人物故事与结局'):head(c.tag)+'<p>'+c.lead+'</p><div class="story">'+text+'</div>'+head(c.endTitle)+'<p>'+c.end+'</p>')];
}
function topicView(id) {
  const w = world.find(x=>x.id===id);
  return ['世界观 · '+w.name,
    '<div class="still">'+img('world/'+id,false)+'</div>'+caption(w.en)+'<h3>'+w.name+'</h3><p>'+w.safe+'</p>'+
    (safe()?revealButton('揭晓背后的秘密'):head('背后的秘密')+'<p>'+w.full+'</p>')+head('相关剧集')+episodeList(w.episodes.map(episode)),
    turn('topic',world,world.indexOf(w),w=>w.id,'条')];
}

function networkView(id) {
  const c = cast(id), linked = relations(c);
  const nodes = linked.map(([n,rel]) => '<button class="node" '+action('network',n)+'><small>'+rel+'</small>'+img('cast/'+n,false)+'<b>'+cast(n).name+'</b></button>').join('');
  return ['人物关系图',
    '<div class="center">'+caption(safe()?'初识关系':'关键关系')+'<p>点击下方人物，沿着关系继续探索。</p></div>'+
    '<div class="graph"><button class="node hub" '+action('character',id)+'>'+img('cast/'+id,false)+'<b>'+c.name+'</b></button>'+
    '<svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><path d="M50 0V16 M'+(linked.length===3?'16.667 40V16H83.333V40 M50 16V40':'25 40V16H75V40')+'"/></svg><div class="ends">'+nodes+'</div></div>'+
    '<div class="actions centered">'+btn('character',id,'查看人物档案')+btn('read','cast','全员长图','network','ghost')+'</div>'+
    head('切换中心人物')+people(characters.filter(x=>x!==c).map(x=>x.id))];
}
function readView(key) {
  const set = collection(key);
  const i = set.findIndex(x=>x.key===key), item = set[i];
  const title = labelOf(item);
  if (safe()) return [title,'<div class="gate">'+icon('lock')+'<h3>这张长图含有剧透</h3><p>继续将显示'+(item.ep?'本集的完整剧情':item.group?'人物经历与结局':item.title?'本季关键情节和结局':'全剧人物关系与结局')+'，其他档案仍会隐藏剧透。</p><div class="actions centered">'+btn('reveal','','只看这一篇')+btn('back','','返回','left','ghost')+'</div></div>'];
  save('last',key);
  resume();
  const path='media/books/'+key+'.webp'+(key==='S03E03'?'?v=map-1':'');
  return [title,
    '<div class="sheet"><img id="long-page" alt="'+title+'长图" src="'+path+'"></div>'+
    '<a class="original" target="_blank" rel="noopener" href="'+path+'">在新标签页查看大图 '+icon('out')+'</a>',
    turn('read',set,i,x=>x.key,item.ep?'集':item.title?'季':'篇')];
}
function results() {
  const normalize = str => str.toLowerCase().replace(/[ .·，,、-]/g,'');
  const term = normalize(current.query||'');
  const match = (...values) => values.some(x=>normalize(x).includes(term));
  const found = $('#matches');
  const cs = characters.filter(c=>term ? match(c.name,c.en,c.role,c.group,c.id===3?'十一 11 011 el':'') : [1,2,3,4,6].includes(c.id));
  const ss = seasons.filter(s=>match(s.name,s.title,s.key,s.date,'第'+s.id+'季'));
  const ws = term ? world.filter(w=>match(w.name,w.en,w.intro)) : [];
  const es = term ? episodes.filter(e=>match(e.key,'s'+e.s+'e'+e.ep,'第'+e.s+'季第'+e.ep+'集',seasons[e.s-1].name+'第'+e.ep+'集',titleOf(e),e.intro,protectedMode?'':e.title)) : [];
  found.innerHTML = (cs.length ? head(term?'人物档案':'从人物开始')+people(cs.map(c=>c.id)):'')+
    (ss.length ? head('五季故事')+ss.map(s=>row('season',s.id,'seasons/'+s.id,s.date,s.name+' · '+s.title)).join(''):'')+
    (term ? atlas.matches(match):'')+
    (ws.length ? head('世界观')+ws.map(w=>row('topic',w.id,'world/'+w.id,w.en,w.name)).join(''):'')+
    (term ? timeline.matches(match):'')+(es.length ? head('分集故事 · '+es.length)+episodeList(es):'');
  if (!found.children.length) found.innerHTML = '<p class="empty">没有找到相关档案，试试「小十一」「霍金斯」或「S01E01」。</p>';
}
function about() {
  const tudum = 'https://www.netflix.com/tudum/articles/';
  const articles = seasons.map(s=>'<a rel="noopener" target="_blank" href="'+tudum+(s.id===5?'stranger-things-5-episode-8-ending-explained':'stranger-things-season-'+s.id+'-recap')+'">'+s.name+(s.id===5?'结局解读':'回顾')+icon('out')+'</a>').join('');
  return ['关于本站','<div class="about">'+caption('Hawkins Archive')+'<h3>霍金斯档案馆</h3><p>这是一份为《怪奇物语》观众制作的非官方中文导览，与 Netflix 及主创团队无隶属关系。故事依据剧集整理，章节小标题为本站自拟。插画由 AI 辅助创作，漫画对白是为阅读改写的情境对白。</p>'+
    head('第一次来到霍金斯？')+'<p>建议从第一季开始，按集浏览。防剧透开启时会收起关键反转和结局，但后续剧集的开场介绍可能包含前情。防剧透偏好和最近阅读的长图仅保存在此浏览器。</p>'+
    head('霍金斯地图')+'<p>这是一张剧情示意图，地点的相对位置为阅读方便而设计。点选标记可以按集回看事件，放大后可拖动地图。镇外、异界与记忆中的场景均有单独说明。</p>'+
    head('故事时间线')+'<p>选择年份或按人物、主题筛选。每个事件对应一格漫画，展开后可以阅读同集的其余五格。收藏和浏览进度仅保存在当前浏览器，分享链接不会改变对方的防剧透设置。</p>'+
    head('快捷键')+'<p>按 / 搜索，Esc 关闭窗口，方向键 ← 和 → 翻篇。环境音由浏览器实时合成，默认静音。</p>'+
    head('Netflix Tudum 官方资料')+'<div class="sources">'+articles+'</div></div>'];
}
function contents({type,value}) {
  switch (type) {
    case 'season': return seasonView(+value);
    case 'catalog': case 'comics': return listing(type,+value);
    case 'episode': return episodeView(value);
    case 'event': return timeline.view(current);
    case 'character': return characterView(+value);
    case 'network': return networkView(+value);
    case 'topic': return topicView(value);
    case 'read': return readView(value);
    case 'portraits': return ['人物故事 · 31 篇','<div class="book-cast">'+uniqueCast.map(c => '<button '+action('read',c.key)+'>'+img('cast/'+c.id)+'<b>'+c.name+'</b>'+icon('right')+'</button>').join('')+'</div>'];
    case 'posters': return ['分季长图',seasons.map(s=>row('read',s.key,'seasons/'+s.id,s.key+' · '+s.count+' 集',s.name+' · '+s.title,s.date)).join('')];
    case 'search': return ['搜索档案','<label class="searchbox">'+icon('search')+'<input type="search" id="query" autocomplete="off" aria-label="搜索人物、集数或地点" placeholder="输入人物、集数或地点"></label><div id="matches"></div>'];
    case 'about': return about();
  }
}
function render(scroll=0) {
  const [title,body,controls=''] = contents(current);
  $('#panel-heading').textContent = title;
  $('#back').hidden = !historyStack.length;
  panel.classList.toggle('reading',current.type==='read' && !safe());
  pane.innerHTML = body;
  if (current.relatedOpen && pane.querySelector('.related')) pane.querySelector('.related').open=true;
  bar.innerHTML = controls;
  if (!panel.open) panel.showModal();
  const input = $('#query');
  if (input) {
    input.value = current.query||'';
    results();
    input.focus({preventScroll:true});
    input.oninput = () => { current.query=input.value; results(); pane.scrollTop=0; };
    input.onkeydown = e => {
      if(e.key==='Enter' && !e.isComposing) $('#matches button')?.click();
    };
  } else pane.focus({preventScroll:true});
  const page = $('#long-page');
  if (page) {
    page.onerror = () => { page.alt='长图未能加载，请检查网络后重试。'; announce('长图加载失败'); };
    page.onload = () => { if (page.isConnected) pane.scrollTop = scroll; };
  }
  pane.scrollTop = scroll;
}
// Only known archive identifiers can open a shared URL. The query and spoiler preference stay local.
function validRoute(type,value) {
  switch(type) {
    case 'season': return seasons.some(s=>String(s.id)===value);
    case 'episode': return Boolean(episode(value));
    case 'event': return Boolean(episode(value));
    case 'character': case 'network': return characters.some(c=>String(c.id)===value);
    case 'read': return Boolean(collection(value));
    case 'topic': return world.some(w=>w.id===value);
    case 'catalog': return /^[0-5]?$/.test(value);
    case 'comics': return /^[0-4]?$/.test(value);
    default: return ['about','search','posters','portraits'].includes(type) && !value;
  }
}
function restoreRoute() {
  const [type,value='',extra] = location.hash.slice(1).split('/');
  if (type==='map' && atlas.has(value,extra)) {
    if (panel.open) clearPanel();
    atlas.restore(value,extra);
    return;
  }
  if (type==='event' && extra && atlas.has(extra,value)) {
    if (!history.state?.archive) history.replaceState(null,'',location.pathname+location.search);
    open(type,value,true,undefined,extra);
    return;
  }
  if (extra!==undefined || !validRoute(type,value)) {
    if (panel.open) clearPanel();
    return;
  }
  if (!history.state?.archive) history.replaceState(null,'',location.pathname+location.search);
  open(type,value,true);
}
addEventListener('popstate',restoreRoute);
const routeFor=({type,value,place})=>'#'+type+(value ? '/'+value : '')+(place ? '/'+place : '');
function open(type,value='',replace=false,sequence,place) {
  menu(false);
  if (!replace && panel.open) {
    historyStack.push({...current,scroll:pane.scrollTop,relatedOpen:!!pane.querySelector('.related[open]')});
    if (historyStack.length>60) historyStack.shift();
  }
  const url=routeFor({type,value,place});
  if (history.state?.archive) history.replaceState({archive:true},'',url);
  else history.pushState({archive:true},'',url);
  current = {type,value,sequence,place};
  render();
}
function close() {
  clearPanel();
  if (history.state?.archive) history.back();
}
function clearPanel() {
  panel.close();
  historyStack = [];
  current = null;
  $('#notice').textContent = '';
  pane.replaceChildren();
  bar.replaceChildren();
}
function back() {
  if (!historyStack.length) return close();
  current = historyStack.pop();
  history.replaceState({archive:true},'',routeFor(current));
  render(current.scroll);
}
function toggleGuard() {
  protectedMode = !protectedMode;
  save('guard',protectedMode?'on':'off');
  syncGuard();
  timeline.resetGuard(panel.open ? [...historyStack,current] : []);
  atlas.update();
  drawCast($$('#groups button').findIndex(b=>b.getAttribute('aria-pressed')==='true'));
  resume();
  if (panel.open) {
    for(const view of [...historyStack,current]) {
      view.revealed=false;
      delete view.frame;
    }
    render();
  }
  announce(protectedMode?'防剧透已开启，关键剧情已隐藏':'防剧透已关闭，将显示完整剧情');
}
// Synthesise a quiet pad and a short arpeggio locally, only after a user gesture.
let audio;
async function toggleAudio() {
  try {
    if (!audio) {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const low = ctx.createBiquadFilter(), volume = ctx.createGain();
      low.type='lowpass'; low.frequency.value=780;
      low.connect(volume).connect(ctx.destination);
      volume.gain.value=0;
      [55,82.41,110.12,130.81,164.81,246.94].forEach((freq,i) => {
        const osc=ctx.createOscillator(), gain=ctx.createGain();
        osc.type=i%2?'triangle':'sine'; osc.frequency.value=freq;
        gain.gain.value=i<3 ? .12 : .052;
        osc.connect(gain).connect(low); osc.start();
      });
      let step=0;
      function note() {
        if(ctx.state!=='running') return;
        const osc=ctx.createOscillator(), gain=ctx.createGain(), now=ctx.currentTime;
        osc.frequency.value=[220,329.63,392,493.88,440,329.63,261.63,293.66][step++%8];
        gain.gain.setValueAtTime(0,now);
        gain.gain.linearRampToValueAtTime(.063,now+.035);
        gain.gain.exponentialRampToValueAtTime(.0001,now+1.55);
        osc.connect(gain).connect(low); osc.start(); osc.stop(now+1.6);
      }
      audio = {ctx,volume,note,playing:false};
    }
    const {ctx,volume,note,playing} = audio;
    clearTimeout(audio.stop);
    clearInterval(audio.loop);
    if (!playing) {
      await ctx.resume();
      audio.loop=setInterval(note,460);
    } else {
      audio.stop=setTimeout(()=>ctx.suspend(),650);
    }
    audio.playing=!playing;
    volume.gain.setTargetAtTime(playing?0:.38,ctx.currentTime,playing ? .085 : .42);
    const button=$('.radio');
    button.setAttribute('aria-pressed', String(!playing));
    button.title=playing?'播放环境音':'关闭环境音';
    button.setAttribute('aria-label',button.title);
    $('#audio-state').innerHTML=icon(playing?'mute':'sound');
  } catch { announce('当前浏览器无法播放环境音'); }
}
document.addEventListener('click',event=>{
  const control=event.target.closest('[data-action]');
  if (!control || control.id!=='burger') menu(false);
  if (!control) return;
  const {action:type,value}=control.dataset;
  if (atlas.handle(type,value)) return;
  if (timeline.handle(type,value,control,current)) return;
  switch(type) {
    case 'menu': return menu(!$('#mast').classList.contains('open'));
    case 'spoilers': return toggleGuard();
    case 'audio': return toggleAudio();
    case 'group': return drawCast(+value);
    case 'switch': return open(current.type,value,true);
    case 'world-prev': case 'world-next': {
      const step=track.children[1].offsetLeft-track.children[0].offsetLeft;
      track.scrollBy({left:(type==='world-prev'?-1:1)*step*Math.max(1,Math.round(track.clientWidth/step)),behavior:'smooth'});
      return;
    }
    case 'close': return close();
    case 'back': return back();
    case 'reveal': {
      const y=control.getBoundingClientRect().top;
      current.revealed=true;
      const reset=['read','event'].includes(current.type);
      render(reset?0:pane.scrollTop);
      if (!reset && y>innerHeight*.59) pane.scrollBy({top:y-innerHeight*.33,behavior:'smooth'});
      return;
    }
    default: open(type,value,bar.contains(control));
  }
});
panel.addEventListener('cancel',e=>{e.preventDefault(); close();});
panel.addEventListener('click',e=>{
  if (e.target!==panel) return;
  const r=panel.getBoundingClientRect();
  if (e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) close();
});
document.addEventListener('keydown',e=>{
  if (e.target.matches('input,textarea,select') || e.isComposing) return;
  if (e.key==='/' || ((e.ctrlKey||e.metaKey) && e.key.toLowerCase()==='k')) {
    e.preventDefault(); open('search','');
  } else if (panel.open && ['ArrowLeft','ArrowRight'].includes(e.key)) {
    const button=bar.querySelector(e.key==='ArrowLeft'?'button:first-child':'button:last-child');
    if (button) { e.preventDefault(); button.click(); }
  } else if (e.key==='Escape') menu(false);
});
const atlas = window.createAtlas({
  seasons, episode, action, icon, people, open, img, head, guard:()=>protectedMode, announce,
  dismiss:()=>{ if (panel.open) clearPanel(); },
  illustrate:m=>timeline.illustration(m,m.scene,true,true),
  locate:(key,id)=>timeline.locate(key,id)
});
const timeline = window.createTimeline({
  seasons, characters, episode, cast, safe, guard:()=>protectedMode, icon, img,
  action, btn, row, head, people, turn, caption, get, save, announce, open, atlas
});
start();
restoreRoute();
})();
