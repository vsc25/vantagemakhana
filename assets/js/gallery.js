/* ==========================================================================
   VANTAGE MAKHANA — gallery.js
   Product Detail thumbnail switching + Lightbox2 init (PRD Section 2, Frontend).
   ========================================================================== */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    var mainImg = document.querySelector('.pd-gallery-main img');
    var thumbs = document.querySelectorAll('.pd-thumbs a');
    if (!mainImg || !thumbs.length) return;

    thumbs.forEach(function (thumb) {
      thumb.addEventListener('click', function (e) {
        e.preventDefault();
        var full = thumb.getAttribute('href');
        mainImg.setAttribute('src', full);
        thumbs.forEach(function (t) { t.classList.remove('active'); });
        thumb.classList.add('active');
      });
    });

    // Lightbox2 (CDN, SRI-hashed in <head>) auto-binds to rel="lightbox"
    // anchors — the thumbnail <a> tags already carry that attribute in HTML,
    // so no extra init call is required beyond the library's own auto-bind.
  });
})();
