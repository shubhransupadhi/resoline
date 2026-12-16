# Homepage film (not on the website)

raj asked for it to be removed or kept hidden on 2026-12-17. This folder is never published. To bring it back, put the files in assets/video and add these pieces again.

## src/pages/index.html, before the products section

```html
  <section class="film" aria-labelledby="film-title">
    <div class="film__view">
      <img src="assets/video/plant-film.jpg" loading="lazy" decoding="async" width="1280" height="720" alt=""/>
      <video data-wide="assets/video/plant-film-1.mp4" data-tall="assets/video/plant-film-phone-1.mp4" muted loop playsinline preload="none" aria-hidden="true" tabindex="-1"></video>
      <div class="film__shade"></div>
      <button type="button" class="film__btn" aria-label="Pause the film" hidden></button>
      <div class="film__text"><div class="container">
        <h2 id="film-title" class="heading-2">Water, power and control. One team looks after it all.</h2>
        <ul class="film__list">
          <li class="is-now"><a href="environmental-solutions.html"><strong>Clean water</strong><span>Water and wastewater treatment</span></a></li>
          <li><a href="utility-systems.html"><strong>Pipes and pumps</strong><span>The utilities behind every process</span></a></li>
          <li><a href="electrical-utilities.html"><strong>Power</strong><span>Electrical and motor panels</span></a></li>
          <li><a href="automation.html"><strong>Control</strong><span>PLCs that run the machines</span></a></li>
          <li><a href="consultation.html"><strong>Care</strong><span>Audits, repairs and yearly maintenance</span></a></li>
        </ul>
      </div></div>
    </div>
  </section>

```n
## site.css

```css
/* ---------- Homepage film: opens from a window to the full screen, then the next section slides over it ---------- */
#main > section.film { position: relative; overflow: visible; color: #fff; background: var(--sky); }
.film__view { position: relative; height: 100vh; height: 100svh; min-height: 520px; overflow: hidden; background: var(--navy-2); }
.film__view video, .film__view > img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.film__view video { opacity: 0; transition: opacity .8s var(--ease); }
.film.is-ready video { opacity: 1; }
.film__shade { position: absolute; inset: 0; background: linear-gradient(180deg, rgba(9,26,56,.5), rgba(9,26,56,.1) 34%, rgba(9,26,56,.42) 56%, rgba(9,26,56,.94)), linear-gradient(90deg, rgba(9,26,56,.6), transparent 62%); }
.film__text { position: absolute; inset: auto 0 0; padding-bottom: calc(var(--s-500) + var(--lap)); }
.film h2 { color: #fff; max-width: 720px; }
.film__list { list-style: none; display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: var(--s-300); margin-top: var(--s-500); }
.film__list a { display: block; padding-top: var(--s-200); color: rgba(255,255,255,.8); text-decoration: none; font-size: 14px; line-height: 22px; position: relative; transition: color .4s var(--ease); }
.film__list a::before, .film__list a::after { content: ''; position: absolute; left: 0; top: 0; height: 3px; width: 100%; border-radius: 3px; background: rgba(255,255,255,.28); }
.film__list a::after { background: var(--green); transform: scaleX(var(--t, 0)); transform-origin: left; }
.film__list strong { display: block; font-size: 16px; line-height: 24px; font-weight: 600; color: inherit; }
.film__list a:hover, .film__list .is-now a { color: #fff; }
.film__btn { position: absolute; right: var(--s-300); top: 96px; width: 44px; height: 44px; border-radius: var(--r-full); border: 1px solid rgba(255,255,255,.4); background: rgba(9,26,56,.55); color: #fff; display: grid; place-items: center; cursor: pointer; }
.film__btn[hidden] { display: none; }
.film__btn svg { width: 18px; height: 18px; fill: currentColor; }
#main > .film + .section { position: relative; z-index: 1; margin-top: calc(var(--lap) * -1); border-radius: var(--lap) var(--lap) 0 0; }
.mo .film { height: 165vh; }
.mo .film__view { position: sticky; top: 0; clip-path: inset(calc((1 - var(--in, 1)) * 12%) calc((1 - var(--in, 1)) * 9%) round calc((1 - var(--in, 1)) * 32px)); }
@media (max-width: 768px) {
  .mo .film { height: 140vh; }
  .film__list { position: relative; gap: var(--s-75); margin-top: var(--s-300); padding-bottom: 56px; }
  .film__list a { position: static; height: 24px; padding: 0; }
  .film__list li { display: grid; }
  .film__list a::before, .film__list a::after { position: static; grid-area: 1 / 1; display: block; }
  .film__list a { display: grid; align-content: start; }
  .film__list strong, .film__list span { position: absolute; left: 0; right: 0; top: 16px; opacity: 0; transition: opacity .4s var(--ease); pointer-events: none; }
  .film__list span { top: 40px; }
  .film__list .is-now strong, .film__list .is-now span { opacity: 1; }
  .film__btn { right: var(--s-200); }
}
@media (max-height: 560px) { .film__view { min-height: 0; } .film__text { padding-bottom: var(--s-300); } .film h2 { font-size: 28px; line-height: 36px; } .film__list { margin-top: var(--s-200); } .film__list span { display: none; } .film__btn { top: 80px; } }
@media print { .film { display: none; } }
```n
## motion.js, before Glowing Effect

```js
  // Homepage film: fetched only when it is close, plays only while on screen, and can always be paused.
  var film = document.querySelector('.film');
  if (film && 'IntersectionObserver' in window) (function () {
    var v = film.querySelector('video'), btn = film.querySelector('.film__btn'), li = film.querySelectorAll('.film__list li');
    var saver = navigator.connection && navigator.connection.saveData, held = reduce || !!saver, seen = false, raf = 0;
    var icon = function () {
      btn.innerHTML = held ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>' : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
      btn.setAttribute('aria-label', held ? 'Play the film' : 'Pause the film');
    };
    // Each part of the film is 4 seconds long; the joins sit 0.4 s before the mark.
    var tick = function () {
      var t = (v.currentTime + .4) % 20, now = Math.floor(t / 4);
      li.forEach(function (x, k) { x.classList.toggle('is-now', k === now); x.style.setProperty('--t', k < now ? 1 : k === now ? ((t % 4) / 4).toFixed(3) : 0); });
      raf = v.paused ? 0 : requestAnimationFrame(tick);
    };
    var go = function () {
      if (held || !seen) { v.pause(); return; }
      if (!v.src) v.src = window.matchMedia('(max-width: 768px) and (orientation: portrait)').matches ? v.dataset.tall : v.dataset.wide;
      var p = v.play(); if (p) p.catch(function () { if (seen && !held && v.paused) { held = true; icon(); } });
    };
    v.muted = true;
    v.addEventListener('playing', function () { film.classList.add('is-ready'); if (!raf) tick(); });
    btn.addEventListener('click', function () { held = !held; icon(); go(); });
    icon(); btn.hidden = false;
    new IntersectionObserver(function (es) { seen = es[es.length - 1].isIntersecting; go(); }, { rootMargin: '200px' }).observe(film);
  })();
```n
## motion.js, before the has-waves line

```js
  // The film opens from a window to the full screen as it reaches the top.
  add('.film', function (it, r, vh) { it.el.style.setProperty('--in', clamp((vh * .85 - r.top) / (vh * .85)).toFixed(3)); });
```n