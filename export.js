'use strict';

// Keep the downloaded edition in the same order as the reader, including inserted scenes.
window.saveEpisode = (() => {
  const width = 1000, edge = 37, strip = width - 2 * edge, maxHeight = 15500;
  const heading = 238, ending = 146, leading = 48;
  const ink = '#040e14', paper = '#fff0d3', mint = '#a9e4d8', amber = '#ffd297';
  const sans = '"PingFang SC","Microsoft YaHei",sans-serif';
  const serif = 'Archive,"Songti SC","STZhongsong",serif';
  const bodyFont = '31px ' + sans;
  const pad = n => String(n).padStart(2, '0');

  function load(src) {
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('无法载入漫画插画 ' + src));
      image.src = src;
    });
  }

  function lines(ctx, text, limit) {
    const result = [];
    let line = '';
    for (const char of text) {
      if (line && ctx.measureText(line + char).width > limit) {
        // Reserve space for closing punctuation and keep opening marks with the next word.
        if (/[“‘（《「]$/.test(line) || /^[，。！？；：、…）》”’」]/.test(char)) {
          result.push(line.slice(0, -1));
          line = line.slice(-1);
        } else {
          result.push(line);
          line = '';
        }
      }
      line += char;
    }
    if (line) result.push(line);
    return result;
  }

  function label(ctx, text, x, y, font, color, align = 'left', limit = strip) {
    ctx.font = font;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.fillText(text, x, y, limit);
  }

  function banner(ctx, ep, count) {
    ctx.fillStyle = '#e44b42';
    ctx.fillRect(0, 0, width, 8);
    ctx.fillRect(edge, 85, strip, 2);
    label(ctx, '怪奇物语    /    霍金斯档案馆', edge, 50, '800 29px ' + serif, '#ff7363');
    label(ctx, ep.key + '    /    全 ' + count + ' 幕', width - edge, 50, 'bold 26px ' + sans, amber, 'right');
    label(ctx, ep.headline, width / 2, 141, '900 60px ' + serif, paper, 'center');
    label(ctx, ep.title.toUpperCase(), width / 2, 200, '700 27px Barlow,Arial,sans-serif', mint, 'center');
  }

  function draw(ctx, scene, number) {
    const {panel, art, h, caption, body, dialogue, height} = scene;
    const accent=number%2 ? amber : mint;
    ctx.fillStyle=ink;
    ctx.fillRect(-6, -6, strip+12, height+12);
    ctx.drawImage(art,0,0,strip,h);
    ctx.fillStyle='#10232e';
    ctx.fillRect(0,h+4,strip,height-h-4);
    if(dialogue.length){
      const y=h-13,box=dialogue.length*39+20;
      ctx.fillStyle=paper;
      ctx.strokeStyle=ink;ctx.lineWidth=4;
      ctx.beginPath();ctx.moveTo(28,y);
      if(panel.side==='l'){
        ctx.lineTo(96,y);ctx.lineTo(89,y-26);ctx.lineTo(142,y);
      } else if(panel.side==='r'){
        ctx.lineTo(strip-142,y);ctx.lineTo(strip-89,y-26);ctx.lineTo(strip-96,y);
      }
      ctx.lineTo(strip-28,y);
      ctx.lineTo(strip-28,y+box);ctx.lineTo(28,y+box);ctx.closePath();
      ctx.fill();ctx.stroke();
      dialogue.forEach((s,i)=>label(ctx,s,51,y+30+i*39,'bold 28px '+sans,'#261b1c'));
    }
    label(ctx,pad(number)+'   /   '+panel.title,26,caption-32,'bold 34px '+sans,accent);
    body.forEach((s,i)=>label(ctx,s,26,caption+23+i*leading,bodyFont,'#f3ecda'));
    ctx.translate(0,height+32);
  }

  async function saveEpisode(key) {
    const ep=window.ARCHIVE.episodes.find(e=>e.key===key);
    const panels=window.Comics.list(key);
    if (!ep || !panels?.length) throw new Error('找不到本集漫画');
    const [scenes]=await Promise.all([
      Promise.all(panels.map(async (panel,i)=>{
        const art=await load(window.Comics.imagePath(key,i+1));
        const name=panel.speech ? window.ARCHIVE.characters.find(c=>c.id===panel.id).name : '';
        return {panel,name,art,h:Math.round(strip*art.naturalHeight/art.naturalWidth)};
      })),
      document.fonts?.ready
    ]);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d', {alpha: false});
    if (!ctx) throw new Error('浏览器无法创建画布');
    let total = heading + ending;
    for (const scene of scenes) {
      const {panel, h} = scene;
      ctx.font = bodyFont;
      scene.body = lines(ctx, panel.body, strip - 52);
      ctx.font='bold 28px '+sans;
      scene.dialogue=panel.speech ? lines(ctx,scene.name+'　'+panel.speech,strip-104) : [];
      scene.caption=h+78+(scene.dialogue.length?scene.dialogue.length*39+12:0);
      scene.height=scene.caption+scene.body.length*leading+21;
      total += scene.height + 32;
    }
    const scale = Math.min(1, maxHeight / total);
    canvas.width = Math.ceil(width * scale);
    canvas.height = Math.min(total, maxHeight);
    try {
      ctx.scale(scale, scale);
      ctx.textBaseline = 'middle';
      ctx.imageSmoothingQuality = 'high';
      ctx.fillStyle = '#07171f';
      ctx.fillRect(0, 0, canvas.width / scale, total);
      banner(ctx, ep, panels.length);
      ctx.translate(edge, heading);
      scenes.forEach((scene, i) => draw(ctx, scene, i + 1));
      label(ctx, ep.ord === 42 ? '全 剧 终' : '本 集 完', strip / 2, 36, '900 36px ' + serif, amber, 'center');
      label(ctx, '霍金斯档案馆    /    ' + key + '    /    同人剧情漫画', strip / 2, 91, '24px ' + sans, mint, 'center');
      const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', .94));
      if (!blob) throw new Error('无法生成长图');
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = '怪奇物语-' + key + '-' + ep.headline.replace(/[\\/:*?"<>|]/g, '') + '.jpg';
      document.body.appendChild(link);
      try {
        link.click();
      } finally {
        link.remove();
        setTimeout(() => URL.revokeObjectURL(link.href), 30000);
      }
    } finally {
      canvas.width = canvas.height = 0;
    }
  }

  return saveEpisode;
})();
