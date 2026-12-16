/* Resoline Techbis homepage: hero slideshow and plant viewer, carried over from the original site. */
(function () {
  'use strict';
  var box = document.getElementById('heroSlides'), ctl = document.getElementById('heroCtl');
  if (box && ctl) {
    var small = window.innerWidth <= 800 ? '-sm' : '';
    // Slide 0 is the photo already in the page; the rest load one at a time, just before they are needed.
    var slides = [['', 'Water treatment plants'], ['photos/io-modules' + small, 'PLC control panels'], ['scada', 'Central monitoring (SCADA)'],
      ['photos/mcc-lineup' + small, 'Motor control panels'], ['photos/evaporator-plant' + small, 'Pumps, pipework and utilities'], ['photos/water-testing' + small, 'Testing and maintenance']];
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

  var viewer = document.getElementById('plantViewer');
  if (viewer) {
    var tabs = Array.prototype.slice.call(viewer.querySelectorAll('[role="tab"]'));
    var pick = function (i, focus) {
      tabs.forEach(function (t, k) {
        t.setAttribute('aria-selected', String(k === i)); t.tabIndex = k === i ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).classList.toggle('is-active', k === i);
      });
      if (focus) tabs[i].focus();
    };
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { pick(i); });
      t.addEventListener('keydown', function (e) {
        var d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
        if (d) { e.preventDefault(); pick((i + d + tabs.length) % tabs.length, true); }
      });
    });
  }
})();
