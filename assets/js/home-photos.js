/* Home: Photo buttons on "On the list this week". */
(function () {
  'use strict';
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-home-photo]');
    if (!b) return;
    var box = b.closest('.preview-card').querySelector('.c-photo');
    var open = b.getAttribute('aria-expanded') !== 'true';
    var im = box.querySelector('img');
    if (open && !im.getAttribute('src')) im.src = im.dataset.src;
    box.hidden = !open;
    b.setAttribute('aria-expanded', String(open));
  });
})();
