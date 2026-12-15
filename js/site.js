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

/* Footer newsletter signup -> Klaviyo.
   Uses Klaviyo's client endpoint, which authenticates with the PUBLIC company
   id (UZXSkU). That key is designed to be in page source; it can only create
   subscriptions, never read them, so nothing secret ships here.
   List UXun9v, "Email List", single opt-in. */
(() => {
  const forms = document.querySelectorAll('[data-klaviyo-signup]');
  if (!forms.length) return;
  const COMPANY = 'UZXSkU';
  const LIST = 'UXun9v';

  forms.forEach(form => {
  const email = form.querySelector('.nl-email');
  // The status line sits just after the form, so scope the lookup to the
  // form's own parent rather than the document — a page can carry two.
  const status = form.parentElement.querySelector('.nl-status');
  const button = form.querySelector('button');

  const say = (msg, bad) => {
    if (!status) return;
    status.textContent = msg;
    status.style.color = bad ? '#f0c9b4' : '#a9b8a7';
  };

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const value = (email.value || '').trim();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value)) {
      say('That email address does not look right. Check it and try again.', true);
      email.focus();
      return;
    }
    button.disabled = true;
    say('Signing you up…');
    try {
      const res = await fetch(
        'https://a.klaviyo.com/client/subscriptions/?company_id=' + COMPANY, {
          method: 'POST',
          headers: { 'content-type': 'application/json', revision: '2024-10-15' },
          body: JSON.stringify({
            data: {
              type: 'subscription',
              attributes: {
                profile: { data: { type: 'profile', attributes: { email: value } } }
              },
              relationships: { list: { data: { type: 'list', id: LIST } } }
            }
          })
        });
      if (res.status === 202) {
        form.reset();
        say('You are on the list. Thank you.');
      } else {
        say('That did not go through. Please try again, or email contact@biometrust.earth.', true);
      }
    } catch (err) {
      say('That did not go through. Please try again, or email contact@biometrust.earth.', true);
    } finally {
      button.disabled = false;
    }
  });
  });
})();

/* Footer year, matching the Impact Report's footer. */
(() => {
  const el = document.getElementById('foot-year');
  if (el) el.textContent = new Date().getFullYear();
})();

/* Overlay header. On a page that opts in with <body class="hero-top">, the
   chrome sits transparent on the hero photo. Once the hero has scrolled past,
   .solid puts the normal light header back so the links stay readable.
   A sentinel at the end of the hero drives it, so there is no scroll handler. */
(() => {
  if (!document.body.classList.contains('hero-top')) return;
  const head = document.querySelector('.site-head');
  const hero = document.querySelector('.hero-image');
  if (!head || !hero) return;

  const headH = () => head.getBoundingClientRect().height;

  if (!('IntersectionObserver' in window)) { head.classList.add('solid'); return; }

  // Fires when the bottom of the hero reaches the bottom of the header.
  const io = new IntersectionObserver(
    ([e]) => head.classList.toggle('solid', !e.isIntersecting),
    { rootMargin: `-${Math.round(headH())}px 0px 0px 0px`, threshold: 0 }
  );
  io.observe(hero);
})();
