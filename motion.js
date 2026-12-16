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
})();
