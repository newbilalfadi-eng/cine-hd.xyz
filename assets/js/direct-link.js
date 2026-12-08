(function () {
  'use strict';
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  var ADESTRA_URL = 'https://www.effectivecpmnetwork.com/xr51ew53d?key=a8713094b1ebbac17b38ec331957c4d9';
  var MONTAGE_URL = 'https://omg10.com/4/11526014';
  var MAX_ADS = 4;
  var MAX_PER_NETWORK = 2;
  var WINDOW_MS = 5 * 60 * 1000;
  var STORAGE_KEY = 'dl_ad_hits_v2';

  function getHits() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      var arr = JSON.parse(raw);
      if (!Array.isArray(arr)) return [];
      var cutoff = Date.now() - WINDOW_MS;
      return arr.filter(function (h) {
        return h && typeof h.t === 'number' && h.t > cutoff && (h.src === 'adestra' || h.src === 'montage');
      });
    } catch (err) {
      return [];
    }
  }

  function saveHits(hits) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(hits));
    } catch (err) {}
  }

  function pickNetwork(hits) {
    if (hits.length >= MAX_ADS) return null;
    var a = 0;
    var m = 0;
    for (var i = 0; i < hits.length; i++) {
      if (hits[i].src === 'adestra') a++;
      else if (hits[i].src === 'montage') m++;
    }
    if (a >= MAX_PER_NETWORK && m >= MAX_PER_NETWORK) return null;
    if (a >= MAX_PER_NETWORK) return 'montage';
    if (m >= MAX_PER_NETWORK) return 'adestra';
    if (m < a) return 'montage';
    if (a < m) return 'adestra';
    return hits.length % 2 === 0 ? 'montage' : 'adestra';
  }

  function adUrlFor(src) {
    return src === 'montage' ? MONTAGE_URL : ADESTRA_URL;
  }

  function recordAdHit(src) {
    var hits = getHits();
    hits.push({ t: Date.now(), src: src });
    saveHits(hits);
  }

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

    var hits = getHits();
    var src = pickNetwork(hits);
    if (src) {
      recordAdHit(src);
      try { window.open(adUrlFor(src), '_blank', 'noopener,noreferrer'); } catch (err) {}
      setTimeout(function () { window.location.assign(dest); }, 75);
    } else {
      window.location.assign(dest);
    }
  }, true);
})();