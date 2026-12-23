(() => {
  const track = document.querySelector('.iran-track');
  const audio = track.querySelector('audio');
  const play = track.querySelector('button');
  const songTitle = track.dataset.title;
  const seek = track.querySelector('input');
  const time = track.querySelector('.iran-time');
  const link = track.querySelector('a');
  const wave = track.querySelector('#ney-wave');
  const restingWave = wave.getAttribute('d');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let audioContext;
  let analyser;
  let samples;
  let filteredSamples;
  let frame = 0;
  let lastDraw = 0;
  let visible = true;
  const format = seconds => Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0');

  function prepareWave() {
    if (reducedMotion.matches) return;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    if (!audioContext) {
      try {
        audioContext = new AudioContext();
        analyser = audioContext.createAnalyser();
        analyser.fftSize = 2048;
        samples = new Float32Array(analyser.fftSize);
        filteredSamples = new Float32Array(analyser.fftSize);
        const source = audioContext.createMediaElementSource(audio);
        source.connect(analyser);
        analyser.connect(audioContext.destination);
      } catch (error) {
        analyser = null;
        return;
      }
    }
    audioContext.resume().catch(() => {});
  }

  function drawWave(timestamp) {
    frame = 0;
    if (audio.paused || !visible || reducedMotion.matches || !analyser) return;
    if (timestamp - lastDraw >= 40) {
      analyser.getFloatTimeDomainData(samples);
      // Smooth the displayed signal only, leaving the playback signal intact.
      const sampleRate = audioContext.sampleRate;
      const filterCoefficient = 1 - Math.exp(-2 * Math.PI * 750 / sampleRate);
      let firstPole = samples[0];
      let secondPole = firstPole;
      for (let i = 0; i < samples.length; i++) {
        firstPole += filterCoefficient * (samples[i] - firstPole);
        secondPole += filterCoefficient * (firstPole - secondPole);
        filteredSamples[i] = secondPole;
      }

      // Align a short oscilloscope-style window on an upward zero crossing.
      // The crossings and amplitude come directly from the recording.
      const windowSize = Math.min(Math.round(sampleRate * 0.032), samples.length - 2);
      const maxStart = samples.length - windowSize - 1;
      let start = 0;
      for (let i = 1; i <= maxStart; i++) {
        if (filteredSamples[i - 1] <= 0 && filteredSamples[i] > 0) {
          start = i;
          break;
        }
      }

      const points = 120;
      const step = 320 / points;
      let path = 'M0 24';
      let previousY = 24;
      for (let i = 1; i < points; i++) {
        const x = i / points;
        const position = start + x * windowSize;
        const index = Math.floor(position);
        const sample = filteredSamples[index]
          + (filteredSamples[index + 1] - filteredSamples[index]) * (position - index);
        const taper = Math.sin(Math.PI * x) ** 0.65;
        const y = 24 - Math.tanh(sample * 3.8) * 21 * taper;
        const midpointY = (previousY + y) / 2;
        path += ' Q' + ((i - 1) * step) + ' ' + previousY.toFixed(2)
          + ' ' + ((i - 0.5) * step) + ' ' + midpointY.toFixed(2);
        previousY = y;
      }
      wave.setAttribute('d', path + ' Q' + (320 - step) + ' ' + previousY.toFixed(2) + ' 320 24');
      lastDraw = timestamp;
    }
    frame = requestAnimationFrame(drawWave);
  }

  function stopWave() {
    cancelAnimationFrame(frame);
    frame = 0;
  }

  function syncWave() {
    stopWave();
    if (reducedMotion.matches) {
      wave.setAttribute('d', restingWave);
      return;
    }
    if (!audio.paused && visible && analyser) frame = requestAnimationFrame(drawWave);
    if (audio.ended) wave.setAttribute('d', 'M0 24 H320');
  }

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncWave();
    }).observe(wave.closest('svg'));
  }
  if (reducedMotion.addEventListener) reducedMotion.addEventListener('change', () => {
    if (!audio.paused) prepareWave();
    syncWave();
  });

  function controls(enabled) {
    play.hidden = seek.hidden = time.hidden = !enabled;
    link.hidden = enabled;
  }
  function update() {
    const limit = audio.duration;
    if (!Number.isFinite(limit) || limit <= 0) return;
    seek.value = Math.min(audio.currentTime, limit);
    time.textContent = format(seek.value) + ' / ' + format(limit);
    track.style.setProperty('--played', (100 * seek.value / limit) + '%');
  }
  function state() {
    play.classList.toggle('playing', !audio.paused);
    play.setAttribute('aria-label', (audio.paused ? 'Play ' : 'Pause ') + songTitle);
    syncWave();
  }
  function updateDuration() {
    if (Number.isFinite(audio.duration) && audio.duration > 0) seek.max = audio.duration;
    update();
  }
  audio.addEventListener('loadedmetadata', updateDuration);
  if (audio.readyState >= 1) updateDuration();
  audio.addEventListener('timeupdate', update);
  audio.addEventListener('play', state);
  audio.addEventListener('pause', state);
  audio.addEventListener('ended', syncWave);
  audio.addEventListener('error', () => controls(false));
  seek.addEventListener('input', () => {
    audio.currentTime = Number(seek.value);
    update();
  });
  play.addEventListener('click', () => {
    if (!audio.paused) return audio.pause();
    if (audio.ended) audio.currentTime = 0;
    prepareWave();
    audio.play().catch(error => {
      if (error.name !== 'AbortError') controls(false);
    });
  });
  controls(true);
})();
