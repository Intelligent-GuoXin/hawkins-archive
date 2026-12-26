'use strict';
// Keep the original panel number as a stable reference for the timeline and old links.
window.Comics = (() => {
  const books = new Map();
  // One position per panel. A voice outside the shot gets an untailored caption.
  const bubbleSide={
    S01E01:'--cc---c-cc--c--ccc',
    S01E02:'-r-r--rr-r--l-c--lr',
    S01E03:'--rll---r--rl-c--r-',
    S01E04:'--rlrl------cr--rl',
    S01E05:'l--l-r---rl-c-l--rl',
    S01E06:'--l-l-r----lr----rl',
    S01E07:'l--l-l----l-lll-c-c',
    S01E08:'r---rl-r-l--cc--l-r',
    S02E01:'-rc----c--rr----lcr',
    S02E02:'---ll---l-rlr-r---c',
    S02E03:'--ll-l---l-lr----r',
    S02E04:'---ll----rl-r--l-l',
    S02E05:'--lc-rrr---l--l---c',
    S02E06:'-l-ll---l--lcl-l--l',
    S02E07:'---rrr--r----ll-lrl',
    S02E08:'---l--lr----ll-r-lr',
    S02E09:'--l-cll--l-ll----ll',
    S03E01:'-r-rl-l--rl-c--r',
    S03E02:'-l-rrl--lr-r--rc',
    S03E03:'r-l--ll-l--ll----c',
    S03E04:'-l-ll---l-rl---rr',
    S03E05:'l---rl---rl-l---lr',
    S03E06:'---ll-c--l-l-l---l',
    S03E07:'--lc-r----rl---cl',
    S03E08:'--l-c-r---r-lc---lr',
    S04E01:'l--l-r-l--lrl----r',
    S04E02:'---rl--lc-r---r-l',
    S04E03:'---ll--r--rl-r--l',
    S04E04:'--r--lll---l-l--ll-',
    S04E05:'l--ll---l-lr--l--r',
    S04E06:'----r-l-l--l-l--r-c',
    S04E07:'---llr----l-rl---ll-',
    S04E08:'l----l---l--ll---lr',
    S04E09:'-r---lc----lc-l---c',
    S05E01:'--lrl--r-l--rl-----l',
    S05E02:'--ll---lrl-l--l---rl',
    S05E03:'---rl-l-r--rl--r---c',
    S05E04:'r---ll-l---r-l-l---l',
    S05E05:'-l---l-l-r---rl---ll',
    S05E06:'--lc-l--r---rl-l--rc',
    S05E07:'----ll-----r-rl--l-l',
    S05E08:'l-l---lr---ll---l-l-',
  };
  const actor = id => window.ARCHIVE.characters.find(c=>c.id===id);
  const pad = n => String(n).padStart(2,'0');
  for (const ep of window.ARCHIVE.episodes) {
    const added = window.INTERLUDES[ep.key], panels=[];
    for(let i=0;i<=ep.script.length;i++) {
      if(i) {
        const [title,body,id,speech]=ep.script[i-1];
        panels.push({title,body,id,speech,original:i});
      }
      for (const [after,title,body,id,speech] of added) {
        if(after===i) panels.push({title,body,id,speech});
      }
    }
    panels.forEach((panel,i)=>{panel.side=bubbleSide[ep.key][i]});
    books.set(ep.key, panels);
  }
  const list=key=>books.get(key);
  function number(m) {
    const index=list(m.key).findIndex(p=>m.chapter ? p.title===m.chapter : p.original===m.scene);
    if(index<0) throw Error('Missing comic scene '+m.key+' '+(m.chapter||m.scene));
    return index+1;
  }
  // A shared revision keeps the map, timeline, reader and JPG export in sync.
  const revisions = {S01E01:'', S01E02:'?v=fort-1'};
  const imagePath=(key,n)=>'media/ink/'+key+'/'+pad(n)+'.webp'+(revisions[key]??'?v=scene-2');
  const artDescriptions = {
    S01E02: [
      '毯子搭的小窝前，小十一把手腕伸向迈克，指着上面的 011。',
      '卢卡斯抱着胳膊，迈克竖起一根手指，示意他听听自己的主意。',
      '迈克递来一块华夫饼，外套口袋里还露出另一块。',
      '乔伊斯紧抓烧焦的听筒，霍珀低头查看损坏的地方。',
      '老板把钱递给乔伊斯。柜台上放着威尔的照片和一部新电话。',
      '小十一从衣柜里拨开衬衫，门外的迈克正挡着妈妈的视线。',
      '门猛地关上，卢卡斯的手停在铜把手前，迈克回头望向小十一。',
      '小十一抬手拦住卢卡斯，两人之间的桌上摆着电话。',
      '餐馆里的老顾客指向后厨，霍珀摊开笔记本。',
      '霍珀在排水管边蹲下，拈起挂在金属网上的一片布。',
      '小十一捏住巫师棋子，掀起棋盘，露出漆黑的背面。',
      '乔纳森伸手按下录音机的播放键，威尔笑着扶住耳机。',
      '怪物棋子落在巫师身边，三个男孩俯身紧盯着棋盘。',
      '南茜把手搭在芭珀肩上，芭珀握着方向盘，神情迟疑。',
      '芭珀的手指被拉环划伤，南茜递来纸巾，身后泳池里水花四溅。',
      '乔纳森藏身树丛，举起相机，对准远处的灯光。',
      '录音机旁的墙面凸出巨大的手印和人形，乔伊斯惊得抬起手。',
      '乔伊斯一手握住方向盘，一手放在车钥匙上，回望亮着灯的家。',
      '芭珀独坐在跳水板上，池水泛起波纹，身后浮现一道黑影。'
    ]
  };
  function picture(key,n,locked=false,lazy=false) {
    const {title,speech,id,side}=list(key)[n-1];
    const dialogue=speech&&!locked ? '<div class="line-of-dialogue side-'+side+'"><strong>'+actor(id).name+'</strong>'+speech+'</div>' : '';
    const badge=locked?'':'<span class="plate-no">'+pad(n)+'</span>';
    return '<div class="illustrated scene-art'+(locked?' covered':'')+(n%2?' reverse':'')+'">'+
      '<img class="ink-art" width="896" height="424" '+(lazy?'loading="lazy" ':'')+
      'src="'+imagePath(key,n)+'" alt="'+(locked?'漫画预览':(artDescriptions[key]?.[n-1]||title))+'">'+badge+'</div>'+dialogue;
  }
  function selector(key,n,focus=0) {
    const panels=list(key);
    return '<label class="page-picker"><span>'+pad(n)+' / '+panels.length+'</span><select aria-label="选择漫画幕次">'+panels.map((p,i)=>
      '<option value="'+(i+1)+'" '+(i+1===n?'selected':'')+'>'+pad(i+1)+'　'+p.title+(focus===i+1?' ✦':'')+'</option>').join('')+'</select><i aria-hidden="true">⌄</i></label>';
  }
  function frameView(m,n,locked,action,icon) {
    const panels=list(m.key), focus=number(m);
    if(locked) return picture(m.key,focus,true)+'<p>'+m.teaser+'</p>';
    const frame=panels[n-1];
    const arrow=(delta,label,glyph)=>'<button '+action('frame',n+delta)+' '+(!panels[n+delta-1]?'disabled':'')+' aria-label="'+label+'">'+icon(glyph)+'</button>';
    return picture(m.key,n)+'<div class="frame-controls expanded-controls">'+
      arrow(-1,'上一幕','left')+selector(m.key,n,focus)+arrow(1,'下一幕','right')+
      '<button class="return-scene" '+action('frame',focus)+' '+(n===focus?'disabled':'')+'>回到事件</button></div>'+
      '<h4>'+frame.title+'<small>'+(n===focus?'当前事件':'第 '+n+' 幕')+'</small></h4><p>'+frame.body+'</p>';
  }
  function scrollBook(ep,icon) {
    const panels=list(ep.key);
    return '<div class="long-comic" data-key="'+ep.key+'">'+
      '<div class="book-toolbar"><b>'+ep.key+' · 全 '+panels.length+' 幕</b>'+selector(ep.key,1)+
      '<button class="export-book" data-action="export-book">'+icon('download')+'保存长图</button></div>'+
      '<div class="book-title"><small>HAWKINS &nbsp; / &nbsp; '+ep.key+'</small><h3>'+ep.headline+'</h3><p>'+ep.title+'</p></div>'+
      panels.map((p,i)=>'<article class="leaf" data-n="'+(i+1)+'">'+picture(ep.key,i+1,false,i>2)+
        '<div class="lettering"><h4><span>'+pad(i+1)+'</span>'+p.title+'</h4><p>'+p.body+'</p></div></article>').join('')+
      '<p class="book-end">'+ep.key+'　·　'+(ep.ord===42?'全剧终':'本集完')+'</p></div>';
  }
  function bind(pane) {
    const book=pane.querySelector('.long-comic');
    pane.onscroll=null;
    if(!book)return;
    const chapters=[...book.querySelectorAll('article')];
    const input=book.querySelector('select'), counter=book.querySelector('.page-picker span');
    const bar=book.querySelector('.book-toolbar');
    const update=n=>{
      input.value=String(n);
      counter.textContent=pad(n)+' / '+chapters.length;
    };
    input.onchange=()=>{
      const n=Number(input.value);
      const off=chapters[n-1].getBoundingClientRect().top-pane.getBoundingClientRect().top-bar.offsetHeight;
      pane.scrollTop+=off;
      update(n);
    };
    pane.onscroll=()=>{
      const line=pane.getBoundingClientRect().top+bar.offsetHeight+40;
      const next=chapters.findIndex(p=>p.getBoundingClientRect().top>line);
      update(pane.scrollTop+pane.clientHeight>=pane.scrollHeight-3 || next<0 ? chapters.length : Math.max(next,1));
    };
  }
  return {list,number,picture,imagePath,selector,frameView,scrollBook,bind};
})();
