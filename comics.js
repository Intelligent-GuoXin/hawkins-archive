'use strict';
// Keep the original panel number as a stable reference for the timeline and old links.
window.Comics = (() => {
  const books = new Map(), originals=new Map(window.MOMENTS.map(m=>[m.key,m]));
  const actor = id => window.ARCHIVE.characters.find(c=>c.id===id);
  const pad = n => String(n).padStart(2,'0');
  for (const ep of window.ARCHIVE.episodes) {
    const added = window.INTERLUDES[ep.key], panels=[];
    for(let i=0;i<=ep.script.length;i++) {
      if(i) {
        const [title,body,id,speech]=ep.script[i-1];
        panels.push({title,body,id,speech,original:i});
      }
      for (const [after,title,body,id,speech,art] of added) {
        if(after===i) panels.push({title,body,id,speech,art});
      }
    }
    books.set(ep.key, panels);
  }
  const list=key=>books.get(key);
  function number(m) {
    const index=list(m.key).findIndex(p=>m.chapter ? p.title===m.chapter : p.original===m.scene);
    if(index<0) throw Error('Missing comic scene '+m.key+' '+(m.chapter||m.scene));
    return index+1;
  }
  function picture(key,n,locked=false,preview=false,lazy=false) {
    const frame=list(key)[n-1];
    const {art,original:i,title,speech,id}=frame;
    const loading=lazy?'loading="lazy" ':'';
    const badge=locked?'':'<span class="plate-no">'+pad(n)+'</span>';
    if(i) {
      const top=originals.get(key).offsets[i-1];
      const src='media/books/'+key+'.webp'+(key==='S03E03'?'?v=map-1':'');
      return '<div class="event-strip '+(locked?'teaser-strip':'')+'" style="--y:'+top+';--slice:'+(locked && i%2===0?'.602':'.926')+'">'+
        '<img class="'+(preview?'map-source':'comic-source')+'" width="1100" height="4810" src="'+src+'" alt="'+(locked?'漫画预览':title)+'">'+
        (locked?'':'<span class="cover-number '+(i%2===0?'mint':'')+'">'+pad(n)+'</span>')+'</div>';
    }
    const person=actor(id);
    const wide=art[0]==='H'||art[0]==='L';
    const portrait='<img class="ink-person" '+loading+'src="media/cast/'+id+'.webp" alt="'+person.name+'">';
    const dialogue=speech&&!locked ? '<div class="balloon"><strong>'+person.name+'</strong>'+speech+'</div>' : '';
    return '<div class="illustrated '+(wide?'scenery':'insert')+(locked?' covered':'')+(n%2?' reverse':'')+'">'+
      '<img class="ink-art" '+loading+'src="media/frames/'+art+'.webp" alt="'+(locked?'漫画预览':title)+'">'+
      (wide?'':portrait)+badge+(dialogue?'<div class="exchange">'+(wide?portrait:'')+dialogue+'</div>':'')+'</div>';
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
      panels.map((p,i)=>'<article class="leaf" data-n="'+(i+1)+'">'+picture(ep.key,i+1,false,false,i>2)+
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
  return {list,number,picture,selector,frameView,scrollBook,bind};
})();
