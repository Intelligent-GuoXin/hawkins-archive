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

  function badge(ctx, panel, number) {
    const cool = (panel.original || number) % 2 === 0;
    ctx.fillStyle = cool ? mint : amber;
    if (panel.original) {
      // In the 926 × 426 printed strip, the old number ends before the divider at x = 65.
      ctx.fillRect(0, 0, 61, 49);
    } else {
      const font = '800 28px ' + sans;
      ctx.font = font;
      const end = 110 + ctx.measureText(panel.title).width;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(end, 0);
      ctx.lineTo(end - 15, 50);
      ctx.lineTo(0, 50);
      ctx.fill();
      ctx.fillStyle = cool ? '#55857f' : '#a45837';
      ctx.fillRect(64, 10, 2, 30);
      label(ctx, panel.title, 82, 26, font, '#191819');
    }
    label(ctx, pad(number), 32, 26, 'bold 27px Georgia,serif', cool ? '#124151' : '#ae362a', 'center', 51);
  }

  function insert(ctx, scene, number) {
    const {panel, art, portrait, h, name, dialogue} = scene;
    const left = number % 2 === 0;
    const faceX = left ? 0 : strip - h;
    const artX = left ? h + 8 : 0;
    ctx.drawImage(art, artX, 0, strip - h - 8, h);
    ctx.drawImage(portrait, faceX, 0, h, h);
    const center = faceX + h / 2;
    if (!panel.speech) {
      ctx.fillStyle = '#06131bee';
      ctx.fillRect(faceX, h - 45, h, 45);
      label(ctx, name, center, h - 22, '700 24px ' + sans, paper, 'center');
      return;
    }
    const box = 456, x = left ? 17 : strip - box - 17;
    const y = h - 16 - 34 * dialogue.length;
    ctx.fillStyle = paper;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x + 18, y);
    ctx.lineTo(center - 22, y);
    ctx.lineTo(center + 8, y - 23);
    ctx.lineTo(center + 3, y);
    ctx.arcTo(x + box, y, x + box, h + 33, 18);
    ctx.arcTo(x + box, h + 33, x, h + 33, 18);
    ctx.arcTo(x, h + 33, x, y, 18);
    ctx.arcTo(x, y, x + box, y, 18);
    ctx.closePath();
    ctx.stroke();
    ctx.fill();
    label(ctx, name, x + box / 2, y + 21, '700 21px ' + sans, '#a33826', 'center');
    dialogue.forEach((text, i) => label(ctx, text, x + box / 2, y + 54 + i * 34,
      'bold 27px ' + sans, '#12232c', 'center', box - 28));
  }

  function draw(ctx, scene, number, book, offsets) {
    const {panel, h, caption, body, height} = scene;
    ctx.fillStyle = ink;
    ctx.fillRect(-5, -5, strip + 10, height + 10);
    ctx.strokeStyle = '#957f5c';
    ctx.lineWidth = 2;
    ctx.strokeRect(-6, -6, strip + 12, height + 12);
    ctx.fillStyle = '#112b34';
    ctx.fillRect(0, h + 4, strip, height - h - 4);
    if (panel.original) {
      const w = book.naturalWidth, top = offsets[panel.original - 1];
      ctx.drawImage(book, Math.round(w * .037), Math.round(w * top), w * .926, w * .426, 0, 0, strip, h);
    } else {
      insert(ctx, scene, number);
    }
    badge(ctx, panel, number);
    body.forEach((text, i) => label(ctx, text, 26, caption + 24 + i * leading, bodyFont, '#f3ecda'));
    ctx.translate(0, height + 32);
  }

  async function saveEpisode(key) {
    const ep = window.ARCHIVE.episodes.find(e => e.key === key);
    const panels = window.Comics.list(key);
    const offsets = window.MOMENTS.find(m => m.key === key)?.offsets;
    if (!ep || !panels?.length || !offsets) throw new Error('找不到本集漫画');
    const cache = new Map();
    const get = src => {
      if (!cache.has(src)) cache.set(src, load('media/' + src));
      return cache.get(src);
    };
    const [book, scenes] = await Promise.all([
      get('books/' + key + '.webp' + (key === 'S03E03' ? '?v=map-1' : '')),
      Promise.all(panels.map(async panel => {
        if (panel.original) return {panel, h: 426};
        const name = window.ARCHIVE.characters.find(c => c.id === panel.id).name;
        const [art, portrait] = await Promise.all([get('frames/' + panel.art + '.webp'), get('cast/' + panel.id + '.webp')]);
        // Give both illustrations the same height while preserving the full scene and the face.
        const h = Math.round((strip - 8) / (1 + art.naturalWidth / art.naturalHeight));
        return {panel, name, art, portrait, h};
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
      scene.caption = h + (panel.speech && !panel.original ? 51 : 24);
      scene.height = scene.caption + scene.body.length * leading + 21;
      ctx.font = 'bold 27px ' + sans;
      scene.dialogue = lines(ctx, panel.speech || '', 423);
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
      scenes.forEach((scene, i) => draw(ctx, scene, i + 1, book, offsets));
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
