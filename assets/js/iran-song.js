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
  let frequencyBins;
  let amplitude = 0;
  let cycles = 10;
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
        analyser.fftSize = 1024;
        analyser.smoothingTimeConstant = 0.8;
        samples = new Float32Array(analyser.fftSize);
        frequencyBins = new Uint8Array(analyser.frequencyBinCount);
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
      analyser.getByteFrequencyData(frequencyBins);
      let sumSquares = 0;
      for (const sample of samples) sumSquares += sample * sample;
      const rms = Math.sqrt(sumSquares / samples.length);
      amplitude += (Math.tanh(rms * 12) * 21 - amplitude) * 0.35;

      let energy = 0;
      let weighted = 0;
      for (let i = 1; i < frequencyBins.length; i++) {
        const power = frequencyBins[i] ** 2;
        energy += power;
        weighted += i * power;
      }
      const centroid = energy ? weighted / energy * audioContext.sampleRate / analyser.fftSize : 0;
      const targetCycles = 7 + Math.min(7, centroid / 350);
      cycles += (targetCycles - cycles) * 0.18;

      // A smooth, audio-reactive illustration of the music's intensity and spectrum.
      const points = 120;
      const step = 320 / points;
      let path = 'M0 24';
      let previousY = 24;
      for (let i = 1; i < points; i++) {
        const x = i / points;
        const envelope = Math.sin(Math.PI * x) ** 1.7
          * (0.65 + 0.35 * Math.cos(4 * Math.PI * (x - 0.32)));
        const y = 24 - amplitude * envelope * Math.sin(2 * Math.PI * cycles * x);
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
