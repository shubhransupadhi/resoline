/* Resoline Techbis: motion components adapted from 21st.dev React patterns into plain JS.
   No libraries. Everything stays still for visitors who ask for reduced motion. */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var SVGNS = 'http://www.w3.org/2000/svg';

  // Blur Text: split the page headline into words that sharpen in one after another. Words joined by &nbsp; stay together.
  if (!reduce) {
    document.querySelectorAll('.hero h1, .page-banner h1').forEach(function (h) {
      var i = 0, base = h.closest('.hero') ? 0.2 : 0.1;
      Array.prototype.slice.call(h.childNodes).forEach(function (node) {
        if (node.nodeType !== 3 || !node.textContent.trim()) return;
        var frag = document.createDocumentFragment();
        node.textContent.split(/([ \t\r\n]+)/).forEach(function (part) {
          if (!part) return;
          if (/^[ \t\r\n]+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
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

  // Machines only run while they are on screen, so they cost nothing the rest of the time.
  if (!reduce) document.documentElement.classList.add('mo');
  // Rising water behind the quote form.
  if (!reduce) document.querySelectorAll('.cta-split').forEach(function (c) {
    var d = document.createElement('div'), w = 'M0 30q60-28 120 0t120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0V400H0z';
    d.className = 'waves'; d.setAttribute('aria-hidden', 'true');
    d.innerHTML = '<svg viewBox="0 0 2880 400" preserveAspectRatio="none"><path d="' + w + '"/></svg><svg viewBox="0 0 2880 400" preserveAspectRatio="none"><path d="' + w + '"/></svg>';
    var s = c.closest('section'); s.classList.add('has-waves'); s.insertBefore(d, s.firstChild);
  });
  // Questions: each one gets a small moving picture that matches its topic, and a switch that powers it.
  var P = function (d, cls) { return '<path' + (cls ? ' class="' + cls + '"' : '') + ' d="' + d + '"/>'; };
  var topics = [
    [/areas/i, 'pin', '<ellipse class="a" cx="12" cy="20" rx="6" ry="2"/><g class="b">' + P('M12 18s5.5-5 5.5-9.500a5.500 5.500 0 1 0-11 0C6.500 13 12 18 12 18z') + '<circle cx="12" cy="8.500" r="1.800"/></g>'],
    [/one line/i, 'plant', P('M3 21V11l5 3v-3l5 3V5h4v16z') + P('M7 18h2M12 18h2') + '<circle class="a" cx="15" cy="3" r="1"/><circle class="b" cx="18.500" cy="2.500" r="1.300"/>'],
    [/AMC/, 'cal', P('M4 6h16v14H4zM4 10.500h16M8 3.500V7M16 3.500V7') + P('M8.500 15l2.500 2.500 4.500-4.500', 'a')],
    [/cost anything/i, 'coin', '<g class="a"><circle cx="12" cy="12" r="8.500"/>' + P('M9 8h6M9 11h6M9 8h2a2.700 2.700 0 0 1 0 5.400H9l4.500 4') + '</g>'],
    [/quote|send you|which model|not listed/i, 'paper', '<g class="b">' + P('M6 3h9l4 4v14H6z') + P('M9 10h7', 'a') + P('M9 13.500h7', 'a a2') + P('M9 17h4', 'a a3') + '</g>'],
    [/air pollution/i, 'air', P('M3 9h10a3 3 0 1 0-3-3', 'a') + P('M3 13h15a3 3 0 1 1-3 3', 'a a2') + P('M3 17h7', 'a a3')],
    [/water|effluent|ETP|STP|sewage|DM plant/i, 'drop', P('M12 3s6.500 7 6.500 11.500a6.500 6.500 0 0 1-13 0C5.500 10 12 3 12 3z') + P('M7.500 15q2.250-1.800 4.500 0t4.500 0', 'a')],
    [/meter|calibrat|instrument/i, 'gauge', P('M4.500 18a9 9 0 1 1 15 0') + P('M12 13V7', 'a') + '<circle cx="12" cy="13" r="1.300"/>'],
    [/electricity|power|VFD/i, 'bolt', P('M13 2.500L5 13.500h6l-1 8 8-11h-6z', 'a')],
    [/PLC|automat|controls|panel|program/i, 'chip', P('M7 7h10v10H7zM10 3.500V7M14 3.500V7M10 17v3.500M14 17v3.500M3.500 10H7M3.500 14H7M17 10h3.500M17 14h3.500') + '<circle class="a" cx="12" cy="12" r="1.800"/>'],
    [/install|fitted|running|stop|disturb|pump/i, 'wrench', '<g class="a">' + P('M14.700 6.300a4 4 0 0 0-5.400 5.400L3 18l3 3 6.300-6.300a4 4 0 0 0 5.400-5.400l-2.500 2.500-2.500-2.500z') + '</g>'],
    [/./, 'gear', '<g class="a"><circle cx="12" cy="12" r="6.800"/><circle class="teeth" cx="12" cy="12" r="8.600" pathLength="80"/>' + '</g><circle cx="12" cy="12" r="1.800"/>']
  ];
  document.querySelectorAll('.faq').forEach(function (faq) {
    var used = [];
    faq.classList.add('faq--live');
    faq.querySelectorAll('summary').forEach(function (s) {
      // Best match first; a picture already used in this list is skipped, so none repeats.
      var free = topics.filter(function (x) { return used.indexOf(x[1]) < 0; });
      var t = free.find(function (x) { return x[0].test(s.textContent); }) || free.find(function (x) { return /wrench|cal|paper/.test(x[1]); }) || topics[0];
      used.push(t[1]);
      s.insertAdjacentHTML('afterbegin', '<span class="fq fq--' + t[1] + '" aria-hidden="true"><svg viewBox="0 0 24 24">' + t[2] + '</svg></span>');
      s.insertAdjacentHTML('beforeend', '<span class="fsw" aria-hidden="true"><i></i></span>');
    });
    // Above the heading: a question travels down the wire to an engineer and comes back answered.
    var head = faq.parentNode.querySelector('.section-head');
    if (head) head.insertAdjacentHTML('afterbegin', '<div class="ask" aria-hidden="true"><svg viewBox="0 0 280 104">' +
      '<path class="ask__wire" d="M84 46C112 46 112 78 140 78"/><path class="ask__spark" pathLength="100" d="M84 46C112 46 112 78 140 78"/>' +
      '<g class="ask__q"><path class="ask__bub" d="M22 14h48a10 10 0 0 1 10 10v28a10 10 0 0 1-10 10H40L28 73V62h-6a10 10 0 0 1-10-10V24a10 10 0 0 1 10-10z"/><path class="ask__mark" d="M39 32a7 7 0 1 1 10 6.500c-2.500 1.200-3 2.500-3 5"/><circle class="ask__dot" cx="46" cy="50" r="2"/></g>' +
      '<g class="ask__man"><path class="ask__body" d="M140 102c0-15 9-22 22-22s22 7 22 22z"/><path class="ask__vest" d="M153 82l4 20M171 82l-4 20"/><g class="ask__head"><circle class="ask__face" cx="162" cy="62" r="13"/><circle class="ask__dot" cx="157.500" cy="63" r="1.400"/><circle class="ask__dot" cx="166.500" cy="63" r="1.400"/><path class="ask__smile" d="M157.500 68q4.500 3.500 9 0"/><path class="ask__hat" d="M147 57a15 15 0 0 1 30 0z"/><path class="ask__brim" d="M144 57h36"/></g></g>' +
      '<g class="ask__a"><path class="ask__bub ask__bub--a" d="M206 10h48a10 10 0 0 1 10 10v24a10 10 0 0 1-10 10h-42l-14 10 2-14a10 10 0 0 1-4-6V20a10 10 0 0 1 10-10z"/><g class="ask__type"><circle cx="218" cy="32" r="3"/><circle cx="230" cy="32" r="3"/><circle cx="242" cy="32" r="3"/></g><path class="ask__tick" pathLength="100" d="M219 32l8 8 15-16"/></g></svg></div>');
  });
  var machines = document.querySelectorAll('.ask, .mc, .mc-art, .waves, .skyline, .cta-pipes, .contact-lines');
  if ('IntersectionObserver' in window) {
    var mio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { e.target.classList.toggle('is-live', e.isIntersecting); });
    }, { rootMargin: '60px' });
    machines.forEach(function (m) { mio.observe(m); });
  } else machines.forEach(function (m) { m.classList.add('is-live'); });

  // Glowing Effect: cards track the pointer so a coloured edge follows it.
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.querySelectorAll('.grid > .card, .prod-card, .product-tile').forEach(function (c) {
      c.classList.add('glow');
      c.addEventListener('pointermove', function (e) {
        var r = c.getBoundingClientRect();
        c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        c.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });
  }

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

  // Blueprint: turn a photo into white-on-navy line work by finding its edges. Runs once per photo.
  window.rtBlueprint = function (img, width) {
    try {
      var w = Math.min(width, img.naturalWidth), h = Math.round(w * img.naturalHeight / img.naturalWidth);
      if (!w || !h) return null;
      var c = document.createElement('canvas'); c.width = w; c.height = h;
      var x = c.getContext('2d', { willReadFrequently: true });
      x.imageSmoothingQuality = 'high'; x.drawImage(img, 0, 0, w, h);
      var s = x.getImageData(0, 0, w, h), p = s.data, n = w * h, g = new Float32Array(n), i, a, b;
      for (i = 0; i < n; i++) g[i] = p[i * 4] * .3 + p[i * 4 + 1] * .59 + p[i * 4 + 2] * .11;
      var step = Math.max(16, Math.round(w / 26));
      for (b = 0; b < h; b++) for (a = 0; a < w; a++) {
        i = b * w + a;
        var m = 0;
        if (a && b && a < w - 1 && b < h - 1) {
          var dx = g[i - w + 1] + 2 * g[i + 1] + g[i + w + 1] - g[i - w - 1] - 2 * g[i - 1] - g[i + w - 1];
          var dy = g[i + w - 1] + 2 * g[i + w] + g[i + w + 1] - g[i - w - 1] - 2 * g[i - w] - g[i - w + 1];
          m = Math.min(1, Math.max(0, (Math.sqrt(dx * dx + dy * dy) - 70) / 330));
        }
        if (a % step === 0 || b % step === 0) m = Math.max(m, .13);
        p[i * 4] = 11 + m * 190; p[i * 4 + 1] = 37 + m * 198; p[i * 4 + 2] = 84 + m * 171; p[i * 4 + 3] = 255;
      }
      x.putImageData(s, 0, 0);
      return c;
    } catch (e) { return null; }
  };

  if (reduce || !('IntersectionObserver' in window)) { document.documentElement.classList.remove('mo'); return; }
  var all = function (q) { return Array.prototype.slice.call(document.querySelectorAll(q)); };
  var clamp = function (n) { return Math.max(0, Math.min(1, n)); };

  // Water-meter digits: the figures on the About page roll into place.
  all('.stat strong').forEach(function (el) {
    var text = el.textContent.trim(); if (!/^\d+\+?$/.test(text)) return;
    el.setAttribute('role', 'img'); el.setAttribute('aria-label', text);
    el.innerHTML = text.split('').map(function (ch, k) {
      if (ch === '+') return '<span aria-hidden="true">+</span>';
      var out = ''; for (var d = 0; d <= 10 + +ch; d++) out += '<b>' + d % 10 + '</b>';
      return '<span class="reel" aria-hidden="true"><span class="reel__in" style="--n:' + (10 + +ch) + ';--k:' + k + '">' + out + '</span></span>';
    }).join('');
  });

  // Play once on arrival. Each kind of section has its own entrance in motion.css.
  var arrive = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('go'); arrive.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -12% 0px' });
  all('.industry, .card__media, .pill-cloud:not(.marquee), .logo-row, .stats, .faq, .skyline').forEach(function (el) { arrive.observe(el); });
  all('.pill-cloud:not(.marquee) > span, .logo-row > img, .faq > details, .product-tile').forEach(function (el) {
    el.style.setProperty('--i', Math.min(Array.prototype.indexOf.call(el.parentNode.children, el), 18));
  });

  // Scroll-driven motion: one shared loop, only for what is on screen.
  var pipe = document.createElement('div'); pipe.className = 'scroll-pipe'; pipe.setAttribute('aria-hidden', 'true');
  var header = document.getElementById('siteHeader'); if (header) header.appendChild(pipe);
  var items = [], queued = false;
  var add = function (q, fn) { all(q).forEach(function (el, k) { items.push({ el: el, fn: fn, k: k, img: el.querySelector(':scope > img') }); }); };
  // Photos drift slightly slower than the page, so they feel like windows.
  var drift = function (depth) { return function (it, r, vh) { if (it.img) it.img.style.translate = '0 ' + (((r.top + r.height / 2) / vh - .5) * -depth).toFixed(2) + '%'; }; };
  add('.card__media', drift(5));
  add('.industry', function (it, r, vh) { drift(it.k % 2 ? 6 : 12)(it, r, vh); });
  // Large photos open up from a smaller window as they come up the page.
  add('.split__media', function (it, r, vh) { it.el.style.setProperty('--open', clamp((vh * .95 - r.top) / (vh * .5)).toFixed(3)); });
  // The three steps: water runs along the pipe and lights each number it reaches.
  add('.steps', function (it, r, vh) {
    var p = clamp((vh * .8 - r.top) / (r.height * .7 + vh * .25)), s = it.el.querySelectorAll('.step');
    it.el.style.setProperty('--p', p.toFixed(3));
    s.forEach(function (x, k) { x.classList.toggle('is-lit', p > (k + .25) / s.length); });
  });
  add('.has-waves', function (it, r, vh) { it.el.style.setProperty('--w', clamp((vh - r.top) / Math.min(r.height, vh * 1.3)).toFixed(3)); });
  var paint = function () {
    queued = false;
    var vh = window.innerHeight, run = document.documentElement.scrollHeight - vh;
    var live = items.filter(function (it) { return it.on; }), rects = live.map(function (it) { return it.el.getBoundingClientRect(); });
    pipe.style.transform = 'scaleX(' + (run > 0 ? clamp(window.scrollY / run) : 0).toFixed(4) + ')';
    live.forEach(function (it, k) { it.fn(it, rects[k], vh); });
  };
  var ask = function () { if (!queued) { queued = true; requestAnimationFrame(paint); } };
  var onScreen = new IntersectionObserver(function (es) {
    es.forEach(function (e) { items.forEach(function (it) { if (it.el === e.target) it.on = e.isIntersecting; }); }); ask();
  }, { rootMargin: '120px' });
  items.forEach(function (it) { onScreen.observe(it.el); });
  window.addEventListener('scroll', ask, { passive: true }); window.addEventListener('resize', ask); ask();

  // Quote form: a pipe along the top fills as the needed answers are completed.
  all('.form-card').forEach(function (card) {
    var need = card.querySelectorAll('[required]'); if (!need.length) return;
    var bar = document.createElement('div'); bar.className = 'form-pipe'; bar.setAttribute('aria-hidden', 'true'); bar.innerHTML = '<i></i>';
    card.insertBefore(bar, card.firstChild);
    var fill = function () {
      var n = 0; need.forEach(function (f) { if (f.value.trim() && f.checkValidity()) n++; });
      bar.style.setProperty('--f', (n / need.length).toFixed(3)); bar.classList.toggle('is-full', n === need.length);
    };
    card.addEventListener('input', fill); card.addEventListener('change', fill); fill();
  });
})();
