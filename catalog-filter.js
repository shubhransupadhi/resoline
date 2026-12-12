/* Products page: filter catalogue cards by category tab. */
(function () {
  'use strict';
  var tabs = document.querySelectorAll('#catalogTabs .cat-tab');
  tabs.forEach(function (tab) {
    tab.setAttribute('aria-pressed', tab.classList.contains('active') ? 'true' : 'false');
    tab.addEventListener('click', function () {
      tabs.forEach(function (t) { t.classList.remove('active'); t.setAttribute('aria-pressed', 'false'); });
      tab.classList.add('active');
      tab.setAttribute('aria-pressed', 'true');
      var cat = tab.getAttribute('data-cat');
      document.querySelectorAll('#catalogGrid .prod-card').forEach(function (card) {
        card.style.display = (cat === 'all' || card.getAttribute('data-cat') === cat) ? '' : 'none';
      });
    });
  });
})();
