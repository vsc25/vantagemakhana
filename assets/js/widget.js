/* ==========================================================================
   VANTAGE MAKHANA — widget.js
   AI widget shell: bubble, panel, keyboard handling, language toggle
   (English / Hinglish). Matching logic lives in chatflow.js (kept separate
   per PRD Section 3 file responsibilities). Widget is a SUPPORTING channel
   here — checkout is the primary conversion path (PRD Section 8 preamble).
   No lead-capture form is ever rendered here.
   ========================================================================== */
(function () {
  'use strict';

  var WA_NUMBER_PLACEHOLDER = '910000000000'; // set from backend/wame_redirect.php in production — never hardcode client-side in real deploy

  document.addEventListener('DOMContentLoaded', function () {
    var bubble = document.querySelector('.ai-bubble');
    var panel = document.querySelector('.ai-panel');
    if (!bubble || !panel) return;

    var closeBtn = panel.querySelector('.ai-panel-close');
    var body = panel.querySelector('.ai-body');
    var chipRow = panel.querySelector('.ai-chip-row');
    var form = panel.querySelector('.ai-input-form');
    var input = panel.querySelector('.ai-input-row input');
    var langBtns = panel.querySelectorAll('.ai-lang-toggle button');
    var lastFocused = null;
    var currentLang = 'en';
    var greeted = false;

    // Best-effort CSRF/session touch — session mgmt lives server-side
    // (backend/chat_proxy.php). Fails silently in the static demo.
    if (window.fetch) {
      fetch('/backend/chat_proxy.php', { method: 'GET', credentials: 'same-origin' }).catch(function () {});
    }

    function openPanel() {
      lastFocused = document.activeElement;
      panel.classList.add('open');
      bubble.setAttribute('aria-expanded', 'true');
      panel.setAttribute('aria-hidden', 'false');
      if (input) input.focus();
      if (!greeted) {
        greeted = true;
        setTimeout(function () { addMsg(window.VantageChatflow.strings(currentLang).greeting, 'bot'); }, 200);
      }
    }

    function closePanel() {
      panel.classList.remove('open');
      bubble.setAttribute('aria-expanded', 'false');
      panel.setAttribute('aria-hidden', 'true');
      if (lastFocused) lastFocused.focus();
    }

    bubble.addEventListener('click', function () {
      panel.classList.contains('open') ? closePanel() : openPanel();
    });
    closeBtn && closeBtn.addEventListener('click', closePanel);

    // Esc closes the panel; simple focus trap while open
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && panel.classList.contains('open')) closePanel();
      if (e.key === 'Tab' && panel.classList.contains('open')) {
        var focusables = panel.querySelectorAll('button, input, a[href]');
        if (!focusables.length) return;
        var first = focusables[0], last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });

    function addMsg(text, who) {
      var msg = document.createElement('div');
      msg.className = 'ai-msg ' + who;
      msg.textContent = text;
      body.appendChild(msg);
      body.scrollTop = body.scrollHeight;
    }

    function addWhatsappHandoff() {
      var t = window.VantageChatflow.strings(currentLang);
      var msg = document.createElement('div');
      msg.className = 'ai-msg bot';
      var link = document.createElement('a');
      link.href = 'https://wa.me/' + WA_NUMBER_PLACEHOLDER + '?text=' + encodeURIComponent('Hi, I\u2019d like an update on my order.');
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.className = 'btn btn-accent btn-sm';
      link.style.marginTop = '8px';
      link.innerHTML = '<i class="fa-brands fa-whatsapp"></i> ' + t.whatsappBtn;
      msg.appendChild(document.createTextNode(t.orderStatus));
      msg.appendChild(document.createElement('br'));
      msg.appendChild(link);
      body.appendChild(msg);
      body.scrollTop = body.scrollHeight;
    }

    function handleUserInput(text) {
      text = text.trim();
      if (!text) return;
      addMsg(text, 'user');

      var result = window.VantageChatflow.resolve(text, currentLang);
      if (result.type === 'order_status') {
        addWhatsappHandoff();
      } else if (result.type === 'product') {
        addMsg(result.text, 'bot');
        var p = result.product;
        if (p && p.stock > 0) {
          var t = window.VantageChatflow.strings(currentLang);
          var msg = document.createElement('div');
          msg.className = 'ai-msg bot';
          var link = document.createElement('a');
          link.href = 'product.html?slug=' + p.slug;
          link.className = 'btn btn-primary btn-sm';
          link.style.marginTop = '8px';
          link.textContent = t.viewProduct + p.name;
          msg.appendChild(link);
          body.appendChild(msg);
          body.scrollTop = body.scrollHeight;
        }
      } else {
        addMsg(result.text, 'bot');
      }
    }

    function renderChips() {
      if (!chipRow) return;
      var labels = window.VantageChatflow.strings(currentLang).chips;
      chipRow.innerHTML = '';
      labels.forEach(function (label) {
        var chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'ai-chip';
        chip.textContent = label;
        chip.addEventListener('click', function () { handleUserInput(label); });
        chipRow.appendChild(chip);
      });
    }
    renderChips();

    // Language toggle — switches FAQ/product responses + refreshes quick chips
    langBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var lang = btn.getAttribute('data-lang');
        if (lang === currentLang) return;
        currentLang = lang;
        langBtns.forEach(function (b) { b.classList.toggle('active', b === btn); });
        renderChips();
        addMsg(window.VantageChatflow.strings(currentLang).greeting, 'bot');
      });
    });

    // Input form
    if (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var val = input.value;
        input.value = '';
        handleUserInput(val);
      });
    }
  });
})();
