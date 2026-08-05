/* ==========================================================================
   VANTAGE MAKHANA — main.js
   Site-wide chrome: pill nav scroll-lift + mobile dropdown menu toggle,
   AOS (Animate On Scroll) init/refresh, scroll-to-top, toast helper, accordion.
   No inline event handlers anywhere — all binding done here (see PRD 4.4).
   ========================================================================== */
(function () {
  'use strict';

  /* ---------- AOS (Animate On Scroll) ---------- */
  // Real AOS library (not a hand-rolled observer) so every data-aos element
  // gets its proper eased, duration-matched animation. VantageObserveReveals
  // is kept as a thin wrapper so page scripts that render cards dynamically
  // (shop/product/cart/home) can tell AOS to pick up the new elements.
  if (window.AOS) {
    AOS.init({
      duration: 650,
      easing: 'ease-out-cubic',
      once: true,
      offset: 60,
      mirror: false
    });
  }
  window.VantageObserveReveals = function () {
    if (window.AOS) AOS.refreshHard();
  };

  /* ---------- Pill navbar: scroll-lift + mobile toggle ---------- */
  var pillNav = document.querySelector('.pill-nav');
  var navToggle = document.querySelector('.nav-toggle');
  var pillLinks = document.querySelector('.pill-links');

  function onScrollNav() {
    if (!pillNav) return;
    if (window.scrollY > 80) {
      pillNav.classList.add('scrolled');
    } else {
      pillNav.classList.remove('scrolled');
    }
  }
  window.addEventListener('scroll', onScrollNav, { passive: true });
  onScrollNav();

  // Dropdown menu anchored under the pill (not a full-screen takeover), so
  // just toggle the class — no scroll lock, no blur-timing workaround
  // needed: .pill-links is position:absolute against .pill-nav and has its
  // own backdrop-filter, so it's unaffected by .pill-nav's blur.
  function openMobileNav() {
    pillNav.classList.add('mobile-open');
    navToggle.setAttribute('aria-expanded', 'true');
  }

  function closeMobileNav() {
    pillNav.classList.remove('mobile-open');
    navToggle.setAttribute('aria-expanded', 'false');
  }

  if (navToggle && pillNav && pillLinks) {
    navToggle.addEventListener('click', function () {
      var expanded = navToggle.getAttribute('aria-expanded') === 'true';
      expanded ? closeMobileNav() : openMobileNav();
    });

    // Esc closes it too
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && pillNav.classList.contains('mobile-open')) closeMobileNav();
    });

    // Click outside the dropdown closes it (standard dropdown behavior,
    // wasn't needed back when this was a full-screen takeover)
    document.addEventListener('click', function (e) {
      if (pillNav.classList.contains('mobile-open') && !pillNav.contains(e.target)) {
        closeMobileNav();
      }
    });

    // Close mobile menu after a nav link is clicked
    document.querySelectorAll('.pill-links a').forEach(function (link) {
      link.addEventListener('click', closeMobileNav);
    });

    // If the viewport is resized/rotated past the mobile breakpoint while
    // the full-screen menu happens to be open, close it — otherwise it'd be
    // stuck open with a desktop-width layout underneath.
    window.addEventListener('resize', function () {
      if (window.innerWidth > 860 && pillNav.classList.contains('mobile-open')) {
        closeMobileNav();
      }
    });
  }

  /* ---------- Nav search: icon toggle + submit ---------- */
  var navSearchBtn = document.querySelector('.nav-search-btn');
  var navSearchBar = document.querySelector('.nav-search-bar');
  var navSearchInput = document.querySelector('.nav-search-input');
  var navSearchForm = document.querySelector('.nav-search-form');
  var navSearchClose = document.querySelector('.nav-search-close');

  function openNavSearch() {
    navSearchBar.classList.add('open');
    navSearchBtn.setAttribute('aria-expanded', 'true');
    setTimeout(function () {
      navSearchInput.focus();
      if (navSearchInput.value.trim()) {
        navSearchInput.dispatchEvent(new Event('input'));
      }
    }, 150);
  }
  function closeNavSearch() {
    navSearchBar.classList.remove('open');
    navSearchBtn.setAttribute('aria-expanded', 'false');
    var suggBoxEl = document.getElementById('navSearchSuggestions');
    if (suggBoxEl) { suggBoxEl.classList.remove('open'); suggBoxEl.innerHTML = ''; }
  }

  if (navSearchBtn && navSearchBar && navSearchForm && navSearchInput) {
    // Prefill from ?q= if present (e.g. after landing on shop.html from a search)
    var qParam = new URLSearchParams(window.location.search).get('q');
    if (qParam) navSearchInput.value = qParam;

    /* ---- Live suggestions (product name match-as-you-type) ---- */
    var suggBox = document.getElementById('navSearchSuggestions');
    var suggIndex = -1;
    var suggItems = [];

    function escapeHtml(s) {
      return String(s).replace(/[&<>"']/g, function (c) {
        return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
      });
    }
    function highlight(name, q) {
      var i = name.toLowerCase().indexOf(q.toLowerCase());
      if (i === -1) return escapeHtml(name);
      return escapeHtml(name.slice(0, i)) + '<mark>' + escapeHtml(name.slice(i, i + q.length)) + '</mark>' + escapeHtml(name.slice(i + q.length));
    }
    function closeSuggestions() {
      suggBox.classList.remove('open');
      suggBox.innerHTML = '';
      suggIndex = -1;
      suggItems = [];
    }
    function setActive(idx) {
      var nodes = suggBox.querySelectorAll('.nav-search-suggestion');
      nodes.forEach(function (n) { n.classList.remove('active'); });
      if (idx >= 0 && nodes[idx]) {
        nodes[idx].classList.add('active');
        nodes[idx].scrollIntoView({ block: 'nearest' });
      }
      suggIndex = idx;
    }
    function goToProduct(p) {
      window.location.href = 'product.html?slug=' + p.slug;
    }
    function renderSuggestions(q) {
      if (!window.VANTAGE_PRODUCTS || !q) { closeSuggestions(); return; }
      var ql = q.toLowerCase();
      var matches = window.VANTAGE_PRODUCTS.filter(function (p) {
        return p.name.toLowerCase().indexOf(ql) !== -1 || p.category.toLowerCase().indexOf(ql) !== -1;
      }).slice(0, 6);
      suggItems = matches;
      suggIndex = -1;

      if (matches.length === 0) {
        suggBox.innerHTML = '<div class="nav-search-no-match">No products match &ldquo;' + escapeHtml(q) + '&rdquo;</div>';
        suggBox.classList.add('open');
        return;
      }

      var html = matches.map(function (p) {
        return '' +
          '<button type="button" class="nav-search-suggestion" role="option" data-slug="' + p.slug + '">' +
            '<img src="' + p.image + '" alt="" loading="lazy">' +
            '<span class="sugg-info">' +
              '<span class="sugg-name">' + highlight(p.name, q) + '</span>' +
              '<span class="sugg-meta">' + escapeHtml(p.category) + '</span>' +
            '</span>' +
            '<span class="sugg-price">\u20B9' + p.price + '</span>' +
          '</button>';
      }).join('') +
      '<button type="button" class="nav-search-view-all">View all results for &ldquo;' + escapeHtml(q) + '&rdquo; <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></button>';

      suggBox.innerHTML = html;
      suggBox.classList.add('open');

      suggBox.querySelectorAll('.nav-search-suggestion').forEach(function (node, i) {
        node.addEventListener('mouseenter', function () { setActive(i); });
        node.addEventListener('click', function () { goToProduct(matches[i]); });
      });
      var viewAllBtn = suggBox.querySelector('.nav-search-view-all');
      if (viewAllBtn) {
        viewAllBtn.addEventListener('click', function () {
          navSearchForm.dispatchEvent(new Event('submit', { cancelable: true }));
        });
      }
    }

    navSearchInput.addEventListener('input', function () {
      renderSuggestions(navSearchInput.value.trim());
    });
    navSearchInput.addEventListener('keydown', function (e) {
      if (!suggBox.classList.contains('open') || suggItems.length === 0) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActive(Math.min(suggIndex + 1, suggItems.length - 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActive(Math.max(suggIndex - 1, 0));
      } else if (e.key === 'Enter' && suggIndex >= 0) {
        e.preventDefault();
        goToProduct(suggItems[suggIndex]);
      }
    });

    navSearchBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      navSearchBar.classList.contains('open') ? closeNavSearch() : openNavSearch();
    });
    if (navSearchClose) {
      navSearchClose.addEventListener('click', function () { closeNavSearch(); });
    }
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      if (suggBox.classList.contains('open')) { closeSuggestions(); return; }
      if (navSearchBar.classList.contains('open')) closeNavSearch();
    });
    document.addEventListener('click', function (e) {
      if (navSearchBar.classList.contains('open') && !pillNav.contains(e.target)) closeNavSearch();
    });
    navSearchForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var q = navSearchInput.value.trim();
      if (!q) { navSearchInput.focus(); return; }
      if (/shop\.html$/.test(window.location.pathname)) {
        // Already on the shop page — let its own script filter live via event
        document.dispatchEvent(new CustomEvent('vantage:navsearch', { detail: { q: q } }));
        closeSuggestions();
        closeNavSearch();
      } else {
        window.location.href = 'shop.html?q=' + encodeURIComponent(q);
      }
    });
  }

  /* ---------- Scroll-to-top button (fade-in after 300px) ---------- */
  var scrollBtn = document.querySelector('.scroll-top-btn');
  if (scrollBtn) {
    window.addEventListener('scroll', function () {
      scrollBtn.classList.toggle('visible', window.scrollY > 300);
    }, { passive: true });

    scrollBtn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ---------- Smooth scroll for on-page anchors ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href');
      if (id.length < 2) return;
      var target = document.querySelector(id);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  /* ---------- Services accordion (interactive process strip) ---------- */
  document.querySelectorAll('.service-row').forEach(function (row) {
    row.setAttribute('tabindex', '0');
    row.setAttribute('role', 'button');
    row.setAttribute('aria-expanded', 'false');

    function toggle() {
      var isOpen = row.classList.contains('open');
      document.querySelectorAll('.service-row.open').forEach(function (r) {
        r.classList.remove('open');
        r.setAttribute('aria-expanded', 'false');
      });
      if (!isOpen) {
        row.classList.add('open');
        row.setAttribute('aria-expanded', 'true');
      }
    }
    row.addEventListener('click', toggle);
    row.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
    });
  });

  /* ---------- Toast helper (used by cart.js) ---------- */
  window.VantageToast = function (message, icon) {
    var existing = document.querySelector('.toast');
    if (existing) existing.remove();
    var toast = document.createElement('div');
    toast.className = 'toast';
    toast.setAttribute('role', 'status');
    toast.innerHTML = '<i class="fa-solid ' + (icon || 'fa-circle-check') + '"></i><span>' + message + '</span>';
    document.body.appendChild(toast);
    requestAnimationFrame(function () { toast.classList.add('show'); });
    setTimeout(function () {
      toast.classList.remove('show');
      setTimeout(function () { toast.remove(); }, 300);
    }, 2600);
  };

  /* ---------- FAQ toggle (certifications / contact pages reuse) ---------- */
  document.querySelectorAll('.faq-item .faq-q').forEach(function (q) {
    q.addEventListener('click', function () {
      var item = q.closest('.faq-item');
      item.classList.toggle('open');
    });
  });
})();
