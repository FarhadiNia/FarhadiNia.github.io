(() => {
  const chip = document.querySelector('.spiral-motif');
  if (!chip || !chip.animate) return;

  // Match travel times to the drawn lengths. SVG dash offsets use pathLength=1000.
  const find = selector => chip.querySelector(selector);
  const spiralLength = find('#winding').getTotalLength();
  const ringLength = find('#auxiliary').getTotalLength();
  const outputLength = find('.out').getTotalLength();
  const inputLength = find('.pump').getTotalLength() - outputLength;
  const speed = .37;
  const period = spiralLength / speed;
  const entry = inputLength / speed;
  const exit = outputLength / speed;
  // The coupling gap sits a quarter turn along the outer arc of radius 40.
  const toRing = (Math.PI * 40 / 2) / speed;

  function stop() {
    chip.getAnimations({ subtree: true }).forEach(animation => animation.cancel());
  }

  function launch() {
    stop();
    const total = entry + 2 * period + exit + 160;
    find('.pump').animate([
      { strokeDashoffset: 1000, opacity: .88 },
      { strokeDashoffset: 0, opacity: .88, offset: (entry + exit) / total },
      { strokeDashoffset: 0, opacity: .88, offset: .94 },
      { strokeDashoffset: 0, opacity: 0 }
    ], total);
    chip.querySelectorAll('.orbit').forEach((trace, index) => {
      const start = index ? 4 : 9;
      const opacity = index ? 1 : .22;
      trace.animate([
        { strokeDashoffset: start, opacity },
        { strokeDashoffset: start - 1000, opacity }
      ], { delay: entry, duration: period, iterations: 2 });
    });
    for (let lap = 0; lap < 2; lap++) {
      const start = entry + lap * period;
      find('.side').animate([
        { strokeDashoffset: 30, opacity: .88 },
        { strokeDashoffset: -970, opacity: .54 },
        { strokeDashoffset: -1970, opacity: 0 }
      ], { delay: start + toRing, duration: 2 * ringLength / speed });
      find('.out').animate([
        { strokeDashoffset: 45, opacity: 1 },
        { strokeDashoffset: -1000, opacity: 1 }
      ], { delay: start + period, duration: exit });
    }
  }

  chip.addEventListener('click', launch);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) stop();
  }).observe(chip);
})();
