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
    document.querySelectorAll('.grid > .card, .step').forEach(function (c) {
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
