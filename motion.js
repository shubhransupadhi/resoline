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
  var machines = document.querySelectorAll('.mc, .mc-art');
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

  // Small photo frames: each photo is built from its own blueprint, then scanned every few seconds.
  if (!reduce && 'IntersectionObserver' in window) {
    var frames = document.querySelectorAll('.card__media > img, .split__media > img, .prod-card__img-wrap > img, .product-tile > img, .industry > img, .photo-strip figure > img');
    var hand = window.matchMedia('(max-width: 800px) and (hover: none)').matches;
    var queue = [], busy = false;
    var work = function () {
      var job = queue.shift(); if (!job) { busy = false; return; }
      busy = true; job(); setTimeout(work, 16);
    };
    var seen = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var f = e.target; f.classList.toggle('is-off', !e.isIntersecting);
        if (hand) { if (e.isIntersecting && f.ready && !f.started) follow(f); return; }
        if (e.isIntersecting && e.intersectionRatio >= .3 && !f.started && f.ready) begin(f);
      });
    }, { threshold: [0, .3] });
    var begin = function (f) {
      f.started = true; f.classList.add('is-in');
      f.querySelector('.fx__scan').addEventListener('animationend', function () {
        f.style.setProperty('--d', (2 + Math.random() * 5).toFixed(1) + 's');
        f.classList.remove('is-in'); f.classList.add('is-loop');
      }, { once: true });
    };
    // Phones: the line follows the scroll, so the visitor's own thumb turns the drawing into the photo.
    var held = [], ticking = false, rest = null;
    var place = function (f, p) {
      f.p = p;
      f.box.style.transform = 'translateY(' + p * 101 + '%)'; f.box.firstChild.style.transform = 'translateY(' + -p * 101 + '%)';
    };
    var finish = function (f) {
      held.splice(held.indexOf(f), 1); f.classList.add('is-glide'); place(f, 1);
      setTimeout(function () {
        f.classList.remove('is-glide'); f.box.style.transform = f.box.firstChild.style.transform = '';
        f.style.setProperty('--d', (1 + Math.random() * 4).toFixed(1) + 's'); f.classList.add('is-loop');
      }, 850);
    };
    var track = function () {
      ticking = false; var vh = window.innerHeight;
      held.slice().forEach(function (f) {
        var r = f.getBoundingClientRect(), p = (vh * .88 - r.top) / (vh * .5);
        if (p >= 1) finish(f); else if (p > f.p) place(f, p);
      });
      // When the thumb rests, any photo already on its way completes itself.
      clearTimeout(rest);
      rest = setTimeout(function () { held.slice().forEach(function (f) { if (f.p > .12) finish(f); }); }, 900);
    };
    var follow = function (f) { f.started = true; held.push(f); place(f, 0); track(); };
    if (hand) window.addEventListener('scroll', function () { if (!ticking && held.length) { ticking = true; requestAnimationFrame(track); } }, { passive: true });
    var near = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var f = e.target, img = f.querySelector('img'); near.unobserve(f);
        var make = function () {
          queue.push(function () {
            var c = window.rtBlueprint(img, 420); if (!c) return;
            var box = document.createElement('div'); box.className = 'fx__scan'; box.setAttribute('aria-hidden', 'true');
            box.appendChild(c); f.appendChild(box); f.box = box; f.ready = true; if (hand) f.classList.add('fx--hand');
            f.style.setProperty('--d', ((f.order % 3) * .18).toFixed(2) + 's');
            seen.observe(f);
          });
          if (!busy) work();
        };
        if (img.complete && img.naturalWidth) make(); else img.addEventListener('load', make, { once: true });
      });
    }, { rootMargin: '500px' });
    frames.forEach(function (img, i) {
      var f = document.createElement('div'); f.className = 'fx is-off'; f.order = i;
      img.parentNode.insertBefore(f, img); f.appendChild(img); near.observe(f);
    });
  }})();
