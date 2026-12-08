(function () {
  var toggle = document.querySelector('.nav-toggle');
  var headerRight = document.querySelector('.header-right');
  if (!toggle || !headerRight) return;

  toggle.addEventListener('click', function () {
    var open = headerRight.classList.toggle('open');
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  });

  document.addEventListener('click', function (e) {
    if (!headerRight.classList.contains('open')) return;
    if (!headerRight.contains(e.target) && !toggle.contains(e.target)) {
      headerRight.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    }
  });
})();
