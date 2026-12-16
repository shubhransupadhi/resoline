/* Resoline Techbis: shared page behaviour (menu, scroll reveals, tagline reveal). */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Failsafe: if the hero entrance has not played within 1.8 s (slow phone, background tab), show it as is.
  setTimeout(function () { document.documentElement.classList.add('motion-done'); }, 1800 + (document.documentElement.classList.contains('intro-on') ? 2500 : 0));

  // Mobile menu: full height panel, links rise in one after another (60 ms steps, 400 ms cap).
  var toggle = document.querySelector('.nav__toggle');
  var menu = document.getElementById('mobileMenu');
  if (toggle && menu) {
    var links = menu.querySelectorAll('.mobile-menu__link, .mobile-menu__sub');
    links.forEach(function (a, i) { a.style.transitionDelay = Math.min(i * 60, 400) + 'ms'; });
    var setOpen = function (open) {
      menu.classList.toggle('is-open', open);
      menu.setAttribute('aria-hidden', String(!open));
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      document.body.style.overflow = open ? 'hidden' : '';
    };
    toggle.addEventListener('click', function () { setOpen(!menu.classList.contains('is-open')); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) setOpen(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });
  }

  // Header: turns solid navy once the page scrolls, or at once on pages without a dark top.
  var header = document.getElementById('siteHeader');
  if (header) {
    var first = document.querySelector('main > *:not(script)');
    var darkTop = first && (first.classList.contains('hero') || first.classList.contains('page-banner'));
    var onScroll = function () { header.classList.toggle('is-solid', !darkTop || window.scrollY > 24); };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    // Dropdowns open on hover with a mouse, and on tap or Enter for touch and keyboard.
    var drops = header.querySelectorAll('.rh__drop');
    var closeAll = function (except) {
      drops.forEach(function (d) {
        if (d !== except) { d.classList.remove('open'); d.querySelector('.rh__btn').setAttribute('aria-expanded', 'false'); }
      });
    };
    drops.forEach(function (d) {
      var btn = d.querySelector('.rh__btn');
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        var open = !d.classList.contains('open');
        closeAll(d);
        d.classList.toggle('open', open);
        btn.setAttribute('aria-expanded', String(open));
      });
    });
    document.addEventListener('click', function (e) { if (!e.target.closest('.rh__drop')) closeAll(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeAll(); });
  }

  // Client strip: duplicate the list so the marquee loops without a gap.
  document.querySelectorAll('.marquee__track, .photo-strip__track').forEach(function (track) {
    Array.prototype.slice.call(track.children).forEach(function (el) {
      var c = el.cloneNode(true); c.setAttribute('aria-hidden', 'true'); track.appendChild(c);
    });
  });

  // Cards in a grid arrive one after another (80 ms apart, capped at 400 ms).
  document.querySelectorAll('.grid, .steps, .faq').forEach(function (grid) {
    Array.prototype.slice.call(grid.querySelectorAll(':scope > .reveal')).forEach(function (el, i) {
      el.style.transitionDelay = Math.min(i * 80, 400) + 'ms';
    });
  });

  // Number counters: <strong class="counter" data-to="20" data-suffix="+ years">.
  var runCounter = function (el) {
    var to = parseFloat(el.getAttribute('data-to')); var suffix = el.getAttribute('data-suffix') || '';
    if (reduce || !to) { el.textContent = to + suffix; return; }
    var start = null, dur = 1200;
    var tick = function (t) {
      if (!start) start = t;
      var p = Math.min((t - start) / dur, 1); var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(to * eased) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  if (!('IntersectionObserver' in window)) {
    document.querySelectorAll('.counter').forEach(runCounter);
    document.querySelectorAll('.steps').forEach(function (el) { el.classList.add('is-in'); });
    document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('is-in'); });
    document.querySelectorAll('.tagline__text .w').forEach(function (el) { el.classList.add('on'); });
    return;
  }

  // Sections rise 32 px and fade in once.
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
    });
  }, { rootMargin: '0px 0px -10% 0px' });
  document.querySelectorAll('.reveal, .steps').forEach(function (el) { io.observe(el); });

  var cio = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) { if (en.isIntersecting) { runCounter(en.target); cio.unobserve(en.target); } });
  });
  document.querySelectorAll('.counter').forEach(function (el) { cio.observe(el); });

  // Tagline: each word lights up as it crosses a line 35% above the bottom of the screen.
  document.querySelectorAll('.tagline__text').forEach(function (block) {
    var words = block.textContent.trim().split(/\s+/);
    block.textContent = '';
    words.forEach(function (w, i) {
      var s = document.createElement('span');
      s.className = 'w';
      s.textContent = w;
      block.appendChild(s);
      if (i < words.length - 1) block.appendChild(document.createTextNode(' '));
    });
    var spans = block.querySelectorAll('.w');
    if (reduce) { spans.forEach(function (s) { s.classList.add('on'); }); return; }
    var wio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('on'); wio.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -35% 0px', threshold: 1 });
    spans.forEach(function (s) { wio.observe(s); });
  });
})();

// Keep the whole header on screen: drop the catalogue, then the menu bar, then Contact us. Employee login always stays.
(function () {
  'use strict';
  var bar = document.querySelector('.rh'); if (!bar) return;
  var last = bar.querySelector('.rh__burger'), steps = ['rh--fit1', 'rh--fit2', 'rh--fit3'];
  var fit = function () {
    steps.forEach(function (c) { bar.classList.remove(c); });
    for (var i = 0; i < steps.length && last.getBoundingClientRect().right > document.documentElement.clientWidth - 4; i++) bar.classList.add(steps[i]);
  };
  fit(); window.addEventListener('resize', fit);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  if ('ResizeObserver' in window) new ResizeObserver(fit).observe(bar.querySelector('.rh__login span'));
})();
