(() => {
  const button = document.querySelector('.harmonic-motif');
  const canvas = button?.querySelector('canvas');
  const context = canvas?.getContext('2d');
  if (!context) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const duration = 3500;
  let frame = 0;
  let time = 0;

  function line(points, color, width = 1, opacity = 1) {
    context.globalAlpha = opacity;
    context.lineWidth = width;
    context.strokeStyle = color;
    context.beginPath();
    points.forEach(([x, y], index) => {
      if (index === 0) context.moveTo(x, y);
      else context.lineTo(x, y);
    });
    context.stroke();
    context.globalAlpha = 1;
  }

  function curve(start, end, getY, color, width, opacity) {
    const points = [];
    for (let x = start; x < end; x++) points.push([x, getY(x)]);
    points.push([end, getY(end)]);
    line(points, color, width, opacity);
  }

  function label(text, x, color, size = 15) {
    context.fillStyle = color;
    context.font = 'italic ' + size + 'px Georgia, serif';
    context.textAlign = 'center';
    context.fillText(text, x, 20);
  }

  function polygon(points) {
    context.beginPath();
    context.moveTo(...points[0]);
    points.slice(1).forEach(point => context.lineTo(...point));
    context.closePath();
  }

  function crystal(palette, pulseCenter) {
    const { blue, structure, glass } = palette;
    const face = [[120, 29], [145, 29], [151, 59], [126, 59]];
    const outline = [[120, 29], [127, 25], [152, 25], [158, 55], [151, 59], [126, 59]];
    polygon(outline);
    context.fillStyle = glass;
    context.fill();
    context.fillStyle = blue;
    context.globalAlpha = .12;
    context.fill();
    context.globalAlpha = 1;
    context.strokeStyle = structure;
    context.lineWidth = .85;
    context.stroke();
    polygon(face);
    context.fillStyle = glass;
    context.fill();
    context.stroke();

    const conversion = Math.exp(-((pulseCenter - 139) ** 2) / 235);
    if (conversion > .015) {
      context.save();
      context.clip();
      const glow = context.createRadialGradient(139, 43, 0, 139, 43, 19);
      glow.addColorStop(0, blue);
      glow.addColorStop(1, 'transparent');
      context.globalAlpha = .55 * conversion;
      context.fillStyle = glow;
      context.fillRect(119, 26, 34, 34);
      context.restore();
    }

    line([[145, 29], [152, 25]], structure, .8, .8);
    line([[123, 43], [148, 43]], blue, 1, .24 + .38 * conversion);
  }

  function harmonic(progress, palette) {
    const { blue, red, structure } = palette;
    const pulseCenter = progress > 0 ? 8 + 273 * progress : -50;
    line([[12, 43], [266, 43]], structure, .7, .35);
    crystal(palette, pulseCenter);
    const phase = progress * 8 * Math.PI;
    const waveNumber = 2 * Math.PI / 34;
    const input = x => 43 + 8 * Math.sin((x - 122) * waveNumber - phase);
    const fundamental = x => 43 + 7 * Math.sin((x - 156) * waveNumber - phase);
    const harmonicWave = x => 43 + 5.7 * Math.sin((x - 156) * 2 * waveNumber - 2 * phase);
    curve(12, 122, input, red, 1.5, .76);
    curve(156, 258, fundamental, red, 1, .34);
    curve(156, 258, harmonicWave, blue, 1.5, .76);

    for (const [start, end, wave, color] of [
      [12, 122, input, red],
      [156, 258, harmonicWave, blue],
    ]) {
      const left = Math.max(start, pulseCenter - 15);
      const right = Math.min(end, pulseCenter + 15);
      if (right > left) curve(left, right, wave, color, 2.1, .85);
    }

    line([[263, 40], [266, 43], [263, 46]], structure, .8, .58);
    label('ω', 68, red);
    label('χ⁽²⁾', 137, structure, 12);
    label('2ω', 208, blue);
  }

  function draw() {
    const box = canvas.getBoundingClientRect();
    if (!box.width || !box.height) return;
    const density = Math.min(window.devicePixelRatio || 1, 3);
    const width = Math.round(box.width * density);
    const height = Math.round(box.height * density);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    context.setTransform(width / 272, 0, 0, height / 76, 0, 0);
    context.clearRect(0, 0, 272, 76);
    context.lineCap = 'round';
    context.lineJoin = 'round';
    const style = getComputedStyle(button);
    const palette = Object.fromEntries(
      ['blue', 'red', 'structure', 'glass'].map(name => [name, style.getPropertyValue('--motif-' + name).trim()])
    );
    harmonic(time, palette);
  }

  function replay() {
    cancelAnimationFrame(frame);
    time = 0;
    const start = performance.now();
    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      time = progress === 1 ? 0 : progress;
      draw();
      if (progress < 1) frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
  }

  // Automatic motion respects the visitor's preference. Replay is user-controlled.
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) {
      cancelAnimationFrame(frame);
      time = 0;
      draw();
    }
  });
  button.hidden = false;
  button.addEventListener('click', replay);
  new ResizeObserver(draw).observe(canvas);
  new MutationObserver(draw).observe(document.documentElement, { attributeFilter: ['data-theme'] });
  draw();
  if (!reducedMotion.matches) replay();
})();
