(() => {
  const button = document.querySelector('.spiral-motif');
  if (!button || !button.animate) return;
  const period = 1800;
  const coupling = 380;
  const laps = 2;

  function stop() {
    button.getAnimations({ subtree: true }).forEach(animation => animation.cancel());
  }

  function launch() {
    stop();
    const duration = coupling + laps * period + 480;
    button.querySelector('.pump').animate([
      { strokeDashoffset: 1000, opacity: .8 },
      { strokeDashoffset: 0, opacity: .8, offset: 2 * coupling / duration },
      { strokeDashoffset: 0, opacity: .8, offset: .93 },
      { strokeDashoffset: 0, opacity: 0 }
    ], duration);
    button.querySelectorAll('.orbit').forEach((trace, index) => {
      const opacity = index ? 1 : .24;
      const start = index ? 3 : 8;
      trace.animate([
        { strokeDashoffset: start, opacity },
        { strokeDashoffset: start - 1000, opacity }
      ], { delay: coupling, duration: period, iterations: laps });
    });
    for (let lap = 1; lap <= laps; lap++) {
      button.querySelector('.out').animate([
        { strokeDashoffset: 35, opacity: 1 },
        { strokeDashoffset: -1000, opacity: 1 }
      ], { delay: coupling + lap * period, duration: coupling });
    }
  }

  button.addEventListener('click', launch);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) stop();
  }).observe(button);
})();
