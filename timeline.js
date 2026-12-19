'use strict';
window.createTimeline = function createTimeline({
  seasons, characters, episode, cast, safe, guard, icon, img, action, btn, row,
  head, people, turn, caption, get, save, announce, open, atlas
}) {
  const $ = selector => document.querySelector(selector);
  const events = window.MOMENTS.map(m=>({...m,season:episode(m.key).s}));
  const byKey = new Map(events.map(m=>[m.key,m]));
  const years = $('#years'), rail = $('#time-cards'), who = $('#who'), what = $('#what');
  const prev = $('[data-action="earlier"]'), next = $('[data-action="later"]');
  const continued = $('[data-action="continue-time"]'), random = $('[data-action="random"]');
  const stored = name => new Set((get(name)||'').split(',').filter(k=>byKey.has(k)));
  const favorites = stored('savedEvents'), seen = stored('seenEvents');
  const persist = (name,keys) => save(name,[...keys].join(','));
  const ids = (m,locked) => locked ? m.cast : [...m.cast,...m.more];
  const pad = n => String(n).padStart(2,'0');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let visible = events, onlySaved = false, last = get('lastEvent'), anchor;
  const slides = () => [...rail.querySelectorAll('.moment')];
  const left = card => card.offsetLeft-rail.firstElementChild.offsetLeft;
  const step = () => visible.length>1 ? left(rail.children[1]) : rail.clientWidth;
  const firstIndex = () => Math.max(0,Math.round(rail.scrollLeft/step()));

  function init() {
    what.innerHTML='<option value="">全部主题</option>'+[...new Set(events.map(m=>m.tag))].map(t=>'<option>'+t+'</option>').join('');
    who.onchange = what.onchange = () => refresh();
    years.innerHTML=seasons.map(s=>'<button '+action('year',s.id)+' aria-label="'+s.year+' 年，'+s.name+'"><b>'+s.year+'</b><span>'+s.name+'</span><i></i></button>').join('');
    rail.addEventListener('scroll',sync,{passive:true});
    rail.addEventListener('keydown',e=>{
      if(!visible.length || !['ArrowLeft','ArrowRight','Home','End'].includes(e.key)) return;
      e.preventDefault();
      const card=e.target.closest('.moment');
      const index=card ? slides().indexOf(card) : firstIndex();
      const target=e.key==='End'?visible.length-1:e.key==='Home'?0:index+(e.key==='ArrowRight'?1:-1);
      const here=rail.children[target];
      if (!here) return;
      here.querySelector('.open-moment').focus({preventScroll:true});
      jump(target);
    });
    window.addEventListener('resize',sync);
    // Let vertical scrolling and pinch-zoom stay native on a comic panel.
    let origin;
    const pane=$('#pane');
    pane.addEventListener('touchstart',e=>{
      origin=e.touches.length===1 && e.target.closest('.event-strip:not(.teaser-strip)') ? e.touches[0] : null;
    },{passive:true});
    pane.addEventListener('touchend',e=>{
      if(!origin) return;
      const dx=e.changedTouches[0].clientX-origin.clientX,dy=e.changedTouches[0].clientY-origin.clientY;
      origin=null;
      if(Math.abs(dx)<45 || Math.abs(dx)<1.5*Math.abs(dy)) return;
      const active=$('.frame-controls [aria-pressed=true]');
      (dx<0 ? active?.nextElementSibling : active?.previousElementSibling)?.click();
    },{passive:true});
    pane.addEventListener('touchcancel',()=>{origin=null;},{passive:true});
    refresh();
  }

  function bookmark(key) {
    const selected=favorites.has(key);
    return '<button class="pin" '+action('bookmark',key)+' aria-pressed="'+selected+'" aria-label="'+(selected?'取消收藏':'收藏')+'事件「'+byKey.get(key).name+'」">'+icon('bookmark')+'</button>';
  }
  function card(m,place) {
    const persons=ids(m,guard());
    const cardAttributes=place?'class="moment mapped" data-place="'+place+'"':'class="moment"';
    return '<article '+cardAttributes+' data-key="'+m.key+'"><button class="open-moment" '+action('event',m.key)+'>'+
      '<span class="art">'+img('episodes/'+m.key)+'<span class="marker">'+m.key+'</span></span>'+
      '<span class="details"><span class="moment-label">'+m.tag+'<span class="seen" '+(seen.has(m.key)?'':'hidden')+'>'+icon('check')+'已读</span></span>'+
      '<strong>'+m.name+'</strong><span class="participants">'+persons.slice(0,3).map(id=>img('cast/'+id)).join('')+
      '<span>'+persons.map(n=>cast(n).name).slice(0,2).join('、')+(persons.length>2?'等':'')+'</span>'+icon('right')+'</span></span></button>'+bookmark(m.key)+atlas.links(m.key,true,place)+'</article>';
  }
  function sync() {
    const idx=Math.min(firstIndex(),visible.length-1);
    const end=rail.scrollWidth-rail.clientWidth-rail.scrollLeft<4;
    prev.disabled=rail.scrollLeft<4;
    next.disabled=end;
    // A filter can leave two seasons sharing the final row of cards.
    // Keep the chosen year selected when there is no more room to scroll.
    const active=(end && anchor ? anchor.season : visible[idx]?.season) || 0;
    [...years.children].forEach((el,i)=>{
      el.setAttribute('aria-pressed',String(i+1===active));
      el.classList.toggle('past',i+1<active);
    });
    years.style.setProperty('--elapsed',Math.max(0,(active-1)*25)+'%');
  }
  function jump(index, instant=false) {
    const card=rail.children[index];
    if(!card || !visible.length) return;
    rail.scrollTo({left:left(card),behavior:(instant||reduce.matches)?'instant':'smooth'});
    if (instant) sync();
  }
  function updateProgress() {
    const count=visible.reduce((n,m)=>n+Number(seen.has(m.key)),0);
    $('#progress').innerHTML='<span>已读 '+count+' / '+visible.length+'</span><i><b style="width:'+(visible.length ? count/visible.length*100 : 0)+'%"></b></i>';
    continued.hidden=!count || count===visible.length;
    random.disabled=!visible.length;
    $('#saved-count').textContent=favorites.size;
  }
  function refresh(preserve=false) {
    const previous=preserve ? visible[firstIndex()]?.key : null;
    const selected=who.value;
    const options=characters.filter(c=>events.some(m=>ids(m,guard()).includes(c.id)));
    who.innerHTML='<option value="">全部人物</option>'+options.map(c=>'<option value="'+c.id+'">'+c.name+'</option>').join('');
    if(options.some(c=>String(c.id)===selected)) who.value=selected;
    visible=events.filter(m=>(!onlySaved || favorites.has(m.key)) && (!who.value || ids(m,guard()).includes(+who.value)) && (!what.value || m.tag===what.value));
    $('#saved').setAttribute('aria-pressed',String(onlySaved));
    $('#filter-label').textContent=who.value||what.value?'已筛选':'筛选';
    $('.filter-toggle').classList.toggle('filtered',Boolean(who.value||what.value));
    for(const el of years.children) el.disabled=!visible.some(m=>m.season===+el.dataset.value);
    rail.innerHTML=visible.length ? visible.map(m=>card(m)).join('') :
      '<div class="empty-track">'+icon(onlySaved?'bookmark':'sliders')+'<p>'+(onlySaved&&!favorites.size?'还没有收藏。点事件右上角的书签，就能把喜欢的故事留在这里。':'没有符合条件的事件，试试其他人物或主题。')+'</p><button class="text-link" '+action('reset-time')+'>查看全部事件 '+icon('right')+'</button></div>';
    anchor=null;
    if(visible.length) jump(Math.max(0,visible.findIndex(m=>m.key===previous)),true);
    sync();
    updateProgress();
  }
  function toggleBookmark(key) {
    const added=!favorites.has(key);
    if(added) favorites.add(key); else favorites.delete(key);
    persist('savedEvents',favorites);
    document.querySelectorAll('.pin[data-value="'+key+'"]').forEach(b=>{
      b.setAttribute('aria-pressed',String(added));
      b.setAttribute('aria-label',(added?'取消收藏':'收藏')+'事件「'+byKey.get(key).name+'」');
    });
    if(onlySaved) refresh(true); else updateProgress();
    announce(added?'已加入时间线收藏':'已取消收藏');
  }
  function markSeen(m) {
    last=m.key;
    save('lastEvent',last);
    seen.add(last);
    persist('seenEvents',seen);
    const flag=rail.querySelector('[data-key="'+last+'"] .seen');
    if(flag) flag.hidden=false;
    const index=visible.indexOf(m);
    if(index>=0){
      const card=rail.children[index];
      if(left(card)<rail.scrollLeft-3 || left(card)+card.clientWidth>rail.scrollLeft+rail.clientWidth+3) jump(index,true);
    }
    updateProgress();
  }
  function visit(index) {
    if(visible[index]) open('event',visible[index].key,false,visible.map(m=>m.key));
  }
  function locate(key,place) {
    if(!visible.includes(byKey.get(key))) {
      onlySaved=false; who.value=''; what.value=''; refresh();
      announce('已显示全部事件，定位到 '+key);
    }
    const index=visible.indexOf(byKey.get(key));
    anchor=visible[index];
    jump(index,true);
    const lastCard=rail.querySelector('.mapped');
    if(lastCard) lastCard.outerHTML=card(byKey.get(lastCard.dataset.key));
    rail.children[index].outerHTML=card(atlas.localMoment(place,key),place);
    rail.children[index].querySelector('.open-moment').focus({preventScroll:true});
    $('#timeline').scrollIntoView({block:'start'});
  }
  function resume() {
    const next=visible.find(m=>m.key>last && !seen.has(m.key)) || visible.find(m=>!seen.has(m.key));
    if(next) visit(visible.indexOf(next));
  }
  function entry(key) {
    const m=byKey.get(key);
    return '<button class="event-link" '+action('event',key)+'>'+icon('timeline')+'<span><small>时间线 · 第 '+m.scene+' 格</small><b>'+m.name+'</b></span>'+icon('right')+'</button>';
  }
  function rows(items) {
    return items.map(m=>row('event',m.key,'episodes/'+m.key,seasons[m.season-1].year+' · '+m.key+' · '+m.tag,m.name)).join('');
  }
  function related(id) {
    const items=events.filter(m=>ids(m,safe()).includes(id));
    if(!items.length) return '';
    return '<details class="related"><summary>'+icon('timeline')+'相关事件 <span>'+items.length+'</span>'+icon('right')+'</summary>'+rows(items)+'</details>';
  }
  function matches(match) {
    const items=events.filter(m=>match(m.name,m.teaser,m.tag,String(seasons[m.season-1].year)));
    return items.length ? head('时间线 · '+items.length)+rows(items) : '';
  }

  // The artwork is a CSS viewport onto the existing strip, not another set of 252 images.
  // Each measured offset is the panel's Y coordinate divided by the full image width.
  function illustration(m,frame,locked,preview=false) {
    const path='media/books/'+m.key+'.webp'+(m.key==='S03E03'?'?v=map-1':'');
    return '<div class="event-strip '+(locked?'teaser-strip':'')+'" style="--y:'+m.offsets[frame-1]+';--slice:'+(locked && frame%2===0?'.602':'.926')+'">'+
      '<img class="'+(preview?'map-source':'comic-source')+'" width="1100" height="4810" src="'+path+'" alt="'+(locked?m.name:episode(m.key).script[frame-1][0])+'，第 '+frame+' 格"></div>';
  }
  function comic(m,frame,locked) {
    const text=episode(m.key).script[frame-1];
    const tabs=Array.from({length:6},(_,i)=>'<button '+action('frame',i+1)+' aria-label="第 '+(i+1)+' 格" aria-pressed="'+(i+1===frame)+'" class="'+(i+1===m.scene?'keyframe':'')+'">'+pad(i+1)+'</button>').join('');
    return illustration(m,frame,locked)+
      (locked?'<p>'+m.teaser+'</p>':
        '<div class="frame-controls" aria-label="本集漫画分镜">'+tabs+'</div>'+
        '<h4>'+text[0]+'<small>'+(m.scene===frame?'时间线事件':'第 '+frame+' 格')+'</small></h4><p>'+text[1]+'</p>');
  }
  function view(state) {
    const original=byKey.get(state.value);
    const m=state.place ? atlas.localMoment(state.place,state.value) : original;
    markSeen(original);
    const set=state.sequence ? state.sequence.map(key=>byKey.get(key)) : events;
    const s=seasons[original.season-1], e=episode(m.key);
    const locked=safe();
    const frame=locked ? m.scene : state.frame||m.scene;
    return [s.date+' · '+m.key,
      '<div class="event-title"><div>'+caption(s.name+' · 第 '+e.ep+' 集  /  '+m.tag)+'<h3>'+m.name+'</h3></div>'+
      '<div class="event-tools">'+bookmark(m.key)+'<button class="icon-btn" aria-label="复制事件链接" title="复制事件链接" '+action('copy-event')+'>'+icon('link')+'</button></div></div>'+
      atlas.links(m.key,false,state.place)+
      '<div class="involved"><b>涉及人物</b>'+people(ids(m,locked))+'</div>'+
      '<div class="comic-window" aria-live="polite">'+comic(m,frame,locked)+'</div>'+
      '<div class="actions event-actions">'+(locked ? btn('reveal','','展开分镜 · 含剧透','lock') : '')+
      btn('read',m.key,'整集长图','book',locked?'ghost':'primary')+btn('episode',m.key,'分集剧情','list','ghost')+'</div>',
      turn('event',set,set.indexOf(original),x=>x.key,'个事件')];
  }
  async function share() {
    const url=location.href;
    try {
      await navigator.clipboard.writeText(url);
      announce('事件链接已复制');
    } catch {
      const input=document.createElement('input');
      input.readOnly=true;
      input.value=url;
      input.className='copy-url';
      input.setAttribute('aria-label','事件链接，可手动复制');
      $('.copy-url')?.remove();
      $('.event-title').after(input);
      input.select();
      announce('请复制已选中的链接');
    }
  }
  function handle(type,value,control,current) {
    switch(type) {
      case 'event': {
        const turning=control.closest('#bar');
        const relatedList=control.closest('.related');
        let sequence;
        if (turning) sequence=current.sequence;
        else if (rail.contains(control)) sequence=visible.map(m=>m.key);
        else if (relatedList) sequence=[...relatedList.querySelectorAll('.entry')].map(b=>b.dataset.value);
        const place=turning && atlas.has(current.place,value) ? current.place : control.closest('.mapped')?.dataset.place;
        open(type,value,!!turning,sequence,place);
        break;
      }
      case 'year': {
        const index=visible.findIndex(m=>m.season===+value);
        if(index<0) break;
        const lastScreen=left(rail.children[index]) >= rail.scrollWidth-rail.clientWidth-4;
        anchor=lastScreen ? visible[index] : null;
        if(lastScreen){
          rail.children[index].querySelector('.open-moment').focus({preventScroll:true});
          sync();
        }
        jump(index);
        break;
      }
      case 'earlier': case 'later': {
        anchor=null;
        const page=Math.max(1,Math.round(rail.clientWidth/step()));
        jump(Math.min(visible.length-1,Math.max(0,firstIndex()+(type==='earlier'?-page:page))));
        break;
      }
      case 'bookmark': toggleBookmark(value); break;
      case 'saved': onlySaved=!onlySaved; refresh(); break;
      case 'filters': {
        const filters=$('#time-filters');
        filters.hidden=!filters.hidden;
        control.setAttribute('aria-expanded',String(!filters.hidden));
        break;
      }
      case 'reset-time': onlySaved=false; who.value=''; what.value=''; refresh(); break;
      case 'frame': {
        if(safe() || current.type!=='event') break;
        current.frame=+value;
        const selected=current.place ? atlas.localMoment(current.place,current.value) : byKey.get(current.value);
        $('.comic-window').innerHTML=comic(selected,current.frame,false);
        $('.frame-controls [aria-pressed="true"]').focus({preventScroll:true});
        break;
      }
      case 'copy-event': share(); break;
      case 'continue-time': resume(); break;
      case 'random': {
        const pool=visible.filter(m=>m.key!==last);
        const pick=pool[Math.floor(Math.random()*pool.length)] || visible[0];
        if(pick) visit(visible.indexOf(pick));
        break;
      }
      default: return false;
    }
    return true;
  }
  function resetGuard(views) {
    refresh(true);
    for (const view of views) {
      if (!view.sequence || view.place) continue;
      view.sequence = visible.some(m=>m.key===view.value) ? visible.map(m=>m.key) : undefined;
    }
  }
  return {init,resetGuard,handle,view,related,entry,matches,illustration,locate};
};
