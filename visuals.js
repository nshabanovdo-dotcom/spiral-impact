/* Rendering only. These helpers never update fighter or arena state. */
const spiralArt = (() => {
  const palettes = {
    zal: {shadow: '#09110f', gold: '192,150,91', fog: '141,159,145'},
    dyuny: {shadow: '#26171a', gold: '229,172,119', fog: '179,143,138'},
    ostrova: {shadow: '#13232c', gold: '199,182,158', fog: '161,184,191'}
  };
  let arch;
  const portraits = new WeakMap();

  function portrait(img) {
    if (portraits.has(img)) return portraits.get(img);
    const sprite = document.createElement('canvas');
    sprite.width = img.width;
    sprite.height = img.height;
    const c = sprite.getContext('2d');
    c.filter = 'saturate(.72) sepia(.11) contrast(1.08)';
    c.drawImage(img, 0, 0);
    portraits.set(img, sprite);
    return sprite;
  }

  function stoneArch() {
    if (arch) return arch;
    arch = document.createElement('canvas');
    arch.width = 408;
    arch.height = 560;
    const c = arch.getContext('2d');
    const archPath = new Path2D();
    archPath.moveTo(62, 498);
    archPath.lineTo(62, 235);
    archPath.bezierCurveTo(62, 146, 131, 74, 204, 22);
    archPath.bezierCurveTo(277, 74, 346, 146, 346, 235);
    archPath.lineTo(346, 498);
    archPath.closePath();

    c.fillStyle = '#070e0d';
    c.fill(archPath);
    for (const [width, color] of [[48,'#101513'],[32,'#373d34'],[24,'#222a25'],[10,'#5c6050'],[5,'#252c25']]) {
      c.lineWidth = width;
      c.strokeStyle = color;
      c.stroke(archPath);
    }
    c.save();
    c.clip(archPath);
    const light = c.createLinearGradient(80, 0, 324, 490);
    light.addColorStop(0, '#26352f');
    light.addColorStop(.4, '#111e1a');
    light.addColorStop(1, '#080e0c');
    c.fillStyle = light;
    c.fillRect(70, 28, 268, 451);
    c.fillStyle = '#3e483b';
    for (const x of [103, 150, 201, 252, 299]) {
      c.fillRect(x, 90, 5, 395);
      c.fillStyle = '#536051';
      c.fillRect(x, 90, 1, 395);
      c.fillStyle = '#3e483b';
    }
    c.fillRect(62, 217, 285, 5);
    c.fillRect(62, 325, 285, 5);
    c.restore();
    c.fillStyle = '#141b16';
    c.fillRect(30, 488, 348, 30);
    c.fillStyle = '#4a4d40';
    c.fillRect(29, 488, 350, 3);
    if (TEX.stone4) {
      c.globalCompositeOperation = 'source-atop';
      c.globalAlpha = .2;
      c.drawImage(TEX.stone4, 0, 0, arch.width, arch.height);
    }
    return arch;
  }

  function hall(c, x0, y0, x1, y1, width, height) {
    if (x1 <= x0 || y1 <= y0) return;
    c.save();
    c.beginPath();
    c.rect(27, 27, width - 54, height - 54);
    c.clip();
    const sprite = stoneArch();
    const floor = Math.min(570, height * .19);
    for (const row of [48, height - floor - 20]) {
      if (row + sprite.height < y0 || row > y1) continue;
      c.globalAlpha = row === 48 ? .82 : .49;
      for (let x = Math.max(0, Math.floor((x0 - 350) / 780) * 780); x < x1; x += 780) {
        c.drawImage(sprite, x + 124, row);
      }
    }
    c.globalAlpha = 1;
    c.restore();
  }

  function atmosphere(c, arena, x, y, width, height) {
    const p = palettes[arena] || palettes.zal;
    c.save();
    const grade = c.createLinearGradient(0, y, 0, y + height);
    grade.addColorStop(0, p.shadow + '58');
    grade.addColorStop(.53, 'transparent');
    grade.addColorStop(1, p.shadow + '78');
    c.fillStyle = grade;
    c.fillRect(x, y, width, height);
    const haze = c.createRadialGradient(x + width * .55, y + height * .33, 0,
      x + width * .55, y + height * .33, Math.max(width, height) * .64);
    haze.addColorStop(0, 'rgba(' + p.fog + ',.11)');
    haze.addColorStop(.61, 'rgba(' + p.gold + ',.045)');
    haze.addColorStop(1, 'transparent');
    c.fillStyle = haze;
    c.fillRect(x, y, width, height);
    c.restore();
  }

  function gauntlet(c, body, next, opacity) {
    const angle = Math.atan2(next.y - body.y, next.x - body.x);
    c.save();
    c.globalAlpha = opacity;
    c.translate(body.x, body.y);
    c.rotate(angle);
    const scale = body.r / 26;
    c.scale(scale, scale);
    const steel = c.createLinearGradient(0, -11, 0, 12);
    steel.addColorStop(0, '#282c27');
    steel.addColorStop(.24, '#b0aaa0');
    steel.addColorStop(.48, '#6b7168');
    steel.addColorStop(.79, '#343b33');
    steel.addColorStop(1, '#151c16');
    c.fillStyle = '#32291e';
    c.beginPath();
    c.ellipse(22, 2, 17, 7, 0, 0, Math.PI * 2);
    c.fill();
    c.beginPath();
    c.moveTo(25, -8); c.lineTo(35, -6); c.lineTo(42, -9);
    c.lineTo(45, -4); c.lineTo(44, 7); c.lineTo(35, 10); c.lineTo(25, 7);
    c.closePath();
    c.fillStyle = steel; c.fill();
    c.strokeStyle = '#101710'; c.lineWidth = 1.6; c.stroke();
    c.strokeStyle = '#2b3028'; c.lineWidth = 1;
    for (const x of [35, 38, 41]) {
      c.beginPath(); c.moveTo(x, -5); c.lineTo(x + 1, 7); c.stroke();
    }
    c.fillStyle = '#b6a276';
    c.fillRect(29, -1, 2, 2);
    c.restore();
  }

  return {portrait, hall, atmosphere, gauntlet};
})();
