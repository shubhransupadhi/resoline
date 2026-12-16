/* Resoline Techbis homepage: hero slideshow and product filters, carried over from the original site. */
(function () {
  'use strict';
  var box = document.getElementById('heroSlides'), ctl = document.getElementById('heroCtl');
  if (box && ctl) {
    var small = window.innerWidth <= 800 ? '-sm' : '';
    // Only wide, zoomed-out photos here: close-ups look unnatural stretched behind the headline. Slide 0 is the photo already in the page; the rest load one at a time, just before they are needed.
    var slides = [['', 'Water treatment plants'], ['photos/evaporator-plant' + small, 'Process plants and pipework'],
      ['photos/storage-tanks-aerial' + small, 'Storage tanks and level measurement'], ['photos/treatment-tanks-aerial' + small, 'Effluent treatment'], ['photos/stp-green-aerial' + small, 'Sewage treatment']];
    var caption = document.getElementById('heroCaption'), dots = document.getElementById('heroDots'), pause = document.getElementById('heroPause');
    var imgs = [], now = 0, timer = null;
    var paused = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var load = function (i) {
      if (!slides[i][0] || imgs[i]) return imgs[i];
      var im = new Image(); im.alt = ''; im.src = 'assets/' + slides[i][0] + '.jpg';
      box.appendChild(im); imgs[i] = im; return im;
    };
    var show = function (i) {
      var want = now = i, im = load(i);
      var paint = function () {
        if (want !== now) return;
        imgs.forEach(function (x, k) { if (x) x.classList.toggle('is-on', k === now); });
        caption.textContent = slides[now][1];
        Array.prototype.forEach.call(dots.children, function (d, k) { d.setAttribute('aria-current', String(k === now)); });
      };
      if (im && im.decode) im.decode().then(paint, paint); else paint();
    };
    var run = function () {
      clearInterval(timer);
      if (!paused) timer = setInterval(function () { if (!document.hidden) show((now + 1) % slides.length); }, 6000);
      pause.classList.toggle('is-paused', paused);
      pause.setAttribute('aria-label', paused ? 'Play slideshow' : 'Pause slideshow');
    };
    slides.forEach(function (s, i) {
      var b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', 'Show photo: ' + s[1]);
      b.setAttribute('aria-current', String(i === 0));
      b.addEventListener('click', function () { show(i); run(); }); dots.appendChild(b);
    });
    pause.addEventListener('click', function () { paused = !paused; run(); });
    ctl.hidden = false; run();
  }

  // Product filters: show one category at a time.
  var filters = document.getElementById('homeFilters'), row = document.getElementById('homeProducts');
  if (filters && row) {
    filters.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      filters.querySelectorAll('button').forEach(function (x) {
        x.classList.toggle('active', x === b); x.setAttribute('aria-pressed', String(x === b));
      });
      var f = b.getAttribute('data-filter');
      row.querySelectorAll('.product-tile').forEach(function (t) { t.hidden = f !== 'all' && t.getAttribute('data-cat') !== f; });
      row.scrollLeft = 0;
    });
  }
})();
