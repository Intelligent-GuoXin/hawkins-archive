'use strict';
window.createAtlas = function createAtlas({
  seasons, episode, action, icon, people, open, img, head, guard, announce,
  dismiss, illustrate, locate
}) {
  const $ = selector => document.querySelector(selector);
  const places=window.HAWKINS_PLACES, byId=new Map(places.map(p=>[p.id,p]));
  const moments=new Map(window.MOMENTS.map(m=>[m.key,m]));
  const year=$('#map-year'), picker=$('#map-place'), town=$('#town');
  const terrain=$('#terrain'), labels=$('#landmarks'), away=$('#elsewhere');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const has=(id,key)=>byId.has(id) && (!key || byId.get(id).stories.some(s=>s.key===key));
  const stories=p=>p.stories.filter(s=>!year.value || episode(s.key).s===Number(year.value));
  const available=()=>places.filter(p=>stories(p).length);
  const option=(value,label)=>'<option value="'+value+'">'+label+'</option>';
  const clamp=(value,min,max)=>Math.max(min,Math.min(value,max));
  const route=(id,key)=>'#map/'+id+'/'+key;
  const fragments=()=>location.hash.slice(1).split('/');
  let place=byId.get('byers'), key='S01E03', scale=1, x=0, y=0;

  function localMoment(id,code) {
    const m=moments.get(code);
    const detail=byId.get(id).stories.find(s=>s.key===code);
    return {...m,...detail,name:detail.title||m.name,teaser:detail.text||m.teaser};
  }
  function links(code,compact,selected) {
    const options=places.filter(p=>has(p.id,code));
    // For a cross-cut episode, the thumbnail goes to the main event's location.
    const story=p=>p.stories.find(s=>s.key===code);
    const preferred=options.find(p=>p.id===selected) || options.find(p=>!story(p).title && !story(p).context)
      || options.find(p=>!story(p).title) || options[0];
    if (compact) return '<button class="spot-link" '+action('map-go',preferred.id+'/'+code)+' aria-label="在地图查看'+preferred.name+'">'+icon('pin')+preferred.name+'</button>';
    return '<div class="event-places">'+options.map(p=>{
      const context=p.stories.find(s=>s.key===code).context;
      return '<button class="spot-link" '+action('map-go',p.id+'/'+code)+(p.id===selected?' aria-current="location"':'')+'>'+icon('pin')+p.name+(context?' · '+context:'')+icon('right')+'</button>';
    }).join('')+'</div>';
  }
  function matches(match) {
    const found=places.filter(p=>match(p.name,p.en,p.alias||'',p.region||''));
    return !found.length?'':head('地图地点 · '+found.length)+'<div class="search-places">'+found.map(p=>
      '<button '+action('map-go',p.id+'/'+p.stories[0].key)+'>'+icon('pin')+p.name+icon('right')+'</button>').join('')+'</div>';
  }

  // The map and all of its points share one coordinate system. Pins keep a fixed hit area as it zooms.
  function layout() {
    if(town.hidden) return;
    const w=town.clientWidth,h=town.clientHeight;
    x=clamp(x,w*(1-scale),0); y=clamp(y,h*(1-scale),0);
    terrain.style.width=terrain.style.height=100*scale+'%';
    terrain.style.transform='translate('+x+'px,'+y+'px)';
    town.classList.toggle('zoomed',scale>1);
    town.classList.toggle('detailed',scale*w>=1180);
    $('[data-action="zoom-in"]').disabled=scale>=3;
    $('[data-action="zoom-out"]').disabled=scale<=1;
    $('[data-action="recenter"]').disabled=scale===1;
  }
  function center(p) {
    if(!p.point || scale===1) return;
    x=town.clientWidth*(.5-scale*p.point[0]/1536);
    y=town.clientHeight*(.5-scale*p.point[1]/1024);
  }
  function zoom(amount) {
    const next=amount?clamp(scale+amount,1,3):1;
    if(scale===1) {scale=next; center(place);}
    else {
      const ratio=next/scale;
      x=town.clientWidth/2*(1-ratio)+x*ratio;
      y=town.clientHeight/2*(1-ratio)+y*ratio;
      scale=next;
    }
    layout();
  }
  function dragControls() {
    let drag=null;
    town.addEventListener('pointerdown',e=>{
      if(scale===1 || e.button!==0 || e.target.closest('button') || !e.isPrimary) return;
      drag={x:e.clientX-x,y:e.clientY-y,pointer:e.pointerId};
      town.setPointerCapture(e.pointerId);
      town.classList.add('moving');
    });
    town.addEventListener('pointermove',e=>{
      if(drag?.pointer!==e.pointerId) return;
      x=e.clientX-drag.x; y=e.clientY-drag.y;
      layout();
    });
    town.addEventListener('lostpointercapture',()=>{
      drag=null;town.classList.remove('moving');
    });
    labels.addEventListener('focusin',e=>{
      if(scale>1 && e.target.matches(':focus-visible')) {
        center(byId.get(e.target.dataset.value));layout();
      }
    });
    new ResizeObserver(layout).observe(town);
  }
  function marker(p) {
    const [cx,cy]=p.point;
    return '<button class="landmark'+(p.major?' major':'')+(cy<190?' lower':'')+'" '+action('map-point',p.id)+
      ' aria-label="'+p.name+'" style="left:'+cx/1536*100+'%;top:'+cy/1024*100+'%"><i></i><span>'+p.name+'</span></button>';
  }
  function refreshMap() {
    const list=available(), locals=list.filter(p=>p.point), others=list.filter(p=>!p.point);
    const group=(title,items)=>items.length?'<optgroup label="'+title+'">'+items.map(p=>option(p.id,p.name)).join('')+'</optgroup>':'';
    picker.innerHTML=group('霍金斯小镇',locals)+group('镇外与异界',others);
    picker.value=place.id;
    town.hidden=!place.point;
    away.hidden=!!place.point;
    for(const b of document.querySelectorAll('.atlas-modes button')) {
      const local=b.dataset.value==='town';
      b.setAttribute('aria-pressed',String(local===!!place.point));
      b.disabled=!(local?locals:others).length;
    }
    for(const b of labels.children) {
      const id=b.dataset.value;
      b.hidden=!locals.includes(byId.get(id));
      b.setAttribute('aria-pressed',String(id===place.id));
    }
    if(!away.hidden){
      away.innerHTML='<div class="away-grid">'+others.map(p=>
        '<button '+action('map-point',p.id)+' aria-pressed="'+(p===place)+'">'+img('episodes/'+stories(p)[0].key)+'<span><small>'+p.region+'</small>'+p.name+'</span></button>').join('')+'</div>';
    }
    layout();
  }
  function update() {
    const m=localMoment(place.id,key);
    const list=stories(place);
    const info=seasons[episode(key).s-1];
    const context=m.context||place.region;
    const ids=guard()?m.cast:[...m.cast,...m.more];
    const tabs=list.length>1 ? '<div class="place-stories" aria-label="切换该地点的事件">'+list.map(s=>
      '<button '+action('map-story',s.key)+' aria-pressed="'+(s.key===key)+'" title="'+localMoment(place.id,s.key).name+'">'+s.key+'</button>').join('')+'</div>' : '';
    $('#dossier').innerHTML=
      '<div class="atlas-title"><div><small>'+place.en+'</small><h3>'+place.name+'</h3></div>'+
      '<button class="icon-btn" '+action('map-share')+' aria-label="复制地点链接" title="复制地点链接">'+icon('link')+'</button></div>'+
      tabs+'<button class="map-preview" '+action('map-comic')+' aria-label="打开漫画《'+m.name+'》">'+illustrate(m)+
      '<span>'+icon('book')+'第 '+m.scene+' 格</span></button>'+
      '<div class="place-text"><small>'+info.year+' · '+key+(context?' · '+context:'')+'</small>'+
      '<h4>'+m.name+'</h4><p>'+m.teaser+'</p></div>'+people(ids)+
      '<div class="place-actions"><button class="btn primary" '+action('map-comic')+'>'+icon('book')+'剧情漫画</button>'+
      '<button class="btn ghost" '+action('map-time')+'>'+icon('timeline')+'定位时间线</button></div>';
    if(tabs) {
      const selected=$('.place-stories [aria-pressed="true"]');
      selected.parentNode.scrollLeft=selected.offsetLeft-selected.parentNode.offsetLeft-10;
    }
  }
  function choose(id,code,refocus=true) {
    const next=byId.get(id);
    if(!next) return;
    if(!stories(next).length || (code && !stories(next).some(s=>s.key===code))) year.value='';
    place=next;
    key=code && has(id,code) ? code : stories(place)[0].key;
    if(refocus) center(place);
    refreshMap();
    update();
  }
  function remember() {
    const method=fragments()[0]==='map'?'replaceState':'pushState';
    history[method](null,'',route(place.id,key));
  }
  function showMap(id,code) {
    dismiss();
    choose(id,code);
    remember();
    $('#map').scrollIntoView({block:'start',behavior:reduce.matches?'instant':'smooth'});
  }
  function restore(id,code) {
    if(id!==place.id || (code && code!==key)) choose(id,code);
    requestAnimationFrame(()=>{
      if(fragments()[0]==='map') $('#map').scrollIntoView({block:'start',behavior:'instant'});
    });
  }
  async function share() {
    const value=location.href.split('#')[0]+route(place.id,key);
    try {
      await navigator.clipboard.writeText(value);
      announce('已复制'+place.name+'的地点链接');
    } catch {
      const input=document.createElement('input');
      input.className='copy-url'; input.readOnly=true; input.value=value;
      input.setAttribute('aria-label','地点链接，可手动复制');
      $('#dossier .copy-url')?.remove();
      $('.atlas-title').after(input); input.select();
      announce('请复制已选中的链接');
    }
  }
  function handle(type,value) {
    switch(type) {
      case 'map-point': {
        if(value!==place.id) choose(value,undefined,false);
        remember();
        break;
      }
      case 'map-go': showMap(...value.split('/')); break;
      case 'map-story':
        choose(place.id,value,false); remember();
        $('.place-stories [aria-pressed="true"]').focus({preventScroll:true});
        break;
      case 'map-comic': {
        remember();
        open('event',key,false,stories(place).map(s=>s.key),place.id);
        break;
      }
      case 'map-share': share();break;
      case 'map-time':
        remember();
        history.pushState(null,'','#timeline');
        locate(key,place.id);
        break;
      case 'region': {
        if((value==='town')===!!place.point) break;
        const target=available().find(p=>!!p.point===(value==='town'));
        if(target) {choose(target.id);remember();}
        break;
      }
      case 'zoom-in':zoom(.5);break;
      case 'zoom-out':zoom(-.5);break;
      case 'recenter':zoom(0);break;
      default:return false;
    }
    return true;
  }
  function init() {
    year.innerHTML=option('','全部年份')+seasons.map(s=>option(s.id,s.year+' · '+s.name)).join('');
    labels.innerHTML=places.filter(p=>p.point).map(marker).join('');
    year.onchange=()=>{
      const active=available();
      const target=active.includes(place)?place:active.find(p=>!!p.point===!!place.point)||active[0];
      choose(target.id,stories(target).some(s=>s.key===key)?key:undefined);
      remember();
    };
    picker.onchange=()=>{choose(picker.value);remember();};
    dragControls();
    const [type,id,code]=fragments();
    if(type==='map' && has(id,code)) choose(id,code);
    else choose(place.id,key);
  }
  return {init,has,update,localMoment,links,matches,handle,restore};
};
