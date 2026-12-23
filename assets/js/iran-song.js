(() => {
  const track = document.querySelector('.iran-track');
  const audio = track.querySelector('audio');
  const play = track.querySelector('button');
  const seek = track.querySelector('input');
  const time = track.querySelector('.iran-time');
  const link = track.querySelector('a');
  const maxDuration = Number(seek.max);
  const format = seconds => Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0');
  function controls(enabled) {
    play.hidden = seek.hidden = time.hidden = !enabled;
    link.hidden = enabled;
  }
  function update() {
    const limit = Number(seek.max);
    if (audio.currentTime >= limit) audio.pause();
    seek.value = Math.min(audio.currentTime, limit);
    time.textContent = format(seek.value) + ' / ' + format(limit);
    track.style.setProperty('--played', (100 * seek.value / limit) + '%');
  }
  function state() {
    play.classList.toggle('playing', !audio.paused);
    play.setAttribute('aria-label', audio.paused ? 'Play Ney Nava' : 'Pause Ney Nava');
  }
  audio.addEventListener('loadedmetadata', () => {
    if (audio.duration > 0) seek.max = Math.min(maxDuration, audio.duration);
    update();
  });
  audio.addEventListener('timeupdate', update);
  audio.addEventListener('play', state);
  audio.addEventListener('pause', state);
  audio.addEventListener('error', () => controls(false));
  seek.addEventListener('input', () => {
    audio.currentTime = Number(seek.value);
    update();
  });
  play.addEventListener('click', () => {
    if (!audio.paused) return audio.pause();
    if (audio.ended || audio.currentTime >= Number(seek.max)) audio.currentTime = 0;
    audio.play().catch(error => {
      if (error.name !== 'AbortError') controls(false);
    });
  });
  controls(true);
})();
