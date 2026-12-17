(() => {
  const button = document.querySelector('.harmonic-motif');
  const canvas = button && button.querySelector('canvas');
  const context = canvas && canvas.getContext('2d');
  if (!context) return;

  const duration = 2950;
  let frame = null;
  let elapsed = 0;
  let palette;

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
    context.globalAlpha = opacity;
    context.lineWidth = width;
    context.strokeStyle = color;
    context.beginPath();
    context.moveTo(start, getY(start));
    for (let x = start + 1; x < end; x++) context.lineTo(x, getY(x));
    context.lineTo(end, getY(end));
    context.stroke();
    context.globalAlpha = 1;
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

  function laser({ red, structure, glass }, power) {
    context.fillStyle = glass;
    context.strokeStyle = structure;
    context.lineWidth = 1;
    for (const [x, y, w, h] of [[-36, 34, 30, 18], [-6, 36, 8, 14], [2, 39, 5, 8]]) {
      context.fillRect(x, y, w, h);
      context.strokeRect(x, y, w, h);
    }
    for (let x = -15; x < -7; x += 3) line([[x, 37], [x, 49]], structure, .8, .65);
    context.beginPath();
    context.arc(-25, 43, 4.5, 0, Math.PI * 2);
    context.fillStyle = red;
    context.fill();
    polygon([[-26, 40.5], [-22.5, 43], [-26, 45.5]]);
    context.fillStyle = glass;
    context.fill();
    line([[7, 40], [7, 46]], red, 1.6);
    if (power > .01) {
      const glow = context.createRadialGradient(8, 43, 0, 8, 43, 12);
      glow.addColorStop(0, red);
      glow.addColorStop(1, 'transparent');
      context.globalAlpha = power;
      context.fillStyle = glow;
      context.fillRect(-4, 31, 24, 24);
      context.globalAlpha = 1;
    }
  }

  function harmonic(progress, palette) {
    const { blue, red, structure } = palette;
    const pulseCenter = progress ? -16 + 304 * progress : -65;
    laser(palette, Math.exp(-((pulseCenter - 8) ** 2) / 480));
    line([[8, 43], [266, 43]], structure, .7, .35);
    crystal(palette, pulseCenter);
    const phase = progress * 8 * Math.PI;
    const waveNumber = 2 * Math.PI / 34;
    const input = x => 43 + 8 * Math.sin((x - 122) * waveNumber - phase);
    const fundamental = x => 43 + 7 * Math.sin((x - 156) * waveNumber - phase);
    const harmonicWave = x => 43 + 5.7 * Math.sin((x - 156) * 2 * waveNumber - 2 * phase);
    curve(8, 122, input, red, 1.3, .46);
    curve(156, 258, fundamental, red, 1, .2);
    curve(156, 258, harmonicWave, blue, 1.3, .49);

    for (const [start, end, wave, color] of [
      [8, 122, input, red],
      [156, 258, harmonicWave, blue],
    ]) {
      const left = Math.max(start, pulseCenter - 24);
      const right = Math.min(end, pulseCenter + 24);
      if (right > left) {
        curve(left, right, wave, color, 5, .12);
        curve(left, right, wave, color, 2, .97);
      }
    }

    line([[263, 40], [266, 43], [263, 46]], structure, .8, .58);
    label('ω', 68, red);
    label('χ⁽²⁾', 137, structure, 12);
    label('2ω', 208, blue);
  }

  function draw() {
    context.clearRect(-42, 0, 314, 76);
    harmonic(elapsed / duration, palette);
  }

  // Measure only on size or theme changes, never during an animation frame.
  function refresh() {
    const box = canvas.getBoundingClientRect();
    if (!box.width || !box.height) return;
    const density = Math.min(window.devicePixelRatio || 1, 3);
    const width = Math.round(box.width * density);
    const height = Math.round(box.height * density);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    context.setTransform(width / 314, 0, 0, height / 76, 0, 0);
    context.translate(42, 0);
    context.lineCap = 'round';
    context.lineJoin = 'round';
    const style = getComputedStyle(button);
    palette = Object.fromEntries(
      ['blue', 'red', 'structure', 'glass'].map(name => [name, style.getPropertyValue('--motif-' + name).trim()])
    );
    draw();
  }

  function stop() {
    if (frame === null) return;
    cancelAnimationFrame(frame);
    frame = null;
    elapsed = 0;
    draw();
  }

  function fire() {
    stop();
    const start = performance.now();
    function tick(now) {
      elapsed = Math.max(0, now - start);
      if (elapsed >= duration) return stop();
      draw();
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
  }

  button.hidden = false;
  button.addEventListener('click', fire);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  new ResizeObserver(refresh).observe(canvas);
  new MutationObserver(refresh).observe(document.documentElement, { attributeFilter: ['data-theme'] });
  new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) stop();
  }, { rootMargin: '-56px 0px 0px' }).observe(canvas);
  refresh();
})();
