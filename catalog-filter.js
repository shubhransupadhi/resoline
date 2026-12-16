/* Products page: each product group has its own address (products#flow), heading, photo and list. */
(function () {
  'use strict';
  var tabs = document.querySelectorAll('#catalogTabs .cat-tab'), cards = document.querySelectorAll('#catalogGrid .prod-card');
  var banner = document.querySelector('.page-banner'), list = document.getElementById('equipment');
  if (!tabs.length || !banner || !list) return;
  var h1 = banner.querySelector('h1'), intro = banner.querySelector('.container > p'), img = banner.querySelector('.page-banner__img');
  var crumb = banner.querySelector('.page-banner__crumbs'), h2 = list.querySelector('h2'), sub = list.querySelector('.section-head p');
  var first = { h: h1.textContent, p: intro.textContent, img: img.getAttribute('src'), h2: h2.textContent, sub: sub.textContent, title: document.title, crumb: crumb.innerHTML };
  var groups = {
    automation: { h: 'Control systems', p: 'In simple words: the controllers, panels and screens that start, stop and watch over your machines.', img: 'io-modules', sub: 'From the controller inside the panel to the screen your operator touches.' },
    flow: { h: 'Flow meters', p: 'In simple words: meters that show how much water, steam, oil or gas is moving through a pipe.', img: 'evaporator-plant', sub: 'The right meter depends on what is in the pipe. Tell us, and we will recommend one.' },
    level: { h: 'Level sensors', p: 'In simple words: sensors that show how full a tank is, and can stop a pump before it overflows.', img: 'storage-tanks-aerial', sub: 'For water, chemicals and other liquids, with or without touching the contents.' },
    'pressure-temp': { h: 'Pressure and temperature', p: 'In simple words: gauges and sensors that warn you when something runs too hot or under too much pressure.', img: 'process-tower', sub: 'Dials to read at the pipe, and sensors that send the reading to a screen.' },
    power: { h: 'Drives, motors and power', p: 'In simple words: the motors that turn your machines, the drives that set their speed, and the supplies that keep controls powered.', img: 'mcc-switchgear', sub: 'Matched to each other, so the motor uses only the power it needs.' }
  };
  var show = function (cat, move) {
    var g = groups[cat], n = 0;
    if (!g) cat = 'all';
    tabs.forEach(function (t) { var on = t.getAttribute('data-cat') === cat; t.classList.toggle('active', on); t.setAttribute('aria-pressed', String(on)); });
    cards.forEach(function (c) { var on = !g || c.getAttribute('data-cat') === cat; c.style.display = on ? '' : 'none'; if (on) n++; });
    h1.textContent = g ? g.h : first.h; intro.textContent = g ? g.p : first.p;
    img.srcset = ''; img.src = g ? 'assets/photos/' + g.img + '.jpg' : first.img;
    h2.textContent = g ? n + ' products to choose from' : first.h2; sub.textContent = g ? g.sub : first.sub;
    document.title = g ? g.h + ' | Resoline Techbis' : first.title;
    crumb.innerHTML = first.crumb;
    if (g) { var last = crumb.lastElementChild, a = document.createElement('a'), s = document.createElement('span'), here = document.createElement('span'); a.href = '#all'; a.textContent = 'Products'; s.textContent = '/'; here.textContent = g.h; last.replaceWith(a, s, here); }
    if (move) window.scrollTo({ top: 0, behavior: 'instant' });
  };
  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      var cat = tab.getAttribute('data-cat');
      history.replaceState(null, '', '#' + cat); show(cat, false);
    });
  });
  // Links in the header menu, and the browser's back button.
  var fromAddress = function () { return location.hash.slice(1); };
  window.addEventListener('hashchange', function () { var c = fromAddress(); if (groups[c] || c === 'all') show(c, true); });
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href*="#"]');
    if (a && a.hash && a.hash === location.hash && a.pathname === location.pathname && (groups[a.hash.slice(1)] || a.hash === '#all')) show(a.hash.slice(1), true);
  });
  if (groups[fromAddress()]) show(fromAddress(), false);
})();