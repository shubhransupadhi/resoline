/* Resoline Techbis: phone version. Bottom menu, sheets that slide up, and folding of long content.
   Everything added here carries the class m-only, so computers never show it. */
(function () {
  'use strict';
  var phone = window.matchMedia('(max-width: 768px)');
  var make = function (tag, cls, text) {
    var e = document.createElement(tag); e.className = cls + ' m-only'; if (text) e.textContent = text;
    if (tag === 'button') e.type = 'button'; return e;
  };
  var show = function (d) { if (d.showModal) { if (!d.open) d.showModal(); } else d.setAttribute('open', ''); d.scrollTop = 0; };
  var hide = function (d) { if (d.close) d.close(); else d.removeAttribute('open'); };

  // A sheet closes with its button, a tap outside, a link inside, or by pulling its top edge down.
  var wire = function (d) {
    d.addEventListener('click', function (e) { if (e.target === d || e.target.closest('a, button')) hide(d); });
    var bar = d.querySelector('.msheet__bar'), y = 0;
    bar.addEventListener('touchstart', function (e) { y = e.touches[0].clientY; }, { passive: true });
    bar.addEventListener('touchmove', function (e) { d.style.transform = 'translateY(' + Math.max(0, e.touches[0].clientY - y) + 'px)'; }, { passive: true });
    var drop = function (e) { var far = e.changedTouches[0].clientY - y > 80; d.style.transform = ''; if (far) hide(d); };
    bar.addEventListener('touchend', drop); bar.addEventListener('touchcancel', function () { d.style.transform = ''; });
  };

  var menu = document.getElementById('mMenu'), open = document.getElementById('mMenuOpen');
  if (menu && open) { wire(menu); open.addEventListener('click', function () { show(menu); }); }

  // Equipment and product cards: the list shows picture and name, a tap opens the rest.
  var cards = document.querySelectorAll('#equipment article.card, .prod-card');
  if (cards.length) {
    var sheet = make('dialog', 'msheet mdetail'), body = document.createElement('div');
    sheet.innerHTML = '<div class="msheet__bar"><i></i></div>';
    var x = menu.querySelector('.msheet__x').cloneNode(true); x.setAttribute('aria-label', 'Close details');
    sheet.firstChild.appendChild(x); sheet.appendChild(body); document.body.appendChild(sheet); wire(sheet);
    cards.forEach(function (c) {
      var h = c.querySelector('h3'), b = make('button', 'mopen'); if (!h) return;
      b.setAttribute('aria-haspopup', 'dialog'); b.setAttribute('aria-label', h.textContent.trim() + ', show details');
      b.addEventListener('click', function () {
        body.textContent = '';
        c.querySelectorAll('.card__media, .prod-card__img-wrap, .tag, .prod-card__tag, h3, :scope > p, .prod-card__desc, .prod-card__specs, .card__actions, .prod-card__actions').forEach(function (n) {
          body.appendChild(n.cloneNode(true));
        });
        body.querySelectorAll('button.card__btn').forEach(function (n) { n.textContent = 'Photos and specifications'; });
        sheet.setAttribute('aria-label', h.textContent.trim());
        show(sheet);
      });
      c.appendChild(b);
    });
  }

  // Cards without buttons (About page) sit side by side.
  document.querySelectorAll('.grid > .card > .card__live--in').forEach(function (n) { n.closest('.grid').classList.add('about-swipe'); });

  // Questions: four first.
  document.querySelectorAll('.faq').forEach(function (f) {
    var n = f.querySelectorAll('details').length; if (n < 6) return;
    var b = make('button', 'mmore', 'Show all ' + n + ' questions');
    f.classList.add('faq--short'); f.parentNode.insertBefore(b, f.nextSibling);
    b.addEventListener('click', function () { f.classList.remove('faq--short'); b.remove(); f.querySelectorAll('summary')[4].focus({ preventScroll: true }); });
  });

  // Quote form: only what is needed, with the optional boxes one tap away.
  var form = document.getElementById('contactForm'), send = document.getElementById('contactSubmit');
  if (form && send) {
    ['contactCompany', 'contactScope'].forEach(function (id) { var el = document.getElementById(id); if (el) el.closest('.field').classList.add('m-opt'); });
    var add = make('button', 'madd', '+ Add company and details (optional)');
    send.parentNode.insertBefore(add, send);
    add.addEventListener('click', function () { form.classList.add('is-full'); document.getElementById('contactScope').focus(); });
  }

  // Long paragraphs: first three lines, then "Read more".
  var fold = function () {
    if (!phone.matches) return;
    document.querySelectorAll('.page-banner .container > p, #main .split > div > p:not(.m-only, .d-only)').forEach(function (p) {
      if (p.dataset.fold) return;
      p.classList.add('mclamp');
      if (p.scrollHeight <= p.clientHeight + 4) { p.classList.remove('mclamp'); return; }
      p.dataset.fold = '1';
      var b = make('button', 'mread', 'Read more'); b.setAttribute('aria-expanded', 'false');
      b.addEventListener('click', function () { var cut = p.classList.toggle('mclamp'); b.textContent = cut ? 'Read more' : 'Read less'; b.setAttribute('aria-expanded', String(!cut)); });
      p.parentNode.insertBefore(b, p.nextSibling);
    });
  };
  document.addEventListener('DOMContentLoaded', function () {
    fold();
    // Products page: bring the chosen type into view.
    var tabs = document.getElementById('catalogTabs'), on = tabs && tabs.querySelector('.active');
    if (on && phone.matches) tabs.scrollLeft = on.offsetLeft - tabs.offsetLeft - 16;
    // Reviews stop moving by themselves on phones, so the second copy used for the endless loop is not needed.
    var track = document.getElementById('reviewsRiverTrack');
    if (track && phone.matches) Array.prototype.slice.call(track.children, track.children.length / 2).forEach(function (n) { n.remove(); });
  });
  if (phone.addEventListener) phone.addEventListener('change', fold);

  // ---------- Motion made only for phones (styles at the end of mobile.css) ----------
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Bottom bar: the drop starts where the visitor was and rolls to the current page.
  var tabs = document.querySelector('.mtab');
  if (tabs) {
    var at = Array.prototype.findIndex.call(tabs.children, function (n) { return n.hasAttribute('aria-current'); });
    if (at >= 0) {
      var was = at; try { was = sessionStorage.getItem('rt-tab') || at; sessionStorage.setItem('rt-tab', at); } catch (e) {}
      var drop = document.createElement('i'); drop.className = 'mtab__drop'; drop.setAttribute('aria-hidden', 'true');
      drop.style.setProperty('--from', +was); drop.style.setProperty('--to', at); tabs.appendChild(drop);
    }
  }

  // Swipe rows: a box on a conveyor, a delivery truck and a drop in a pipe follow the finger.
  var art = {
    box: '<svg class="bed" preserveAspectRatio="none"><path d="M2 35h4000"/><path class="road" d="M2 42h4000"/></svg><svg class="go" viewBox="0 0 48 32"><rect class="paint" x="9" y="6" width="30" height="25" rx="4" fill="#76B82A"/><path d="M9 14h30M21 6v8h6V6M13 31h22a4 4 0 0 0 4-4V10a4 4 0 0 0-4-4H13a4 4 0 0 0-4 4v17a4 4 0 0 0 4 4z"/></svg>',
    truck: '<svg class="bed"><path class="road" d="M2 39h4000"/></svg><svg class="go" viewBox="0 0 48 32"><path class="paint" fill="#F59E0B" d="M2 5h27v20H2z"/><path d="M2 5h27v20H2zM29 11h9l7 7v7H29z"/><g class="roll"><circle cx="12" cy="27" r="5" fill="#fff"/><path d="M12 24v6"/></g><g class="roll"><circle cx="37" cy="27" r="5" fill="#fff"/><path d="M37 24v6"/></g></svg>',
    drop: '<svg class="go" viewBox="0 0 48 32"><path class="paint" fill="#29ABE2" d="M24 2s9 10 9 17a9 9 0 0 1-18 0c0-7 9-17 9-17z"/><path d="M24 2s9 10 9 17a9 9 0 0 1-18 0c0-7 9-17 9-17zM19 20a5 5 0 0 0 4 4"/></svg>'
  };
  var ride = function (row, cls, html) {
    if (!row) return;
    var r = make('div', cls), busy = false; r.setAttribute('aria-hidden', 'true'); r.innerHTML = html;
    row.parentNode.insertBefore(r, row.nextSibling);
    var move = function () {
      busy = false; var run = row.scrollWidth - row.clientWidth, s = run > 4 ? Math.max(0, Math.min(1, row.scrollLeft / run)) : 0;
      r.style.setProperty('--s', s.toFixed(4)); r.style.setProperty('--w', r.clientWidth + 'px');
    };
    var ask = function () { if (!busy) { busy = true; requestAnimationFrame(move); } };
    row.addEventListener('scroll', ask, { passive: true }); window.addEventListener('resize', ask);
    row.addEventListener('click', ask); window.addEventListener('load', ask); ask();
  };
  ride(document.getElementById('homeProducts'), 'mride', art.box);
  ride(document.querySelector('.industry-grid'), 'mride', art.truck);
  ride(document.getElementById('reviewsRiver'), 'mride mride--pipe', art.drop);

  if (still) return;
  document.querySelectorAll('#mMenu .mlinks a').forEach(function (a, i) { a.style.setProperty('--i', i); });

  // Service tiles fill like tanks when they come into view.
  var tiles = document.querySelectorAll('#services a.card');
  if (tiles.length && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-full'); io.unobserve(e.target); } }); }, { threshold: .25 });
    tiles.forEach(function (c, i) {
      c.insertAdjacentHTML('beforeend', '<span class="mfill m-only" aria-hidden="true"><svg viewBox="0 0 400 14" preserveAspectRatio="none"><path d="M0 14V7q25-9 50 0t50 0 50 0 50 0 50 0 50 0 50 0 50 0V14z"/></svg></span>');
      c.style.setProperty('--i', i % 2 + Math.floor(i / 2)); io.observe(c);
    });
  }

  // Water rings where the finger lands.
  document.addEventListener('pointerdown', function (e) {
    if (!phone.matches || e.pointerType === 'mouse') return;
    var t = e.target.closest('a.card, .mlinks a, .mquick a, .btn, .card, .prod-card, .product-tile, .industry, .mmore'); if (!t) return;
    var b = t.getBoundingClientRect(), cs = getComputedStyle(t), r = document.createElement('span');
    if (cs.position === 'static') t.style.position = 'relative'; if (cs.overflow === 'visible') t.style.overflow = 'hidden';
    r.className = 'mrip'; r.setAttribute('aria-hidden', 'true'); r.innerHTML = '<i></i><i></i>';
    r.style.left = e.clientX - b.left + 'px'; r.style.top = e.clientY - b.top + 'px';
    t.appendChild(r); setTimeout(function () { r.remove(); }, 1000);
  }, { passive: true });
})();
