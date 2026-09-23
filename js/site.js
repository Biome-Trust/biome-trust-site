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
