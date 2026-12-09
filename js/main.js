// Gallery: arrows scroll one photo at a time; dots show where you are.
document.querySelectorAll('.gallery').forEach((gallery) => {
  const track = gallery.querySelector('.gallery__track');
  const prev = gallery.querySelector('.gallery__prev');
  const next = gallery.querySelector('.gallery__next');
  const dotsBox = gallery.querySelector('.gallery__dots');
  const previousPeek = gallery.querySelector('.gallery__peek--prev');
  const nextPeek = gallery.querySelector('.gallery__peek--next');
  const viewer = gallery.querySelector('.gallery__viewer');
  const viewerPhoto = viewer.querySelector('.gallery__viewer-photo');
  const zoomIn = viewer.querySelector('.gallery__zoom-in');
  const zoomOut = viewer.querySelector('.gallery__zoom-out');
  const wideGallery = window.matchMedia('(min-width: 900px) and (hover: hover)');
  const slides = [...track.children];
  const photos = slides.map((slide) => slide.querySelector('img'));

  const dots = slides.map(() => dotsBox.appendChild(document.createElement('span')));
  const centeredScroll = (slide) => slide.offsetLeft + (slide.offsetWidth - track.clientWidth) / 2;
  let previewIndex = -1;
  let pan;

  const showPeek = (peek, photo) => {
    if (!photo) {
      peek.replaceChildren();
      return;
    }
    peek.replaceChildren(photo.cloneNode());
  };

  const currentIndex = () => {
    const left = track.scrollLeft;
    let best = 0;
    slides.forEach((slide, i) => {
      if (Math.abs(centeredScroll(slide) - left) < Math.abs(centeredScroll(slides[best]) - left)) best = i;
    });
    return best;
  };

  const update = () => {
    const i = currentIndex();
    dots.forEach((d, j) => d.classList.toggle('is-active', j === i));
    slides.forEach((slide, j) => { slide.tabIndex = j === i ? 0 : -1; });
    prev.disabled = i === 0;
    next.disabled = i === slides.length - 1;
    if (wideGallery.matches && previewIndex !== i) {
      previewIndex = i;
      showPeek(previousPeek, photos[i - 1]);
      showPeek(nextPeek, photos[i + 1]);
    }
  };

  const go = (dir) => {
    const i = Math.min(Math.max(currentIndex() + dir, 0), slides.length - 1);
    const slide = slides[i];
    track.scrollTo({ left: centeredScroll(slide) });
    return slide;
  };

  const updateZoomControls = (photo) => {
    const loaded = photo?.naturalWidth > 0;
    zoomIn.disabled = !loaded || photo.clientWidth >= photo.naturalWidth;
    zoomOut.disabled = !loaded || !viewerPhoto.classList.contains('is-zoomed');
  };

  const endPan = () => {
    if (!pan) return;
    const { pointerId } = pan;
    pan = null;
    viewerPhoto.classList.remove('is-panning');
    if (viewerPhoto.hasPointerCapture(pointerId)) viewerPhoto.releasePointerCapture(pointerId);
  };

  const zoom = (factor) => {
    const photo = viewerPhoto.querySelector('img');
    if (!photo?.naturalWidth) return;
    endPan();

    const frame = viewerPhoto.getBoundingClientRect();
    const before = photo.getBoundingClientRect();
    const ratio = photo.naturalWidth / photo.naturalHeight;
    const fitWidth = Math.ceil(Math.min(frame.width, frame.height * ratio, photo.naturalWidth));
    const targetWidth = Math.min(photo.naturalWidth, Math.max(fitWidth, Math.round(before.width * factor)));
    const zoomed = targetWidth > fitWidth;
    // Keep the same point of the photo centred while changing its size.
    const centreX = (frame.left + viewerPhoto.clientWidth / 2 - before.left) / before.width;
    const centreY = (frame.top + viewerPhoto.clientHeight / 2 - before.top) / before.height;
    viewerPhoto.classList.toggle('is-zoomed', zoomed);
    photo.width = zoomed ? targetWidth : photo.naturalWidth;
    photo.height = zoomed ? Math.round(targetWidth / ratio) : photo.naturalHeight;

    if (zoomed) {
      const after = photo.getBoundingClientRect();
      viewerPhoto.scrollBy({
        left: after.left + after.width * centreX - frame.left - viewerPhoto.clientWidth / 2,
        top: after.top + after.height * centreY - frame.top - viewerPhoto.clientHeight / 2
      });
    }
    updateZoomControls(photo);
  };

  prev.addEventListener('click', () => go(-1));
  next.addEventListener('click', () => go(1));
  track.addEventListener('keydown', (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    const slide = go(event.key === 'ArrowLeft' ? -1 : 1);
    if (event.target !== track) slide.focus({ preventScroll: true });
  });
  track.addEventListener('click', (event) => {
    const slide = event.target.closest('.gallery__photo');
    if (!slide || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (typeof viewer.showModal !== 'function') return;

    event.preventDefault();
    const photo = slide.querySelector('img').cloneNode();
    const { width, height } = slide.dataset;
    photo.width = Number(width);
    photo.height = Number(height);
    photo.draggable = false;
    photo.loading = 'eager';
    photo.src = slide.href;
    photo.srcset = `${slide.href} ${width}w`;
    photo.sizes = `${width}px`;
    photo.addEventListener('load', () => {
      if (photo.isConnected) updateZoomControls(photo);
    }, { once: true });
    viewerPhoto.replaceChildren(photo);
    viewer.showModal();
    updateZoomControls(photo);
  });
  zoomIn.addEventListener('click', () => zoom(2));
  zoomOut.addEventListener('click', () => zoom(0.5));
  viewerPhoto.addEventListener('pointerdown', (event) => {
    if (event.pointerType !== 'mouse' || event.button !== 0 || !viewerPhoto.classList.contains('is-zoomed')) return;

    event.preventDefault();
    viewerPhoto.focus({ preventScroll: true });
    pan = { pointerId: event.pointerId, x: event.clientX, y: event.clientY };
    viewerPhoto.setPointerCapture(event.pointerId);
    viewerPhoto.classList.add('is-panning');
  });
  window.addEventListener('pointermove', (event) => {
    if (pan?.pointerId !== event.pointerId) return;
    if (!(event.buttons & 1)) {
      endPan();
      return;
    }
    viewerPhoto.scrollBy(pan.x - event.clientX, pan.y - event.clientY);
    pan.x = event.clientX;
    pan.y = event.clientY;
  });
  const endPointerPan = (event) => {
    if (pan?.pointerId === event.pointerId) endPan();
  };
  window.addEventListener('pointerup', endPointerPan);
  window.addEventListener('pointercancel', endPointerPan);
  window.addEventListener('blur', endPan);
  viewer.addEventListener('close', () => {
    if (viewer.open) return;
    endPan();
    viewerPhoto.classList.remove('is-zoomed');
    viewerPhoto.replaceChildren();
    updateZoomControls();
  });
  track.addEventListener('scroll', () => requestAnimationFrame(update), { passive: true });
  wideGallery.addEventListener('change', update);
  window.addEventListener('resize', () => {
    update();
    if (viewer.open) zoom(1);
  });
  update();
});

const signup = document.querySelector('.signup');
const signupButton = signup.querySelector('button[type="submit"]');
const signupStatus = document.querySelector('.signup__status');
const signupFallback = document.querySelector('.signup__fallback');
let signupRequestId = Date.now();

function showSignupFallback() {
  signupStatus.textContent = 'Your browser blocked the signup. Use this link instead:';
  signupFallback.hidden = false;
}

function submitToMailerLite() {
  const request = new URL(signup.action);
  request.search = new URLSearchParams(new FormData(signup));
  request.searchParams.set('ajax', '1');
  request.searchParams.set('callback', 'mlWebformSubmitted');
  request.searchParams.set('_', String(++signupRequestId));

  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    const finish = (error, result) => {
      clearTimeout(timeout);
      delete window.mlWebformSubmitted;
      script.onload = null;
      script.onerror = null;
      script.remove();
      if (error) reject(error);
      else resolve(result);
    };
    const fail = () => finish(new Error('MailerLite did not return a signup result.'));

    // MailerLite calls this fixed JSONP callback in its generated form.
    window.mlWebformSubmitted = (result) => {
      if (document.currentScript === script) finish(null, result);
    };
    script.onload = fail;
    script.onerror = fail;
    const timeout = setTimeout(fail, 15000);
    script.src = request.href;
    document.head.append(script);
  });
}

signup.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (signupButton.disabled) return;

  signupButton.disabled = true;
  signupFallback.hidden = true;
  signupStatus.textContent = 'Signing you up...';

  try {
    const result = await submitToMailerLite();

    if (result.success === true) {
      signup.reset();
      signupStatus.textContent = 'Thanks for signing up!';
    } else if (result.errors?.fields?.email) {
      signupStatus.textContent = 'Signup did not go through. Please check your email and try again.';
    } else {
      showSignupFallback();
    }
  } catch {
    showSignupFallback();
  } finally {
    signupButton.disabled = false;
  }
});
