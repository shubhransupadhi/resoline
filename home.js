/* Resoline Techbis homepage: hero slideshow and product filters, carried over from the original site. */
(function () {
  'use strict';
  var stage = document.getElementById('heroStage'), ctl = document.getElementById('heroCtl');
  if (stage && ctl) {
    var root = document.documentElement, small = window.innerWidth <= 800;
    // Upright phones get their own scene: a clear picture above the text, zoomed to the busiest equipment.
    var phone = window.matchMedia('(max-width: 800px) and (orientation: portrait)');
    var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Moving drawings laid exactly over the real equipment in each photo. Units are pixels of the 1440 px wide photo.
    var wake = [10, 20, 30, 40, 52].map(function (d) {
      var r = -d * Math.PI / 180;
      return '<path d="M0 0L1 0A1 1 0 0 0 ' + Math.cos(r).toFixed(3) + ' ' + Math.sin(r).toFixed(3) + 'Z"/>';
    }).join('');
    var ring = function (x, y, rx, ry, d) { return '<ellipse class="ring" pathLength="1" cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" style="--d:' + (d || 0) + 's"/>'; };
    var rip = function (x, y, rx, ry, d) { return '<ellipse class="rip" cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" style="--d:' + d + 's"/>'; };
    var tank = function (x, y, rx, ry, t, d) {
      return ring(x, y, rx, ry, d) + '<g transform="translate(' + x + ' ' + y + ') scale(' + rx + ' ' + ry + ')"><g class="arm" style="--t:' + t + 's">' + wake + '<line x2="1" y2="0"/></g></g>';
    };
    var pipe = function (d, t) { return '<path class="pipe" d="' + d + '"/><path class="flow" d="' + d + '" style="--t:' + (t || 1.2) + 's"/>'; };
    var level = function (x, w, top, bottom, t) {
      return '<path class="band" d="M' + x + ' ' + bottom + 'q' + w / 2 + ' -14 ' + w + ' 0v-26q' + -w / 2 + ' -14 ' + -w + ' 0z" style="--h:' + (top - bottom) + 'px;--t:' + t + 's"/>';
    };
    var slides = [
      { name: 'water-treatment-aerial', text: 'Water treatment plants', h: 959, focus: [1010, 540, 640], art: function () {
        return pipe('M0 178L130 135L410 52L600 22L820 10') + pipe('M555 187L728 272') + pipe('M1052 384L1256 548') + pipe('M820 487L1000 685') +
          tank(556, 195, 104, 60, 16, 0) + tank(727, 280, 116, 70, 13, .15) + tank(1051, 386, 119, 79, 15, .3) + tank(820, 492, 130, 92, 12, .45) + tank(1256, 555, 142, 104, 17, .6) + tank(1003, 690, 146, 124, 14, .75) +
          [[347, 347], [425, 465], [520, 612], [642, 798], [205, 560], [283, 730]].map(function (p, i) { return rip(p[0], p[1], 95, 62, i * .7); }).join('');
      } },
      { name: 'evaporator-plant', text: 'Process plants and pipework', h: 960, focus: [770, 420, 700], art: function () {
        return pipe('M340 290Q350 262 385 268L475 325') + pipe('M535 215Q560 205 590 230L690 290') + pipe('M730 180Q755 145 800 155L895 265') + pipe('M962 130V110Q965 78 1002 78Q1038 80 1038 115V160') +
          pipe('M112 770V690Q112 640 170 638') + pipe('M383 730V645Q385 602 430 602L500 628') + pipe('M530 710V600Q535 562 570 562L690 615') + pipe('M630 690V585Q632 548 662 552L755 598') + pipe('M925 645V610Q930 584 950 592L982 650') +
          level(295, 136, 345, 570, 5) + level(474, 142, 290, 575, 6.2) + level(690, 142, 235, 560, 5.6) + level(903, 193, 215, 610, 7);
      } },
      { name: 'storage-tanks-aerial', text: 'Storage tanks and level measurement', h: 963, focus: [1010, 440, 680], art: function () {
        return pipe('M5 110L75 260L180 350L265 450L790 958') + pipe('M1440 62H905L890 95H735L640 145L320 245L190 330') + pipe('M1082 95V415') + pipe('M725 185H1220') + pipe('M790 515V440H1187V515') +
          tank(733, 277, 75, 75, 12, 0) + tank(980, 277, 67, 66, 14, .15) + tank(1226, 273, 70, 67, 11, .3) + tank(811, 635, 104, 109, 15, .45) + tank(1226, 628, 105, 109, 13, .6) +
          tank(317, 386, 46, 44, 10, .2) + tank(405, 473, 43, 42, 12, .35) + tank(577, 500, 44, 43, 11, .5);
      } },
      { name: 'treatment-tanks-aerial', text: 'Effluent treatment', h: 974, focus: [1043, 350, 760], art: function () {
        // The mask keeps the moving water underneath the two bridges.
        return '<mask id="plBridge" maskUnits="userSpaceOnUse" x="0" y="0" width="1440" height="974"><path fill="#fff" stroke="none" d="M0 0H1440V974H0z"/><path fill="#000" stroke="none" d="M312 805L742 480L815 490L818 545L395 895L312 860zM888 370L1125 183L1178 190L1182 240L960 408L880 408z"/></mask>' +
          '<g mask="url(#plBridge)">' + tank(590, 731, 430, 168, 20, 0) + ring(588, 722, 160, 58, .5) + tank(1043, 341, 321, 91, 17, .3) + ring(1040, 340, 113, 36, .7) +
          [0, 1.5, 3].map(function (d) { return rip(590, 731, 430, 168, d) + rip(1043, 341, 321, 91, d + .6); }).join('') + '</g>';
      } },
      { name: 'stp-green-aerial', text: 'Sewage treatment', h: 1080, focus: [625, 610, 560], art: function () {
        return tank(535, 533, 98, 96, 14, 0) + tank(726, 546, 74, 72, 11, .2) + tank(732, 687, 73, 71, 12, .4) + tank(292, 557, 38, 36, 9, .3) + tank(295, 638, 38, 36, 10, .5) + tank(607, 856, 34, 34, 8, .6) + tank(686, 855, 34, 34, 9, .7);
      } }
    ];

    var caption = document.getElementById('heroCaption'), dots = document.getElementById('heroDots'), pause = document.getElementById('heroPause');
    var now = 0, timer = null, live = null, paused = still;
    slides[0].el = stage.firstElementChild;

    var layer = function (cls, child) {
      var o = document.createElement('div'), n = document.createElement('div');
      o.className = cls; n.className = 'hs__in'; if (child) n.appendChild(child); o.appendChild(n); return o;
    };
    // Add the blueprint, the light line and the moving drawing to a slide whose photo has loaded.
    var dress = function (s) {
      if (s.dressed || still) return; s.dressed = true;
      var img = s.el.querySelector('img'), c = window.rtBlueprint && window.rtBlueprint(img, small ? 900 : 1100);
      if (c) s.el.insertBefore(layer('hs__draft', c), s.el.firstChild);
      s.drawn = !!c;
      img.insertAdjacentHTML('afterend', '<svg class="plant" viewBox="0 0 1440 ' + s.h + '" preserveAspectRatio="xMidYMid slice">' + s.art() + '</svg>');
      var line = document.createElement('div'); line.className = 'hs__line'; s.el.appendChild(line);
      frame(s);
    };
    // Phones: size the photo, its blueprint and its moving drawing together, so the chosen equipment fills the scene.
    var frame = function (s) {
      if (!s.el) return;
      var W = stage.clientWidth, H = stage.clientHeight, on = phone.matches && W && H;
      var k = on && Math.max(W / s.focus[2], H / s.h), w = 1440 * k, h = s.h * k;
      var left = Math.min(0, Math.max(W - w, W / 2 - s.focus[0] * k)), top = Math.min(0, Math.max(H - h, H / 2 - s.focus[1] * k));
      s.el.querySelectorAll('.hs__in > *').forEach(function (n) {
        n.style.cssText = on ? 'width:' + w + 'px;height:' + h + 'px;left:' + left + 'px;top:' + top + 'px;right:auto;bottom:auto;max-width:none' : '';
      });
    };
    var load = function (s) {
      if (!s.el) {
        var img = new Image(); img.alt = ''; img.src = 'assets/photos/' + s.name + (small && !phone.matches ? '-sm' : '') + '.jpg';
        s.el = document.createElement('div'); s.el.className = 'hs';
        s.el.appendChild(layer('hs__photo', img)); stage.appendChild(s.el);
      }
      var im = s.el.querySelector('img');
      return (im.decode ? im.decode() : Promise.resolve()).then(function () { dress(s); });
    };
    var wake2 = function (s, ms) { clearTimeout(live); live = setTimeout(function () { s.el.classList.add('is-live'); }, ms); };

    var show = function (i) {
      if (i === now) return;
      var s = slides[i], old = slides[now]; now = i;
      Array.prototype.forEach.call(dots.children, function (d, k) { d.setAttribute('aria-current', String(k === i)); });
      caption.textContent = s.text;
      var go = function () {
        if (slides[now] !== s) return;
        slides.forEach(function (x) { if (x.el && x !== s) x.el.className = 'hs' + (x === old ? ' is-under' + (x.el.classList.contains('is-live') ? ' is-live' : '') : ''); });
        s.el.className = 'hs is-on' + (s.drawn ? ' is-wipe' : '');
        wake2(s, s.drawn ? 2700 : 200);
        setTimeout(function () { if (slides[now] === s && old.el) old.el.className = 'hs'; }, 3100);
      };
      load(s).then(go, go);
    };
    var run = function () {
      clearInterval(timer);
      if (!paused) timer = setInterval(function () { if (!document.hidden && !stage.classList.contains('is-off')) show((now + 1) % slides.length); }, 10000);
      stage.classList.toggle('is-still', paused);
      pause.classList.toggle('is-paused', paused);
      pause.setAttribute('aria-label', paused ? 'Play slideshow' : 'Pause slideshow');
    };
    slides.forEach(function (s, i) {
      var b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', 'Show photo: ' + s.text);
      b.setAttribute('aria-current', String(i === 0));
      b.addEventListener('click', function () { paused = still; run(); show(i); }); dots.appendChild(b);
    });
    pause.addEventListener('click', function () { paused = !paused; run(); });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { stage.classList.toggle('is-off', !es[0].isIntersecting); }).observe(stage);
    ctl.hidden = false; run();

    frame(slides[0]);
    window.addEventListener('resize', function () { slides.forEach(frame); });
    // Swipe left or right over the hero to change the photo.
    var sx = 0, sy = 0, hero = stage.parentNode;
    hero.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    hero.addEventListener('touchend', function (e) {
      var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
      run(); show((now + (dx < 0 ? 1 : slides.length - 1)) % slides.length);
    }, { passive: true });

    // First photo: behind the opening animation it waits as a blueprint, then the plant is built in front of the visitor.
    var first = slides[0];
    load(first).then(function () {
      if (still || now !== 0) return;
      if (!first.drawn || !root.classList.contains('intro-on')) { wake2(first, 300); return; }
      first.el.classList.add('is-draft');
      var mo = new MutationObserver(function () {
        if (root.classList.contains('intro-on')) return; mo.disconnect();
        setTimeout(function () { if (now !== 0) return; first.el.classList.remove('is-draft'); first.el.classList.add('is-build'); wake2(first, 1800); }, 900);
      });
      mo.observe(root, { attributes: true, attributeFilter: ['class'] });
    }, function () {});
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
