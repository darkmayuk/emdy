// EMDY - small enhancements. The page works without this file;
// it adds the YouTube click-to-load player and the gallery arrows/dots.

// YouTube: swap the poster for the real player only when someone presses play.
document.querySelectorAll('.video').forEach((box) => {
  const id = box.dataset.videoId;
  const button = box.querySelector('.video__play');
  if (!button) return;
  button.addEventListener('click', () => {
    if (!id || id === 'VIDEO_ID') return; // not set up yet
    const iframe = document.createElement('iframe');
    iframe.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0`;
    iframe.title = box.dataset.title || 'YouTube video';
    iframe.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    iframe.allowFullscreen = true;
    box.replaceChildren(iframe);
  });
});

// Gallery: arrows scroll one photo at a time; dots show where you are.
document.querySelectorAll('.gallery').forEach((gallery) => {
  const track = gallery.querySelector('.gallery__track');
  const prev = gallery.querySelector('.gallery__prev');
  const next = gallery.querySelector('.gallery__next');
  const dotsBox = gallery.querySelector('.gallery__dots');
  const slides = [...track.children];

  const dots = slides.map(() => dotsBox.appendChild(document.createElement('span')));

  const currentIndex = () => {
    const left = track.scrollLeft;
    let best = 0;
    slides.forEach((s, i) => {
      if (Math.abs(s.offsetLeft - track.offsetLeft - left - parseFloat(getComputedStyle(track).paddingLeft)) <
          Math.abs(slides[best].offsetLeft - track.offsetLeft - left - parseFloat(getComputedStyle(track).paddingLeft))) best = i;
    });
    return best;
  };

  const update = () => {
    const i = currentIndex();
    dots.forEach((d, j) => d.classList.toggle('is-active', j === i));
    prev.disabled = track.scrollLeft <= 2;
    next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;
  };

  const go = (dir) => {
    const i = Math.min(Math.max(currentIndex() + dir, 0), slides.length - 1);
    const pad = parseFloat(getComputedStyle(track).paddingLeft);
    track.scrollTo({ left: slides[i].offsetLeft - track.offsetLeft - pad, behavior: 'smooth' });
  };

  prev.addEventListener('click', () => go(-1));
  next.addEventListener('click', () => go(1));
  track.addEventListener('scroll', () => requestAnimationFrame(update), { passive: true });
  window.addEventListener('resize', update);
  update();
});
