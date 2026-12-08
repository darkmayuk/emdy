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
    slides.forEach((slide, i) => {
      if (Math.abs(slide.offsetLeft - left) < Math.abs(slides[best].offsetLeft - left)) best = i;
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
    track.scrollTo({ left: slides[i].offsetLeft, behavior: 'smooth' });
  };

  prev.addEventListener('click', () => go(-1));
  next.addEventListener('click', () => go(1));
  track.addEventListener('scroll', () => requestAnimationFrame(update), { passive: true });
  window.addEventListener('resize', update);
  update();
});

const signup = document.querySelector('.signup');
const signupButton = signup.querySelector('button[type="submit"]');
const signupStatus = document.querySelector('.signup__status');
const signupFallback = document.querySelector('.signup__fallback');
let signupRequestId = Date.now();

function showSignupFallback() {
  signupStatus.textContent = 'We could not confirm your signup here.';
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
