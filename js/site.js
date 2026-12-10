// Shared behaviour: mobile nav, current-page marking, scroll reveal, carousels.

document.addEventListener('DOMContentLoaded', () => {
  const nav = document.querySelector('.site-nav');
  const toggle = document.querySelector('.nav-toggle');
  if (nav && toggle) {
    toggle.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
    });
  }

  const here = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.site-nav a').forEach(a => {
    const target = a.getAttribute('href');
    if (target && !target.startsWith('http') && target.split('/').pop() === here) {
      a.setAttribute('aria-current', 'page');
    }
  });

  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));

  document.querySelectorAll('.carousel-wrap').forEach(wrap => {
    const rail = wrap.querySelector('.carousel');
    if (!rail) return;
    const step = () => rail.clientWidth * 0.62;
    wrap.querySelector('.car-prev')?.addEventListener('click', () => rail.scrollBy({ left: -step() }));
    wrap.querySelector('.car-next')?.addEventListener('click', () => rail.scrollBy({ left: step() }));
  });
});

/* Partner card slots. Each slot holds two cards and turns over every 5s.
   It only runs while the slot is on screen, pauses on hover and on focus so
   a link is never pulled away mid-click, and does not run at all for a
   reader who asked for reduced motion. The dots drive it manually. */
(() => {
  const slots = document.querySelectorAll('[data-cycle]');
  if (!slots.length) return;
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  slots.forEach(slot => {
    const cards = [...slot.querySelectorAll('.gcard')];
    const dots = [...slot.querySelectorAll('.gdot')];
    if (cards.length < 2) return;

    const offset = parseInt(getComputedStyle(slot).getPropertyValue('--delay'), 10) || 0;
    let i = 0, timer = null, kickoff = null, onScreen = false, held = false;

    const show = n => {
      i = (n + cards.length) % cards.length;
      cards.forEach((c, k) => {
        c.classList.toggle('is-on', k === i);
        if (k === i) c.removeAttribute('aria-hidden'); else c.setAttribute('aria-hidden', 'true');
      });
      dots.forEach((d, k) => d.classList.toggle('on', k === i));
    };
    const stop = () => {
      clearInterval(timer); clearTimeout(kickoff);
      timer = kickoff = null;
    };
    const start = () => {
      if (timer || kickoff || still || !onScreen || held) return;
      kickoff = setTimeout(() => {
        kickoff = null;
        timer = setInterval(() => show(i + 1), 5000);
      }, offset);
    };

    dots.forEach((d, k) => d.addEventListener('click', () => { stop(); show(k); start(); }));
    slot.addEventListener('mouseenter', () => { held = true; stop(); });
    slot.addEventListener('mouseleave', () => { held = false; start(); });
    slot.addEventListener('focusin', () => { held = true; stop(); });
    slot.addEventListener('focusout', () => { held = false; start(); });

    new IntersectionObserver(entries => {
      onScreen = entries[0].isIntersecting;
      if (onScreen) start(); else stop();
    }, { threshold: .25 }).observe(slot);
  });
})();
