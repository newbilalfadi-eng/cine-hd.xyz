/**
 * CineHD Client-Side Protection & Anti-Scraping Shield
 * Protects site source code, disables unauthorized inspecting, and prevents hotlinking.
 * Development environments (localhost / 127.0.0.1) are automatically whitelisted.
 */
(function () {
  'use strict';

  const isLocal = window.location.hostname === 'localhost' || 
                  window.location.hostname === '127.0.0.1' || 
                  window.location.protocol === 'file:';

  if (isLocal) {
    console.log('%c[CineHD Shield]%c Development mode detected. Developer tools enabled.', 'color:#f59e0b;font-weight:bold;', 'color:gray;');
    return;
  }

  // 1. Disable Right-Click Context Menu
  document.addEventListener('contextmenu', function (e) {
    e.preventDefault();
    return false;
  }, { passive: false });

  // 2. Disable Keyboard Shortcuts (F12, Ctrl+Shift+I, Ctrl+Shift+J, Ctrl+Shift+C, Ctrl+U, Ctrl+S)
  document.addEventListener('keydown', function (e) {
    // F12
    if (e.keyCode === 123 || e.key === 'F12') {
      e.preventDefault();
      return false;
    }

    // Ctrl+Shift+I, Ctrl+Shift+J, Ctrl+Shift+C
    if (e.ctrlKey && e.shiftKey && (e.keyCode === 73 || e.keyCode === 74 || e.keyCode === 67 || e.key === 'I' || e.key === 'J' || e.key === 'C')) {
      e.preventDefault();
      return false;
    }

    // Ctrl+U (View Source)
    if (e.ctrlKey && (e.keyCode === 85 || e.key === 'u' || e.key === 'U')) {
      e.preventDefault();
      return false;
    }

    // Ctrl+S (Save Page)
    if (e.ctrlKey && (e.keyCode === 83 || e.key === 's' || e.key === 'S')) {
      e.preventDefault();
      return false;
    }
  }, { passive: false });

  // 4. URL & Slash Normalizer (Clean URLs & Trailing Slash Redirection)
  try {
    const path = window.location.pathname;
    let clean = path;

    // Strip /index.html -> /
    if (clean === '/index.html') {
      clean = '/';
    } 
    // Strip *.html -> clean URL (e.g. /movies.html -> /movies)
    else if (clean.endsWith('.html') && clean !== '/movie.html') {
      clean = clean.slice(0, -5);
    }

    // Strip trailing slashes on non-root routes (e.g. /movies/ -> /movies)
    if (clean.length > 1 && clean.endsWith('/')) {
      clean = clean.slice(0, -1);
    }

    if (clean !== path && window.history && window.history.replaceState) {
      window.history.replaceState(null, '', clean + window.location.search + window.location.hash);
    }
  } catch (err) {}

  // 5. Universal CineHD Single-Source Rating Authority
  // Ensures 100% identical rating across Hero Billboard, Catalog Grids, Rows, and Detail pages
  const RATINGS_KEY = 'cinehd_unified_ratings';
  let memoryRatings = {};
  try {
    const raw = localStorage.getItem(RATINGS_KEY);
    if (raw) memoryRatings = JSON.parse(raw);
  } catch (e) {}

  window.getUnifiedRating = function(id, rawVal) {
    if (!id) return rawVal ? parseFloat(rawVal).toFixed(1) : '7.5';
    const sId = String(id);
    if (memoryRatings[sId]) {
      return memoryRatings[sId];
    }
    if (rawVal !== undefined && rawVal !== null && rawVal !== '') {
      const num = parseFloat(rawVal);
      if (!isNaN(num) && num > 0) {
        const formatted = num.toFixed(1);
        memoryRatings[sId] = formatted;
        try { localStorage.setItem(RATINGS_KEY, JSON.stringify(memoryRatings)); } catch(e){}
        return formatted;
      }
    }
    return '7.5';
  };

  window.setUnifiedRating = function(id, val) {
    if (!id) return;
    const sId = String(id);
    const num = parseFloat(val);
    if (!isNaN(num) && num > 0) {
      const formatted = num.toFixed(1);
      memoryRatings[sId] = formatted;
      try { localStorage.setItem(RATINGS_KEY, JSON.stringify(memoryRatings)); } catch(e){}
    }
  };
})();

