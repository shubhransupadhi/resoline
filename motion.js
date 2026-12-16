/* Resoline Techbis: motion components adapted from 21st.dev React patterns into plain JS.
   No libraries. Everything stays still for visitors who ask for reduced motion. */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var SVGNS = 'http://www.w3.org/2000/svg';

  // Blur Text: split the page headline into words that sharpen in one after another.
  if (!reduce) {
    document.querySelectorAll('.hero h1, .page-banner h1').forEach(function (h) {
      var i = 0, base = h.closest('.hero') ? 0.2 : 0.1;
      Array.prototype.slice.call(h.childNodes).forEach(function (node) {
        if (node.nodeType !== 3 || !node.textContent.trim()) return;
        var frag = document.createDocumentFragment();
        node.textContent.split(/(\s+)/).forEach(function (part) {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
          var s = document.createElement('span');
          s.className = 'bw'; s.textContent = part;
          s.style.animationDelay = (base + Math.min(i++ * 0.07, 1)).toFixed(2) + 's';
          frag.appendChild(s);
        });
        h.replaceChild(frag, node);
      });
      h.classList.add('blur-in');
    });
  }

  // Glowing Effect: cards track the pointer so a coloured edge follows it.
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.querySelectorAll('.grid > .card, .step, .product-tile').forEach(function (c) {
      c.classList.add('glow');
      c.addEventListener('pointermove', function (e) {
        var r = c.getBoundingClientRect();
        c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        c.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });
  }

  // Animated Grid Pattern: faint 40 px grid with a few squares lighting up, behind dark bands.
  document.querySelectorAll('.page-banner, .section--navy').forEach(function (band) {
    if (band.querySelector('.beam')) return;
    var size = 40, cells = reduce ? 0 : 14;
    var svg = document.createElementNS(SVGNS, 'svg');
    svg.setAttribute('class', 'mo-grid'); svg.setAttribute('aria-hidden', 'true');
    var id = 'mog' + Math.random().toString(36).slice(2, 7);
    svg.innerHTML = '<defs><pattern id="' + id + '" width="' + size + '" height="' + size + '" patternUnits="userSpaceOnUse"><path d="M' + size + ' 0H0V' + size + '"/></pattern></defs><rect width="100%" height="100%" fill="url(#' + id + ')"/>';
    var place = function (r) {
      var cols = Math.max(4, Math.floor(band.clientWidth / size)), rows = Math.max(3, Math.floor(band.clientHeight / size));
      r.setAttribute('x', Math.floor(Math.random() * cols) * size + 1);
      r.setAttribute('y', Math.floor(Math.random() * rows) * size + 1);
    };
    for (var k = 0; k < cells; k++) {
      var r = document.createElementNS(SVGNS, 'rect');
      r.setAttribute('class', 'c'); r.setAttribute('width', size - 1); r.setAttribute('height', size - 1);
      r.style.animationDelay = (k * 0.29).toFixed(2) + 's';
      place(r);
      r.addEventListener('animationiteration', place.bind(null, r));
      svg.appendChild(r);
    }
    var img = band.querySelector('.page-banner__img');
    if (img && img.nextSibling) band.insertBefore(svg, img.nextSibling); else band.insertBefore(svg, band.firstChild);
    band.classList.add('has-grid');
  });

  // Animated Beam: draw a curved wire from the Resoline hub to each node, with a pulse running along it.
  document.querySelectorAll('.beam').forEach(function (beam) {
    var hub = beam.querySelector('.beam__hub');
    var nodes = beam.querySelectorAll('.beam__icon');
    if (!hub || !nodes.length) return;
    var svg = document.createElementNS(SVGNS, 'svg');
    svg.setAttribute('class', 'beam__svg'); svg.setAttribute('aria-hidden', 'true');
    beam.insertBefore(svg, beam.firstChild);
    var colours = ['#76B82A', '#5790E6', '#F59E0B'];
    var draw = function () {
      var b = beam.getBoundingClientRect();
      svg.setAttribute('viewBox', '0 0 ' + b.width + ' ' + b.height);
      var h = hub.getBoundingClientRect();
      var hx = h.left + h.width / 2 - b.left, hy = h.top + h.height / 2 - b.top;
      var out = '';
      Array.prototype.forEach.call(nodes, function (n, i) {
        var r = n.getBoundingClientRect();
        var nx = r.left + r.width / 2 - b.left, ny = r.top + r.height / 2 - b.top;
        var mx = (nx + hx) / 2, bend = (ny - hy) * 0.35;
        var d = 'M' + hx + ' ' + hy + ' Q' + mx + ' ' + (hy + bend) + ' ' + nx + ' ' + ny;
        out += '<path class="base" d="' + d + '"/>';
        if (!reduce) out += '<path class="pulse" pathLength="100" d="' + d + '" stroke="' + colours[i % 3] + '" style="animation-delay:' + (i * 0.45).toFixed(2) + 's"/>';
      });
      svg.innerHTML = out;
    };
    draw();
    if ('ResizeObserver' in window) new ResizeObserver(draw).observe(beam);
    else window.addEventListener('resize', draw);
  });
})();

/* Second set, modelled on 21st.dev pieces (see motion.css). Skipped entirely for reduced motion. */
(function () {
  'use strict';
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  var all = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var mouse = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var add = function (parent, cls, first) {
    var el = document.createElement('span'); el.className = cls; el.setAttribute('aria-hidden', 'true');
    parent.insertBefore(el, first ? parent.firstChild : null); return el;
  };
  // Run fn once when el comes into view.
  var jobs = new Map();
  var fire = function (el) { var fn = jobs.get(el); if (fn) { jobs.delete(el); once.unobserve(el); fn(); } };
  var once = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) fire(e.target); });
  }, { rootMargin: '0px 0px -8% 0px' });
  var whenSeen = function (el, fn) { jobs.set(el, fn); once.observe(el); };

  // Scroll Progress
  var bar = add(document.body, 'mo-progress'), queued = false;
  var paint = function () {
    queued = false; var max = document.documentElement.scrollHeight - innerHeight;
    // Anything jumped past (say, by the Request a quote button) counts as seen.
    jobs.forEach(function (fn, el) { if (el.getBoundingClientRect().bottom < 0) fire(el); });
    bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(scrollY / max, 1) : 0) + ')';
  };
  var ask = function () { if (!queued) { queued = true; requestAnimationFrame(paint); } };
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); paint();

  // Scroll Reveal: headings, plain text only
  all('main h2').forEach(function (h) {
    if (h.children.length || h.closest('[role="dialog"]')) return;
    var words = h.textContent.trim().split(/\s+/); h.textContent = '';
    words.forEach(function (w, i) {
      var s = document.createElement('span'); s.className = 'mw'; s.textContent = w; s.style.setProperty('--i', Math.min(i, 12));
      if (i) h.appendChild(document.createTextNode(' ')); h.appendChild(s);
    });
    h.classList.add('mo-words'); whenSeen(h, function () { h.classList.add('go'); });
  });

  // Text Decoder: small section labels resolve from random letters
  var glyphs = 'ABCDEFGHJKLMNPRSTUVXYZ0123456789';
  all('main .eyebrow').forEach(function (el) {
    if (el.children.length) return;
    var text = el.textContent;
    whenSeen(el, function () {
      var t0 = performance.now();
      var tick = function (t) {
        var n = Math.floor((t - t0) / 600 * text.length), out = text.slice(0, n);
        for (var i = n; i < text.length; i++) out += text[i] === ' ' ? ' ' : glyphs[Math.floor(Math.random() * glyphs.length)];
        el.textContent = n >= text.length ? text : out;
        if (n < text.length) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  });

  // Floating Paths behind the call to action bands
  all('.cta-band, .cta-split').forEach(function (el) {
    var host = el.classList.contains('cta-band') ? el : el.closest('section'), out = '', cols = ['#76B82A', '#5790E6', '#F59E0B'];
    for (var i = 0; i < 9; i++) {
      var y = 20 + i * 42, d = 'M-40 ' + (y + 120) + ' C 260 ' + (y + 160) + ', 420 ' + (y - 120) + ', 720 ' + y + ' S 1120 ' + (y + 90) + ', 1260 ' + (y - 60);
      out += '<path class="p0" d="' + d + '"/>';
      if (i % 2 === 0) out += '<path class="p1" pathLength="100" d="' + d + '" stroke="' + cols[(i / 2) % 3] + '" stroke-opacity=".6" style="animation-delay:-' + (i * 1.3).toFixed(1) + 's"/>';
    }
    host.insertAdjacentHTML('afterbegin', '<svg class="mo-paths" aria-hidden="true" viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice">' + out + '</svg>');
  });

  // Border Beam
  all('.form-card, .beam, .rp-form-card').forEach(function (el) { el.classList.add('has-border-beam'); add(el, 'mo-border'); });

  // Process Stepper order, and pills that pop in
  all('.steps').forEach(function (s) { all('.step__num', s).forEach(function (n, i) { n.style.setProperty('--n', i % 3); }); });
  all('.pill-cloud:not(.marquee)').forEach(function (p) {
    all(':scope > span', p).forEach(function (s, i) { s.style.setProperty('--i', i); });
    p.classList.add('mo-pills'); whenSeen(p, function () { p.classList.add('go'); });
  });

  if (mouse) {
    // 3D Tilt
    all('.grid > .card, .product-tile').forEach(function (c) {
      c.parentNode.classList.add('mo-tilt-wrap'); c.classList.add('mo-tilt');
      c.addEventListener('pointermove', function (e) {
        var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        c.style.setProperty('--rx', (-y).toFixed(3)); c.style.setProperty('--ry', x.toFixed(3));
        c.style.setProperty('--ra', (Math.hypot(x, y) * 9).toFixed(2) + 'deg');
      });
      c.addEventListener('pointerleave', function () { c.style.setProperty('--ra', '0deg'); });
    });
    // Spotlight on dark bands
    all('.hero, .page-banner, .section--navy').forEach(function (b) {
      var s = add(b, 'mo-spot', true), img = b.querySelector(':scope > .hero__shade, :scope > .page-banner__img');
      if (img) img.after(s);
      b.addEventListener('pointermove', function (e) {
        var r = b.getBoundingClientRect(); s.style.setProperty('--sx', (e.clientX - r.left) + 'px'); s.style.setProperty('--sy', (e.clientY - r.top) + 'px');
      });
    });
    // Magnetic Button
    all('main .btn-lg, .cta-band .btn').forEach(function (b) {
      b.classList.add('mo-magnet');
      b.addEventListener('pointermove', function (e) {
        var r = b.getBoundingClientRect();
        b.style.setProperty('--tx', ((e.clientX - r.left - r.width / 2) * .12).toFixed(1) + 'px');
        b.style.setProperty('--ty', ((e.clientY - r.top - r.height / 2) * .2).toFixed(1) + 'px');
      });
      b.addEventListener('pointerleave', function () { b.style.setProperty('--tx', '0px'); b.style.setProperty('--ty', '0px'); });
    });
  }

  // Pause looping effects in sections that are off screen
  var vis = new IntersectionObserver(function (es) {
    es.forEach(function (e) { e.target.classList.toggle('mo-off', !e.isIntersecting); });
  }, { rootMargin: '150px' });
  all('main > section, main > div.section').forEach(function (s) { vis.observe(s); });
})();
