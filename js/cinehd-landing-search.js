/* Landing guide: header + hero search → full-page overlay (cinehdx-style) */
(function () {
  var body = document.body;
  var overlay = document.getElementById('lp-search-overlay');
  var overlayInput = document.getElementById('lp-search-overlay-input');
  var overlayForm = document.getElementById('lp-search-overlay-form');
  var closeBtn = document.getElementById('lp-search-overlay-close');
  var toggleBtn = document.getElementById('lp-header-search-toggle');

  function goHomeSearch(q) {
    var term = String(q || '').trim();
    if (term) {
      window.location.href = '/home/?search=' + encodeURIComponent(term);
    } else {
      window.location.href = '/home/';
    }
  }

  function openSearchOverlay(prefill) {
    if (!overlay) return;
    overlay.setAttribute('aria-hidden', 'false');
    body.classList.add('lp-search-expanded');
    body.classList.remove('lp-nav-open');
    if (overlayInput) {
      overlayInput.value = prefill != null ? String(prefill) : '';
      setTimeout(function () {
        overlayInput.focus();
        if (overlayInput.value) overlayInput.select();
      }, 50);
    }
  }

  function closeSearchOverlay() {
    if (!overlay) return;
    overlay.setAttribute('aria-hidden', 'true');
    body.classList.remove('lp-search-expanded');
  }

  window.openCinehdLandingSearch = openSearchOverlay;
  window.closeCinehdLandingSearch = closeSearchOverlay;

  if (toggleBtn) {
    toggleBtn.addEventListener('click', function () {
      openSearchOverlay('');
    });
  }
  if (closeBtn) {
    closeBtn.addEventListener('click', closeSearchOverlay);
  }
  if (overlay) {
    overlay.addEventListener('click', function (e) {
      if (e.target === overlay) closeSearchOverlay();
    });
  }

  if (overlayForm && overlayInput) {
    overlayForm.addEventListener('submit', function (e) {
      e.preventDefault();
      goHomeSearch(overlayInput.value);
    });
  }

  document.querySelectorAll('form[data-lp-search]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var inp = f.querySelector('input[name=keyword]');
      goHomeSearch(inp ? inp.value : '');
    });
    var inp = f.querySelector('input[name=keyword]');
    if (inp) {
      inp.addEventListener('focus', function () {
        openSearchOverlay(inp.value);
      });
      inp.addEventListener('click', function (e) {
        e.preventDefault();
        openSearchOverlay(inp.value);
      });
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && body.classList.contains('lp-search-expanded')) {
      closeSearchOverlay();
    }
  });
})();