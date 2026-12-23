(() => {
  const motifs = document.querySelector('.iranian-motifs');

  function closeOutside(event) {
    const active = motifs.querySelector('details[open]');
    if (active && !active.contains(event.target)) active.open = false;
  }

  document.addEventListener('click', closeOutside);
  document.addEventListener('focusin', closeOutside);
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    const active = motifs.querySelector('details[open]');
    if (active) {
      active.open = false;
      active.querySelector('summary').focus();
    }
  });
})();
