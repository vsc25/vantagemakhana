/* ==========================================================================
   VANTAGE MAKHANA — cart.js
   Cart state: sessionStorage mirror kept in sync with the server-side PHP
   session (backend/cart_session.php). Client-held totals are DISPLAY ONLY —
   backend/create_order.php always recalculates price server-side before
   payment (control P1, PRD Section 5.3). Never trust this file for the
   authoritative total.
   ========================================================================== */
(function () {
  'use strict';

  var STORAGE_KEY = 'vantage_cart_v1';
  var SYNC_ENDPOINT = '/backend/cart_session.php';

  function readCart() {
    try {
      var raw = sessionStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  }

  function writeCart(cart) {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    renderBadge();
    syncServer(cart);
  }

  // Mirrors the local cart to the server-side PHP session so checkout has
  // an authoritative copy to re-price against (P1). Fails silently on the
  // static demo (no backend running) — this is expected outside deployment.
  function syncServer(cart) {
    if (!window.fetch) return;
    fetch(SYNC_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items: cart.map(function (i) { return { product_id: i.id, qty: i.qty }; }) }),
      credentials: 'same-origin'
    }).catch(function () { /* backend not reachable in static preview — non-fatal */ });
  }

  function findProduct(id) {
    var list = window.VANTAGE_PRODUCTS || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }

  function cartCount(cart) {
    return cart.reduce(function (sum, i) { return sum + i.qty; }, 0);
  }

  function cartSubtotal(cart) {
    return cart.reduce(function (sum, i) {
      var p = findProduct(i.id);
      return sum + (p ? p.price * i.qty : 0);
    }, 0);
  }

  function renderBadge() {
    var badge = document.querySelector('.cart-count-badge');
    if (!badge) return;
    var count = cartCount(readCart());
    badge.textContent = count;
    badge.setAttribute('data-count', String(count));
    badge.classList.add('bump');
    setTimeout(function () { badge.classList.remove('bump'); }, 350);
  }

  /* ---------- Public API ---------- */
  window.VantageCart = {
    get: readCart,
    count: function () { return cartCount(readCart()); },
    subtotal: function () { return cartSubtotal(readCart()); },

    add: function (productId, qty) {
      qty = qty || 1;
      var product = findProduct(productId);
      if (!product || product.stock <= 0) return false;

      var cart = readCart();
      var existing = cart.find(function (i) { return i.id === productId; });
      var currentQty = existing ? existing.qty : 0;

      // Stock-aware: never let the cart exceed live stock
      var newQty = Math.min(currentQty + qty, product.stock);
      if (existing) {
        existing.qty = newQty;
      } else {
        cart.push({ id: productId, qty: newQty });
      }
      writeCart(cart);
      return true;
    },

    setQty: function (productId, qty) {
      var product = findProduct(productId);
      var cart = readCart();
      var line = cart.find(function (i) { return i.id === productId; });
      if (!line) return;
      qty = Math.max(1, Math.min(qty, product ? product.stock : qty));
      line.qty = qty;
      writeCart(cart);
    },

    remove: function (productId) {
      var cart = readCart().filter(function (i) { return i.id !== productId; });
      writeCart(cart);
    },

    clear: function () {
      writeCart([]);
    },

    renderBadge: renderBadge
  };

  /* ---------- Init on every page ---------- */
  document.addEventListener('DOMContentLoaded', function () {
    renderBadge();

    // Cart pill button toggles nothing extra on non-cart pages — it navigates
    // via its own <a href="cart.html">, no JS needed there.

    // "Add to cart" buttons on shop/product cards (data-product-id attr)
    document.querySelectorAll('[data-add-to-cart]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        var id = parseInt(btn.getAttribute('data-add-to-cart'), 10);
        var qtyInput = btn.closest('.pd-actions, .product-card') &&
          btn.closest('.pd-actions, .product-card').querySelector('.qty-input');
        var qty = qtyInput ? parseInt(qtyInput.value, 10) || 1 : 1;
        var product = findProduct(id);
        if (!product) return;
        var ok = window.VantageCart.add(id, qty);
        if (ok) {
          window.VantageToast && window.VantageToast(product.name + ' added to cart', 'fa-cart-shopping');
        } else {
          window.VantageToast && window.VantageToast('That item is currently out of stock', 'fa-triangle-exclamation');
        }
      });
    });
  });
})();
