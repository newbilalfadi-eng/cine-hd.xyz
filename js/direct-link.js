(function () {
  'use strict';
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  var ADESTRA_URL = 'https://www.effectivecpmnetwork.com/xr51ew53d?key=a8713094b1ebbac17b38ec331957c4d9';
  var MONTAGE_URL = 'https://omg10.com/4/11526014';
  var ADESTRA_MAX = 10;
  var ADESTRA_WINDOW_MS = 24 * 60 * 60 * 1000;
  var MONTAGE_MAX = 2;
  var MONTAGE_WINDOW_MS = 5 * 60 * 1000;
  var STORAGE_KEY = 'dl_ad_hits_v2';
  var PRUNE_MS = ADESTRA_WINDOW_MS;

  function getAllHits() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      var arr = JSON.parse(raw);
      if (!Array.isArray(arr)) return [];
      return arr.filter(function (h) {
        return h && typeof h.t === 'number' && (h.src === 'adestra' || h.src === 'montage');
      });
    } catch (err) {
      return [];
    }
  }

  function getHitsForNetwork(src) {
    var windowMs = src === 'montage' ? MONTAGE_WINDOW_MS : ADESTRA_WINDOW_MS;
    var cutoff = Date.now() - windowMs;
    return getAllHits().filter(function (h) {
      return h.src === src && h.t > cutoff;
    });
  }

  function saveHits(hits) {
    try {
      var cutoff = Date.now() - PRUNE_MS;
      var pruned = hits.filter(function (h) {
        return h && typeof h.t === 'number' && h.t > cutoff;
      });
      localStorage.setItem(STORAGE_KEY, JSON.stringify(pruned));
    } catch (err) {}
  }

  function pickNetwork() {
    var a = getHitsForNetwork('adestra').length;
    var m = getHitsForNetwork('montage').length;
    if (a >= ADESTRA_MAX && m >= MONTAGE_MAX) return null;
    if (a >= ADESTRA_MAX) return 'montage';
    if (m >= MONTAGE_MAX) return 'adestra';
    if (m < a) return 'montage';
    if (a < m) return 'adestra';
    return (a + m) % 2 === 0 ? 'montage' : 'adestra';
  }

  function adUrlFor(src) {
    return src === 'montage' ? MONTAGE_URL : ADESTRA_URL;
  }

  function recordAdHit(src) {
    var hits = getAllHits();
    hits.push({ t: Date.now(), src: src });
    saveHits(hits);
  }

  function fireDirectLinkAd() {
    var src = pickNetwork();
    if (!src) return false;
    recordAdHit(src);
    try { window.open(adUrlFor(src), '_blank', 'noopener,noreferrer'); } catch (err) {}
    return true;
  }

  window.fireDirectLinkAd = fireDirectLinkAd;

  function shouldSkipHref(href) {
    if (!href) return true;
    var h = href.trim();
    if (!h || h === '#' || h.charAt(0) === '#') return true;
    var lower = h.toLowerCase();
    if (lower.indexOf('javascript:') === 0) return true;
    if (lower.indexOf('mailto:') === 0) return true;
    if (lower.indexOf('tel:') === 0) return true;
    return false;
  }

  function shouldSkipLink(link) {
    if (!link || link.tagName !== 'A') return true;
    if (shouldSkipHref(link.getAttribute('href'))) return true;
    if (link.classList && (
      link.classList.contains('menu-toggle') ||
      link.classList.contains('menu-close')
    )) return true;
    if (link.getAttribute('role') === 'button') return true;
    return false;
  }

  document.addEventListener('click', function (e) {
    if (e.button !== 0) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var link = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (shouldSkipLink(link)) return;

    var dest = link.href;
    if (!dest) return;

    e.preventDefault();
    e.stopPropagation();

    if (fireDirectLinkAd()) {
      setTimeout(function () { window.location.assign(dest); }, 75);
    } else {
      window.location.assign(dest);
    }
  }, true);
})();
