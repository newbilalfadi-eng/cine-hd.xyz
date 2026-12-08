/* Shared helpers + page bootstraps for CineHD static site */

function qs(sel, root = document) { return root.querySelector(sel); }
function qsa(sel, root = document) { return [...root.querySelectorAll(sel)]; }

function posterUrl(path, size = "w342") {
  if (!path) return "assets/logo.png";
  if (size === "original") return `${TMDB_IMAGE_ORIGINAL}${path}`;
  if (size === "w500") return `${TMDB_IMAGE_BASE}${path}`;
  return `${TMDB_IMAGE_W342}${path}`;
}

function yearOf(dateStr) {
  return dateStr ? String(dateStr).slice(0, 4) : "";
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** SEO helpers - stable hub/detail URLs only (not one-time player tickets) */
function setMeta(name, content, useProperty) {
  if (!content) return;
  const attr = useProperty ? "property" : "name";
  let el = document.querySelector(`meta[${attr}="${name}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, name);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function normalizeCanonicalUrl(href) {
  if (!href) return href;
  try {
    const u = new URL(href, typeof SITE_URL !== "undefined" ? SITE_URL : location.origin);
    if (!/\.[a-z0-9]+$/i.test(u.pathname) && !u.pathname.endsWith("/")) {
      u.pathname += "/";
    }
    return u.toString();
  } catch (_) {
    return href;
  }
}

function setCanonical(href) {
  if (!href) return;
  href = normalizeCanonicalUrl(href);
  let el = document.querySelector('link[rel="canonical"]');
  if (!el) {
    el = document.createElement("link");
    el.rel = "canonical";
    document.head.appendChild(el);
  }
  el.href = href;
}

function applyPageSeo({ title, description, canonical, ogImage, robots, ogType, syncH1 }) {
  if (title) {
    document.title = title;
    if (syncH1 !== false) setPageH1(String(title).replace(new RegExp("^" + SITE_NAME + "\\s*[|\\u2013\\u2014-]\\s*"), ""));
  }
  if (description) setMeta("description", description);
  if (robots) setMeta("robots", robots);
  if (canonical) {
    setCanonical(canonical);
    setMeta("og:url", canonical, true);
  }
  if (title) {
    setMeta("og:title", title, true);
    setMeta("twitter:title", title);
  }
  if (description) {
    setMeta("og:description", description, true);
    setMeta("twitter:description", description);
  }
  setMeta("og:type", ogType || "website", true);
  setMeta("og:site_name", SITE_NAME, true);
  const img = ogImage || (typeof OG_IMAGE !== "undefined" ? OG_IMAGE : "");
  if (img) {
    setMeta("og:image", img, true);
    setMeta("twitter:image", img);
  }
  setMeta("twitter:card", "summary_large_image");
}

function watchFreeTitle(topic) {
  const t = String(topic || "").replace(/\s+/g, " ").trim();
  const brand = typeof SITE_NAME !== "undefined" ? SITE_NAME : "";
  const suffix = brand ? " | " + brand : "";
  if (!t) return "Watch Free HD Movies & TV Shows Online" + suffix;
  if (/^watch free\b/i.test(t) && /\|/.test(t)) return t;
  if (/^watch free\b/i.test(t) && /online$/i.test(t)) return t + suffix;
  return "Watch Free " + t + " Movies & TV Shows Online" + suffix;
}
function setPageH1(text) {
  const h1 = qs("#page-title") || qs("h1.page-title");
  if (h1) h1.textContent = text;
}
function watchUrl() {
  return `${WATCH_BASE}/home`;
}

function slugifyTitle(title) {
  return String(title || "watch")
    .toLowerCase()
    .replace(/['']/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 90) || "watch";
}

/** Same idea as Next: open partner site on a title path (not blank /home). */
function buildPartnerWatchUrl({ title, type, tmdbId, imdbId, season, episode }) {
  const slug = slugifyTitle(title);
  if (type === "movie" && imdbId) {
    return `${WATCH_BASE}/${slug}-${imdbId}`;
  }
  if (type === "tv" && tmdbId) {
    let path = `${WATCH_BASE}/${slug}-${tmdbId}`;
    if (season) path += `/season-${season}`;
    if (season && episode) {
      // episode pages on partner often follow season hub; keep season path
    }
    return path;
  }
  if (imdbId) return `${WATCH_BASE}/${slug}-${imdbId}`;
  return `${WATCH_BASE}/home`;
}

async function tmdb(path, params = {}) {
  const url = new URL(`${TMDB_BASE_URL}${path}`);
  url.searchParams.set("api_key", TMDB_API_KEY);
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== "") url.searchParams.set(k, v);
  });
  const res = await fetch(url.toString());
  if (!res.ok) throw new Error(`TMDB ${res.status}`);
  return res.json();
}

function detailsHref(id, type) {
  return `/details?id=${encodeURIComponent(id)}&type=${encodeURIComponent(type)}`;
}

function idFromSlug(segment) {
  const m = String(segment || "").match(/(\d+)$/);
  return m ? m[1] : "";
}

function castHref(person) {
  const id = Number(person.id);
  if (!Number.isFinite(id) || id <= 0) return "/cast/";
  if (typeof CAST_PAGES !== "undefined" && !CAST_PAGES.some(function (p) { return Number(p.id) === id; })) {
    return "/cast/";
  }
  const slug = typeof toSlug === "function" ? toSlug(person.name || "person") : "person";
  return `/cast/${slug}-${id}/`;
}

/* keyword chunk folders: keyword-1..keyword-8 on disk (paths still use mod 19 layout) */
const KEYWORD_CHUNK_MOD = 19;
const KEYWORD_ACTIVE_CHUNKS = 8;
function keywordChunk(id) {
  const n = Number(id);
  if (!Number.isFinite(n) || n <= 0) return null;
  return (n % KEYWORD_CHUNK_MOD) + 1;
}
function keywordHref(kw) {
  const id = Number(kw.id);
  if (!Number.isFinite(id) || id <= 0) return "/keyword/";
  const chunk = keywordChunk(id);
  if (!chunk || chunk > KEYWORD_ACTIVE_CHUNKS) return "/keyword/";
  const baseSlug = typeof toSlug === "function" ? toSlug(kw.name || "keyword") : "keyword";
  const pathSlug = kw.slug || (baseSlug + "-" + id);
  return "/keyword-" + chunk + "/" + pathSlug + "/";
}

function genrePageHref(g) {
  const slug = g.slug || (typeof toSlug === "function" ? toSlug(g.name) : "");
  return slug ? `/genre/${slug}` : "/genre";
}

function yearPageHref(y) {
  return `/year/${y.slug || y.year}`;
}

function countryPageHref(c) {
  return `/country/${c.slug}`;
}

function mediaTypeOf(item, hint) {
  if (hint === "movie" || hint === "tv") return hint;
  if (item.media_type === "movie" || item.media_type === "tv") return item.media_type;
  return item.title ? "movie" : "tv";
}

function cardHtml(item, typeHint) {
  const type = mediaTypeOf(item, typeHint);
  if (type !== "movie" && type !== "tv") return "";
  const title = item.title || item.name || "Untitled";
  const year = yearOf(item.release_date || item.first_air_date);
  const rating = item.vote_average ? Number(item.vote_average).toFixed(1) : "N/A";
  const duration = type === "tv" ? "TV Series" : "Movie";
  return `
    <a class="movie-card" href="${detailsHref(item.id, type)}">
      <img class="movie-poster" src="${posterUrl(item.poster_path)}" alt="${escapeHtml(title)}" loading="lazy">
      <span class="quality-badge">HD</span>
      <div class="play-overlay" aria-hidden="true">
        <div class="play-btn">
          <svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
        </div>
      </div>
      <div class="movie-info">
        <h3 class="movie-title">${escapeHtml(title)}</h3>
        <div class="movie-meta">
          <span class="movie-year">${escapeHtml(year || "N/A")}</span>
          <span class="movie-duration">â˜… ${rating}</span>
          <span class="movie-type">${duration}</span>
        </div>
      </div>
    </a>`;
}

function renderGrid(el, items, typeHint) {
  if (!el) return;
  const html = (items || []).map((i) => cardHtml(i, typeHint)).filter(Boolean).join("");
  const empty = `<p class="empty">No results found.</p>`;
  if (!html) {
    el.innerHTML = empty;
    return;
  }
  if (el.classList.contains("movies-grid") || el.classList.contains("movie-grid") || el.classList.contains("row-track")) {
    el.innerHTML = html;
  } else {
    el.innerHTML = `<div class="movies-grid">${html}</div>`;
  }
  if (el.classList.contains("row-track")) wireRowSlider(el);
}

/** Redflix-style L/R chevron slider for horizontal card rows */
function wireRowSlider(track) {
  if (!track || track.dataset.sliderReady === "1") {
    track?._rfUpdateSlider?.();
    return;
  }

  let shell = track.closest(".row-slider");
  if (!shell) {
    shell = document.createElement("div");
    shell.className = "row-slider";
    track.parentNode.insertBefore(shell, track);
    shell.appendChild(track);
  }

  const mkBtn = (dir) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `row-slider-btn row-slider-btn--${dir}`;
    btn.setAttribute("aria-label", dir === "left" ? "Scroll left" : "Scroll right");
    btn.innerHTML =
      dir === "left"
        ? `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.25" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>`
        : `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.25" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>`;
    return btn;
  };

  const btnL = mkBtn("left");
  const btnR = mkBtn("right");
  shell.appendChild(btnL);
  shell.appendChild(btnR);

  const update = () => {
    const max = track.scrollWidth - track.clientWidth;
    const canScroll = max > 4;
    const showL = canScroll && track.scrollLeft > 4;
    const showR = canScroll && track.scrollLeft < max - 4;
    btnL.disabled = !showL;
    btnR.disabled = !showR;
    btnL.classList.toggle("is-visible", showL);
    btnR.classList.toggle("is-visible", showR);
    shell.classList.toggle("has-overflow", canScroll);
  };

  const scrollByDir = (dir) => {
    const amount = track.clientWidth * 0.8;
    track.scrollBy({ left: dir === "left" ? -amount : amount, behavior: "smooth" });
  };

  btnL.addEventListener("click", () => scrollByDir("left"));
  btnR.addEventListener("click", () => scrollByDir("right"));

  let raf = 0;
  const onScroll = () => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(update);
  };
  track.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });

  if (typeof ResizeObserver !== "undefined") {
    const ro = new ResizeObserver(update);
    ro.observe(track);
  }

  track._rfUpdateSlider = update;
  track.dataset.sliderReady = "1";
  update();
}

function wireAllRowSliders() {
  qsa(".row-track, .studios-track").forEach((el) => wireRowSlider(el));
}

async function paintFeaturedHero(item) {
  const bg = qs("#featuredBg");
  const titleEl = qs("#featuredTitle");
  const metaEl = qs("#featuredMeta");
  const overviewEl = qs("#featuredOverview");
  const watchBtn = qs("#featuredWatch");
  const detailsLink = qs("#featuredDetails");
  if (!item || !titleEl) return;

  const type = mediaTypeOf(item);
  const title = item.title || item.name || "Untitled";
  const year = yearOf(item.release_date || item.first_air_date);
  const rating = item.vote_average ? Number(item.vote_average).toFixed(1) : "";
  let overview = (item.overview || "").trim();
  let backdrop = item.backdrop_path;
  let imdbId = "";

  try {
    const [details, external] = await Promise.all([
      tmdb(`/${type}/${item.id}`),
      tmdb(`/${type}/${item.id}/external_ids`).catch(() => ({})),
    ]);
    overview = (details.overview || overview || "").trim();
    backdrop = details.backdrop_path || backdrop;
    imdbId = external.imdb_id || "";
    const genres = (details.genres || []).slice(0, 3).map((g) => g.name);
    if (metaEl) {
      const bits = [rating && `â˜… ${rating}`, year, ...genres].filter(Boolean);
      metaEl.innerHTML = bits
        .map((b, i) => (i ? `<span class="dot">·</span><span>${escapeHtml(b)}</span>` : `<span>${escapeHtml(b)}</span>`))
        .join("");
    }
  } catch (err) {
    console.error(err);
    if (metaEl) {
      metaEl.innerHTML = [rating && `â˜… ${rating}`, year, type === "tv" ? "TV Series" : "Movie"]
        .filter(Boolean)
        .map((b, i) => (i ? `<span class="dot">·</span><span>${escapeHtml(b)}</span>` : `<span>${escapeHtml(b)}</span>`))
        .join("");
    }
  }

  titleEl.textContent = title;
  if (overviewEl) overviewEl.textContent = overview;
  if (bg && backdrop) {
    bg.style.backgroundImage = `url("${posterUrl(backdrop, "original")}")`;
  }
  if (detailsLink) detailsLink.href = detailsHref(item.id, type);
  if (watchBtn) {
    watchBtn.hidden = false;
    watchBtn.onclick = () => {
      openPlayerOnce({
        id: item.id,
        type,
        title,
        imdb: imdbId,
        season: "1",
        episode: "1",
      });
    };
  }
}

function langName(code) {
  if (!code) return "-";
  try {
    return new Intl.DisplayNames(["en"], { type: "language" }).of(code) || code;
  } catch {
    return code;
  }
}

function paintNavDropdowns() {
  const menu = qs("[data-nav-links]");
  if (!menu || menu.dataset.navReady === "1") return;

  const path = location.pathname + location.search;
  const isActive = (frag) => (path.includes(frag) ? " active" : "");

  const genres = typeof GENRE_PAGES !== "undefined" ? GENRE_PAGES : [];
  const years = typeof YEAR_PAGES !== "undefined" ? YEAR_PAGES : [];
  const countries = typeof COUNTRY_PAGES !== "undefined" ? COUNTRY_PAGES : [];

  const genreItems = genres
    .map((g) => `<a class="nav-drop-link" href="${genrePageHref(g)}">${escapeHtml(g.name)}</a>`)
    .join("");
  const yearItems = years
    .slice(0, 24)
    .map((y) => `<a class="nav-drop-link" href="${yearPageHref(y)}">${escapeHtml(y.name)}</a>`)
    .join("");
  const countryItems = countries
    .map((c) => {
      const code = String(c.code || "").toLowerCase();
      const flag = code
        ? `<img class="nav-flag" src="https://flagcdn.com/w20/${code}.png" alt="" width="20" height="15" loading="lazy">`
        : "";
      return `<a class="nav-drop-link nav-drop-country" href="${countryPageHref(c)}">${flag}<span>${escapeHtml(c.name)}</span></a>`;
    })
    .join("");

  // Landing-page style header (same on every domain): HOME / MOVIES / TV SERIES / GENRES / COUNTRY / YEARS + search
  const chev = `<span class="nav-drop-chevron" aria-hidden="true"></span>`;
  menu.innerHTML = `
    <li><a href="/home" class="nav-link${isActive("/home")}">HOME</a></li>
    <li><a href="/movies" class="nav-link${isActive("/movies")}">MOVIES</a></li>
    <li><a href="/tv-shows" class="nav-link${isActive("/tv-shows")}">TV SERIES</a></li>
    <li class="nav-drop">
      <button type="button" class="nav-link nav-drop-btn${isActive("/genre")}" aria-expanded="false" aria-haspopup="true">GENRES${chev}</button>
      <div class="nav-drop-panel nav-drop-wide">
        <div class="nav-drop-grid nav-drop-grid-3">${genreItems}<a class="nav-drop-link nav-drop-all" href="/genre">All genres</a></div>
      </div>
    </li>
    <li class="nav-drop">
      <button type="button" class="nav-link nav-drop-btn${isActive("/country")}" aria-expanded="false" aria-haspopup="true">COUNTRY${chev}</button>
      <div class="nav-drop-panel nav-drop-wide">
        <div class="nav-drop-grid nav-drop-grid-3">${countryItems}<a class="nav-drop-link nav-drop-all" href="/country">All countries</a></div>
      </div>
    </li>
    <li class="nav-drop">
      <button type="button" class="nav-link nav-drop-btn${isActive("/year")}" aria-expanded="false" aria-haspopup="true">YEARS${chev}</button>
      <div class="nav-drop-panel">
        <div class="nav-drop-grid">${yearItems}<a class="nav-drop-link nav-drop-all" href="/year">All years</a></div>
      </div>
    </li>
  `;
  menu.dataset.navReady = "1";

  function closeAllDrops(except) {
    menu.querySelectorAll(".nav-drop.open").forEach((d) => {
      if (except && d === except) return;
      d.classList.remove("open");
      d.querySelector(".nav-drop-btn")?.setAttribute("aria-expanded", "false");
    });
  }

  menu.querySelectorAll(".nav-drop").forEach((drop) => {
    const btn = drop.querySelector(".nav-drop-btn");
    btn?.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      const willOpen = !drop.classList.contains("open");
      closeAllDrops();
      if (willOpen) {
        drop.classList.add("open");
        btn.setAttribute("aria-expanded", "true");
      }
    });
  });

  document.addEventListener("click", (e) => {
    if (!menu.contains(e.target)) closeAllDrops();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeAllDrops();
  });
}

function ensureNavSearch() {
  /* Do not alter details page chrome */
  if (document.body.dataset.page === "details") return;
  const nav = qs(".nav-container");
  if (!nav || qs(".nav-search", nav)) return;
  const form = document.createElement("form");
  form.className = "nav-search";
  form.setAttribute("data-search-form", "true");
  form.innerHTML = `
    <input type="search" name="q" placeholder="Search movies & TV..." autocomplete="off" aria-label="Search">
    <button type="submit" aria-label="Search">
      <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
    </button>`;
  nav.appendChild(form);
}

/** Redflix-like browse chrome for list/hub pages (skips details + home) */
function polishBrowseChrome() {
  const page = document.body.dataset.page || "";
  if (page === "details" || page === "home" || page === "player") return;

  // Logo â†’ home (many shells still point to /)
  qsa(".navbar .logo[href='/'], .navbar .logo[href='/index.html']").forEach((a) => {
    a.setAttribute("href", "/home");
  });

  // Clear hub chip inline flex that fights Redflix grid
  const hubLinks = qs("#browse-links.filter-buttons");
  if (hubLinks) hubLinks.removeAttribute("style");

  // Hide genre/filter chip rows (nav dropdowns already cover this)
  qsa("#browse-chips, #genre-chips, .content-section > .section-header .filter-buttons").forEach((el) => {
    el.hidden = true;
    el.innerHTML = "";
  });
  qsa(".page-header .page-subtitle").forEach((el) => el.remove());
}

function siteLogoSrc() {
  if (typeof SITE_LOGO === "string" && SITE_LOGO.trim()) return SITE_LOGO.trim();
  return "/assets/logo.png";
}

/** Match landing-page header logo on app chrome */
function syncNavLogo() {
  const src = siteLogoSrc();
  qsa(".navbar .logo img, .navbar img.logo-image, footer .footer-logo img").forEach((img) => {
    img.setAttribute("src", src);
  });
}

function paintSiteFooter() {
  const footer = qs("footer.footer");
  if (!footer || footer.dataset.footerReady === "1") return;
  const logo = siteLogoSrc();
  const name = typeof SITE_NAME !== "undefined" ? SITE_NAME : "Site";
  let host = location.hostname;
  try {
    if (typeof SITE_URL === "string" && SITE_URL) host = new URL(SITE_URL).hostname;
  } catch (_) {}
  footer.innerHTML = `
    <div class="footer-container">
      <div class="footer-top">
        <div class="footer-brand">
          <div class="footer-logo">
            <a href="/" aria-label="${escapeHtml(name)}"><img src="${logo}" alt="${escapeHtml(name)}"></a>
          </div>
          <a href="/" class="footer-brand-name">${escapeHtml(name)}</a>
          <p class="footer-description">Stream movies and TV shows in HD on <a href="/" class="footer-link">${escapeHtml(name)}</a>. Browse, search, and watch instantly.</p>
        </div>
        <div class="footer-links">
          <div class="footer-column">
            <h4 class="footer-title">Browse</h4>
            <ul class="footer-list">
              <li><a href="/home" class="footer-link">Home</a></li>
              <li><a href="/movies" class="footer-link">Movies</a></li>
              <li><a href="/tv-shows" class="footer-link">TV Shows</a></li>
              <li><a href="/top-rated" class="footer-link">Top Rated</a></li>
              <li><a href="/search" class="footer-link">Search</a></li>
            </ul>
          </div>
          <div class="footer-column">
            <h4 class="footer-title">Discover</h4>
            <ul class="footer-list">
              <li><a href="/genre" class="footer-link">Genres</a></li>
              <li><a href="/year" class="footer-link">Years</a></li>
              <li><a href="/country" class="footer-link">Countries</a></li>
              <li><a href="/cast" class="footer-link">Cast</a></li>
              <li><a href="/keyword" class="footer-link">Keywords</a></li>
            </ul>
          </div>
          <div class="footer-column">
            <h4 class="footer-title">Info</h4>
            <ul class="footer-list">
              <li><a href="/" class="footer-link">${escapeHtml(name)}</a></li>
              <li><a href="/" class="footer-link">About</a></li>
              <li><a href="/#faq" class="footer-link">FAQ</a></li>
              <li><a href="/#contact" class="footer-link">Contact</a></li>
            </ul>
          </div>
        </div>
      </div>
      <div class="footer-bottom">
        <p class="footer-copyright">&copy; <span data-year></span> <a href="/" class="footer-brand-link">${escapeHtml(name)}</a>  ·  ${escapeHtml(host)}</p>
      </div>
    </div>`;
  footer.dataset.footerReady = "1";
  const y = qs("[data-year]", footer);
  if (y) y.textContent = String(new Date().getFullYear());
}

function wireChrome() {
  paintNavDropdowns();
  ensureNavSearch();
  polishBrowseChrome();
  paintSiteFooter();
  syncNavLogo();

  qsa("[data-search-form]").forEach((form) => {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const q = String(new FormData(form).get("q") || "").trim();
      if (!q) return;
      location.href = `/search?q=${encodeURIComponent(q)}`;
    });
  });

  const btn = qs("[data-hamburger]");
  const links = qs("[data-nav-links]");
  const setMenuOpen = (open) => {
    links?.classList.toggle("active", open);
    links?.classList.toggle("open", open);
    btn?.classList.toggle("active", open);
    btn?.setAttribute("aria-expanded", open ? "true" : "false");
    document.body.classList.toggle("nav-open", open);
  };
  btn?.addEventListener("click", (e) => {
    e.stopPropagation();
    const open = !(links?.classList.contains("active") || links?.classList.contains("open"));
    setMenuOpen(open);
  });
  links?.addEventListener("click", (e) => {
    const a = e.target.closest("a");
    if (a) setMenuOpen(false);
  });
  document.addEventListener("click", (e) => {
    if (!btn || !links) return;
    if (btn.contains(e.target) || links.contains(e.target)) return;
    if (links.classList.contains("open") || links.classList.contains("active")) setMenuOpen(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setMenuOpen(false);
  });

  const y = qs("[data-year]");
  if (y) y.textContent = String(new Date().getFullYear());

  const nav = qs(".navbar");
  const scrollBar = qs("#homeScrollBar");
  if (document.body.dataset.page === "home") {
    const onScroll = () => {
      const scrolled = window.scrollY > 40;
      document.body.classList.toggle("scrolled", scrolled);
      nav?.classList.toggle("is-solid", scrolled);
      if (scrollBar) {
        if (scrolled) scrollBar.removeAttribute("hidden");
        else scrollBar.setAttribute("hidden", "");
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  } else if (nav) {
    const onScroll = () => {
      nav.classList.toggle("is-solid", window.scrollY > 40);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }
}

function renderGenreChips(el, genres, activeId, onPick) {
  if (!el) return;
  el.innerHTML = [
    `<button type="button" class="chip filter-btn ${!activeId ? "active" : ""}" data-id="">All</button>`,
    ...genres.map(
      (g) =>
        `<button type="button" class="chip filter-btn ${String(activeId) === String(g.id) ? "active" : ""}" data-id="${g.id}">${escapeHtml(g.name)}</button>`
    ),
  ].join("");
  el.addEventListener("click", (e) => {
    const chip = e.target.closest(".chip, .filter-btn");
    if (!chip) return;
    onPick(chip.dataset.id || "");
  });
}

/* -------- Home (Redflix-style featured hero + catalog rows) -------- */


function wireFeaturedThumbs(items) {
  const box = qs("#featuredThumbs");
  if (!box) return;
  const picks = (items || []).filter((x) => x && x.backdrop_path).slice(0, 5);
  if (!picks.length) {
    box.innerHTML = "";
    return;
  }
  box.innerHTML = picks
    .map(
      (it, i) =>
        `<button type="button" data-i="${i}" class="${i === 0 ? "active" : ""}" aria-label="${escapeHtml(
          it.title || it.name || "Featured"
        )}"><img src="${posterUrl(it.backdrop_path, "w500")}" alt=""></button>`
    )
    .join("");
  box.querySelectorAll("button").forEach((btn) => {
    btn.addEventListener("click", () => {
      box.querySelectorAll("button").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const it = picks[Number(btn.dataset.i)];
      if (it) paintFeaturedHero(it);
    });
  });
}

function networkHref(p) {
  const id = Number(p.provider_id || p.id);
  if (typeof NETWORK_PAGES !== "undefined" && !NETWORK_PAGES.some(function (n) { return Number(n.id) === id; })) {
    return "/network/";
  }
  const baseSlug = typeof toSlug === "function" ? toSlug(p.provider_name || p.name || "network") : "network";
  const pathSlug = p.slug || (baseSlug + "-" + id);
  return "/network/" + pathSlug + "/";
}

async function paintStudiosRow() {
  const track = qs("#studiosTrack");
  if (!track) return;
  try {
    const data = await tmdb("/watch/providers/movie", { watch_region: "US" });
    let list = data.results || [];
    if (typeof NETWORK_PAGES !== "undefined" && NETWORK_PAGES.length) {
      const ordered = [];
      const seen = new Set();
      for (const n of NETWORK_PAGES) {
        const hit = list.find((p) => Number(p.provider_id) === Number(n.id));
        if (hit) {
          ordered.push(hit);
          seen.add(Number(hit.provider_id));
        } else {
          ordered.push({ provider_id: n.id, provider_name: n.name, logo_path: null, slug: n.slug });
          seen.add(Number(n.id));
        }
      }
      for (const p of list) {
        if (ordered.length >= 16) break;
        if (!seen.has(Number(p.provider_id))) {
          ordered.push(p);
          seen.add(Number(p.provider_id));
        }
      }
      list = ordered.slice(0, 16);
    } else {
      list = list.slice(0, 16);
    }
    if (!list.length) throw new Error("no providers");
    track.innerHTML = list
      .map((p) => {
        const logo = p.logo_path ? TMDB_IMAGE_W342 + p.logo_path : "";
        const name = escapeHtml(p.provider_name || p.name || "Network");
        const href = networkHref(p);
        return (
          '<a class="studio-card" href="' +
          href +
          '" title="' +
          name +
          '">' +
          (logo ? '<img src="' + logo + '" alt="' + name + '">' : name) +
          "</a>"
        );
      })
      .join("");
  } catch (err) {
    console.error(err);
    const fallback =
      typeof NETWORK_PAGES !== "undefined" && NETWORK_PAGES.length
        ? NETWORK_PAGES.slice(0, 8)
        : [
            { id: 8, name: "Netflix", slug: "netflix-8" },
            { id: 9, name: "Prime Video", slug: "amazon-prime-video-9" },
            { id: 337, name: "Disney+", slug: "disney-plus-337" },
            { id: 15, name: "Hulu", slug: "hulu-15" },
            { id: 1899, name: "Max", slug: "max-1899" },
            { id: 350, name: "Apple TV", slug: "apple-tv-350" },
            { id: 531, name: "Paramount+", slug: "paramount-plus-531" },
            { id: 386, name: "Peacock", slug: "peacock-386" },
          ];
    track.innerHTML = fallback
      .map((n) => {
        const name = escapeHtml(n.name);
        return '<a class="studio-card" href="' + networkHref(n) + '" title="' + name + '">' + name + "</a>";
      })
      .join("");
  }
  wireRowSlider(track);
}

function bootNetwork() {
  const parts = location.pathname.split("/").filter(Boolean);
  const seg = parts[parts.length - 1] || "";
  const id =
    document.body.dataset.id ||
    idFromSlug(seg) ||
    new URLSearchParams(location.search).get("id") ||
    "";
  const grid = qs("#list-grid");
  const titleEl = qs("#page-title");
  const label = qs("#page-label");
  const prev = qs("#prev-page");
  const next = qs("#next-page");
  const sort = qs("#sort-by");
  const chips = qs("#browse-chips");
  const typeChips = qs("#type-chips");
  if (!id) {
    if (grid) grid.innerHTML = '<p class="empty">Missing network id.</p>';
    return;
  }

  let page = 1;
  let sortBy = "popularity.desc";
  let mediaType = "movie";
  let netName = "Network";
  const known =
    typeof NETWORK_PAGES !== "undefined"
      ? NETWORK_PAGES.find((n) => String(n.id) === String(id))
      : null;
  if (known) netName = known.name;

  if (chips && typeof NETWORK_PAGES !== "undefined") {
    chips.innerHTML = NETWORK_PAGES.map((n) => {
      const active = String(n.id) === String(id) ? " active" : "";
      return (
        '<a class="chip filter-btn' +
        active +
        '" href="' +
        networkHref(n) +
        '">' +
        escapeHtml(n.name) +
        "</a>"
      );
    }).join("");
  }

  if (typeChips) {
    typeChips.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-type]");
      if (!btn) return;
      mediaType = btn.dataset.type === "tv" ? "tv" : "movie";
      typeChips.querySelectorAll("[data-type]").forEach((b) => b.classList.toggle("active", b === btn));
      page = 1;
      load();
    });
  }

  async function load() {
    if (grid) grid.innerHTML = '<p class="loading">Loading...</p>';
    try {
      if (page === 1 && !known) {
        try {
          const data = await tmdb("/watch/providers/movie", { watch_region: "US" });
          const hit = (data.results || []).find((p) => String(p.provider_id) === String(id));
          if (hit) netName = hit.provider_name || netName;
        } catch (_) {}
      }
      const slugPath =
        (known && known.slug) ||
        (typeof toSlug === "function" ? toSlug(netName) + "-" + id : id);
      applyPageSeo({
        title: SITE_NAME + " - " + netName + " Movies & TV - Watch Online",
        description: "Stream " + netName + " movies and TV shows on " + SITE_NAME + ". Browse popular titles from this provider free in HD.",
        canonical: SITE_URL + "/network/" + slugPath + "/",
        robots: "index, follow",
      });
      if (titleEl) titleEl.textContent = watchFreeTitle(netName);

      const dateSort =
        mediaType === "tv" ? sortBy.replace("primary_release_date", "first_air_date") : sortBy;
      const data = await tmdb("/discover/" + mediaType, {
        with_watch_providers: String(id),
        watch_region: "US",
        sort_by: dateSort,
        page: String(page),
        include_adult: "false",
      });
      renderGrid(grid, data.results || [], mediaType);
      if (label) label.textContent = "Page " + data.page + " / " + (data.total_pages || 1) + " · " + netName;
      if (prev) prev.disabled = page <= 1;
      if (next) next.disabled = page >= (data.total_pages || 1);
    } catch (err) {
      console.error(err);
      if (grid) grid.innerHTML = '<p class="empty">Failed to load network titles.</p>';
    }
  }

  if (sort) {
    sort.addEventListener("change", () => {
      sortBy = sort.value;
      page = 1;
      load();
    });
  }
  if (prev)
    prev.addEventListener("click", () => {
      if (page > 1) {
        page--;
        load();
      }
    });
  if (next)
    next.addEventListener("click", () => {
      page++;
      load();
    });
  load();
}

function bootNetworkHub() {
  const box = qs("#browse-links");
  if (!box) return;
  if (typeof NETWORK_PAGES !== "undefined" && NETWORK_PAGES.length) {
    box.innerHTML = NETWORK_PAGES.map(function (n) {
      return '<a class="chip filter-btn" href="' + networkHref(n) + '">' + escapeHtml(n.name) + "</a>";
    }).join("");
    return;
  }
  box.innerHTML = '<p class="loading">Loading...</p>';
  tmdb("/watch/providers/movie", { watch_region: "US" })
    .then(function (data) {
      const list = (data.results || []).slice(0, 32);
      box.innerHTML = list
        .map(function (p) {
          return (
            '<a class="chip filter-btn" href="' + networkHref(p) + '">' + escapeHtml(p.provider_name) + "</a>"
          );
        })
        .join("");
    })
    .catch(function () {
      box.innerHTML = '<p class="empty">Could not load networks.</p>';
    });
}

async function bootHome() {
  applyPageSeo({
    title: SITE_NAME + " - Watch Free HD Movies & TV Shows Online",
    description: "Browse trending movies and TV shows on " + SITE_NAME + ". Discover latest releases, popular series, top-rated titles, and new episodes to stream free in HD.",
    canonical: SITE_URL + "/home/",
    robots: "index, follow",
    syncH1: false,
  });
  setPageH1("Watch Free HD Movies & TV Shows Online");

  paintStudiosRow();

  const rows = [
    ["#trendingGrid", () => tmdb("/trending/all/week"), null, 24],
    ["#suggestionsGrid", () => tmdb("/movie/popular"), "movie", 24],
    ["#top10Grid", () => tmdb("/movie/top_rated"), "movie", 10],
    ["#latestMoviesGrid", () => tmdb("/movie/now_playing"), "movie", 24],
    ["#latestTVGrid", () => tmdb("/tv/on_the_air"), "tv", 24],
    ["#comingSoonGrid", () => tmdb("/movie/upcoming"), "movie", 24],
    ["#genreActionGrid", () => tmdb("/discover/movie", { with_genres: "28", sort_by: "popularity.desc" }), "movie", 18],
    ["#genreComedyGrid", () => tmdb("/discover/movie", { with_genres: "35", sort_by: "popularity.desc" }), "movie", 18],
    ["#genreHorrorGrid", () => tmdb("/discover/movie", { with_genres: "27", sort_by: "popularity.desc" }), "movie", 18],
    ["#genreRomanceGrid", () => tmdb("/discover/movie", { with_genres: "10749", sort_by: "popularity.desc" }), "movie", 18],
    ["#genreScifiGrid", () => tmdb("/discover/movie", { with_genres: "878", sort_by: "popularity.desc" }), "movie", 18],
  ];

  let featuredDone = false;

  for (const [sel, loader, hint, limit] of rows) {
    const el = qs(sel);
    if (!el) continue;
    try {
      const data = await loader();
      const results = data.results || [];
      if (!featuredDone && sel === "#trendingGrid" && results.length) {
        const featureList = results.filter(
          (r) => r.backdrop_path && (r.media_type === "movie" || r.media_type === "tv" || r.title || r.name)
        );
        const feature = featureList[0] || results[0];
        paintFeaturedHero(feature);
        wireFeaturedThumbs(featureList.length ? featureList : results);
        featuredDone = true;
      }
      renderGrid(el, results.slice(0, limit), hint);
    } catch (err) {
      console.error(err);
      el.innerHTML = `<p class="empty">Could not load this row.</p>`;
    }
  }
  wireAllRowSliders();
}

/* -------- Discover list (movies / tv) - Redflix dropdown filters -------- */
function bootDiscover() {
  const type = document.body.dataset.type === "tv" ? "tv" : "movie";
  const discoverTitle = type === "tv" ? SITE_NAME + " - Watch Free TV Series & Shows Online in HD" : SITE_NAME + " - Watch Free HD Movies Online - Trending & New";
  const discoverDesc = type === "tv"
    ? "Watch free TV series and shows on " + SITE_NAME + ". Browse trending seasons, new episodes, popular genres, and top-rated series streaming in HD."
    : "Explore free HD movies on " + SITE_NAME + ". Browse trending films, blockbuster new releases, top-rated hits, and every genre updated daily for instant streaming.";
  const discoverH1 = type === "tv" ? "Watch Free TV Series & Shows Online" : "Watch Free HD Movies Online";
  applyPageSeo({
    title: discoverTitle,
    description: discoverDesc,
    canonical: type === "tv" ? SITE_URL + "/tv-shows/" : SITE_URL + "/movies/",
    robots: "index, follow",
    syncH1: false,
  });
  setPageH1(discoverH1);

  const genres = type === "tv" ? TV_GENRES : MOVIE_GENRES;
  let page = 1;
  let genreId = "";
  let year = "";
  let country = "";
  let sortBy = "popularity.desc";

  const grid = qs("#list-grid");
  const label = qs("#page-label");
  const prev = qs("#prev-page");
  const next = qs("#next-page");
  const sectionHead = qs(".content-section > .section-header");

  const yearOpts = (typeof YEAR_PAGES !== "undefined" ? YEAR_PAGES : [])
    .map((y) => `<option value="${y.year}">${y.year}</option>`)
    .join("");
  const countryOpts = (typeof COUNTRY_PAGES !== "undefined" ? COUNTRY_PAGES : [])
    .map((c) => `<option value="${escapeHtml(c.code)}">${escapeHtml(c.name)}</option>`)
    .join("");
  const genreOpts = genres
    .map((g) => `<option value="${g.id}">${escapeHtml(g.name)}</option>`)
    .join("");

  const dateSort =
    type === "tv"
      ? `<option value="first_air_date.desc">Newest</option>`
      : `<option value="primary_release_date.desc">Newest</option>
         <option value="revenue.desc">Box office</option>`;

  if (sectionHead) {
    sectionHead.innerHTML = `
      <div class="browse-toolbar rf-discover-filters" id="rf-filters">
        <div class="browse-field">
          <span class="browse-field-label">Genre</span>
          <select id="filter-genre" aria-label="Genre">
            <option value="">All genres</option>
            ${genreOpts}
          </select>
        </div>
        <div class="browse-field">
          <span class="browse-field-label">Year</span>
          <select id="filter-year" aria-label="Year">
            <option value="">All years</option>
            ${yearOpts}
          </select>
        </div>
        <div class="browse-field">
          <span class="browse-field-label">Country</span>
          <select id="filter-country" aria-label="Country">
            <option value="">All countries</option>
            ${countryOpts}
          </select>
        </div>
        <div class="browse-field">
          <span class="browse-field-label">Sort by</span>
          <select id="sort-by" aria-label="Sort by">
            <option value="popularity.desc">Most Popular</option>
            <option value="vote_average.desc">Top rated</option>
            ${dateSort}
          </select>
        </div>
        <div class="browse-field browse-field--action">
          <span class="browse-field-label">&nbsp;</span>
          <button type="button" class="filter-reset-btn" id="filter-reset">Reset</button>
        </div>
      </div>`;
  }

  const genreSel = qs("#filter-genre");
  const yearSel = qs("#filter-year");
  const countrySel = qs("#filter-country");
  const sortSel = qs("#sort-by");
  const resetBtn = qs("#filter-reset");

  async function load() {
    if (!grid) return;
    grid.innerHTML = `<p class="loading">Loading...</p>`;
    try {
      const params = {
        page: String(page),
        sort_by: sortBy,
        include_adult: "false",
      };
      if (genreId) params.with_genres = genreId;
      if (year) {
        if (type === "tv") params.first_air_date_year = year;
        else params.primary_release_year = year;
      }
      if (country) params.with_origin_country = country;

      const data = await tmdb(`/discover/${type}`, params);
      renderGrid(grid, data.results || [], type);
      if (label) label.textContent = `Page ${data.page} / ${data.total_pages}`;
      if (prev) prev.disabled = page <= 1;
      if (next) next.disabled = page >= (data.total_pages || 1);
    } catch (err) {
      console.error(err);
      grid.innerHTML = `<p class="empty">Failed to load.</p>`;
    }
  }

  function applyFiltersFromUI() {
    genreId = genreSel?.value || "";
    year = yearSel?.value || "";
    country = countrySel?.value || "";
    sortBy = sortSel?.value || "popularity.desc";
    page = 1;
    load();
  }

  genreSel?.addEventListener("change", applyFiltersFromUI);
  yearSel?.addEventListener("change", applyFiltersFromUI);
  countrySel?.addEventListener("change", applyFiltersFromUI);
  sortSel?.addEventListener("change", applyFiltersFromUI);
  resetBtn?.addEventListener("click", () => {
    if (genreSel) genreSel.value = "";
    if (yearSel) yearSel.value = "";
    if (countrySel) countrySel.value = "";
    if (sortSel) sortSel.value = "popularity.desc";
    applyFiltersFromUI();
  });
  prev?.addEventListener("click", () => {
    page -= 1;
    load();
  });
  next?.addEventListener("click", () => {
    page += 1;
    load();
  });
  load();
}

/* -------- Top IMDB-style (TMDB top rated) -------- */
function bootTop() {
  const topTitle = "Watch Free Top Rated TV Shows & Movies";
  applyPageSeo({ title: topTitle, description: "Browse top-rated movies and TV shows on " + SITE_NAME + ". Discover critically acclaimed titles streaming free in HD.", canonical: SITE_URL + "/top-rated/", robots: "index, follow" });
  setPageH1(topTitle);

  let tab = "movie";
  let page = 1;
  const grid = qs("#list-grid");
  const label = qs("#page-label");
  const prev = qs("#prev-page");
  const next = qs("#next-page");

  function setTabs() {
    qsa("[data-top-tab]").forEach((b) => {
      b.classList.toggle("active", b.dataset.topTab === tab);
    });
  }

  async function load() {
    grid.innerHTML = `<p class="loading">Loading...</p>`;
    setTabs();
    try {
      const data = await tmdb(`/${tab}/top_rated`, { page: String(page) });
      renderGrid(grid, data.results || [], tab);
      if (label) label.textContent = `Page ${data.page} / ${data.total_pages}`;
      if (prev) prev.disabled = page <= 1;
      if (next) next.disabled = page >= (data.total_pages || 1);
    } catch (err) {
      console.error(err);
      grid.innerHTML = `<p class="empty">Failed to load.</p>`;
    }
  }

  qsa("[data-top-tab]").forEach((b) => {
    b.addEventListener("click", () => {
      tab = b.dataset.topTab;
      page = 1;
      load();
    });
  });
  prev?.addEventListener("click", () => {
    page -= 1;
    load();
  });
  next?.addEventListener("click", () => {
    page += 1;
    load();
  });
  load();
}

/* -------- Search -------- */
async function bootSearch() {
  const params = new URLSearchParams(location.search);
  const q = (params.get("q") || "").trim();
  const grid = qs("#search-grid");
  const title = qs("#search-title");
  const input = qs('input[name="q"]');
  if (title) title.textContent = q ? `Results for "${q}"` : "Search";
  if (input && q) input.value = q;
  if (!q) {
    grid.innerHTML = `<p class="empty">Type a movie or TV show name to search.</p>`;
    applyPageSeo({
      title: `${SITE_NAME} - Search`,
      description: "Search movies and TV shows on " + SITE_NAME + ". Find titles fast and stream popular picks free in HD.",
      canonical: `${SITE_URL}/search`,
      robots: "index, follow",
    });
    return;
  }
  setMeta("robots", "noindex, follow");
  setCanonical(`${SITE_URL}/search`);
  grid.innerHTML = `<p class="loading">Searching...</p>`;
  try {
    const data = await tmdb("/search/multi", { query: q, include_adult: "false" });
    const items = (data.results || []).filter((r) => r.media_type === "movie" || r.media_type === "tv");
    renderGrid(grid, items);
  } catch (err) {
    console.error(err);
    grid.innerHTML = `<p class="empty">Search failed.</p>`;
  }
}

/* -------- Details -------- */
function mediaTypeLabel(details, itemType) {
  if (itemType === "movie") return "Movie";
  if (details.type) return details.type;
  return "TV Series";
}

async function bootDetails() {
  const params = new URLSearchParams(location.search);
  const itemId = params.get("id");
  const itemType = params.get("type") === "tv" ? "tv" : "movie";
  const box = qs("#detail-container");
  if (!itemId) {
    box.innerHTML = `<p class="empty">Missing id.</p>`;
    return;
  }
  box.innerHTML = `<p class="loading">Loading details...</p>`;

  try {
    const [details, credits, keywordsData, similar, external] = await Promise.all([
      tmdb(`/${itemType}/${itemId}`),
      tmdb(`/${itemType}/${itemId}/credits`),
      tmdb(`/${itemType}/${itemId}/keywords`),
      tmdb(`/${itemType}/${itemId}/similar`),
      tmdb(`/${itemType}/${itemId}/external_ids`).catch(() => ({})),
    ]);

    const title = details.title || details.name || "Untitled";
    const originalName = details.original_title || details.original_name || "";
    const date = details.release_date || details.first_air_date || "";
    const year = yearOf(date);
    const rating = details.vote_average ? details.vote_average.toFixed(1) : "N/A";
    const runtime = details.runtime
      ? `${Math.floor(details.runtime / 60)}h ${details.runtime % 60}m`
      : details.episode_run_time?.[0]
        ? `${details.episode_run_time[0]}m / ep`
        : "-";
    const creators = (details.created_by || []).map((c) => c.name);
    const directors = (credits.crew || []).filter((c) => c.job === "Director").map((c) => c.name);
    const cast = (credits.cast || []).slice(0, 10);
    const networks = (details.networks || []).map((n) => n.name).join(", ");
    const keywords = (keywordsData.keywords || keywordsData.results || []).slice(0, 20);
    const typeLabel = mediaTypeLabel(details, itemType);
    const imdbId = external.imdb_id || "";

    function getWatchPayload() {
      const s = qs("#season-select")?.value || "1";
      const e = qs("#episode-select")?.value || "1";
      return {
        id: itemId,
        type: itemType,
        title,
        imdb: imdbId,
        season: s,
        episode: e,
      };
    }

    let seasonsHtml = "";
    if (itemType === "tv" && details.number_of_seasons > 0) {
      const seasonOpts = Array.from({ length: details.number_of_seasons }, (_, i) => i + 1)
        .map((n) => `<option value="${n}">Season ${n}</option>`)
        .join("");
      seasonsHtml = `
        <div class="season-block">
          <label class="sr-only" for="season-select">Season</label>
          <select id="season-select">${seasonOpts}</select>
          <select id="episode-select"><option>Loading episodes...</option></select>
        </div>`;
    }

    document.title = `${SITE_NAME} - ${title}`;
    const overview = (details.overview || "").trim();
    const seoDesc = overview
      ? overview.slice(0, 155) + (overview.length > 155 ? "..." : "")
      : `Watch ${title} on CineHD. Browse details, cast, and stream in HD.`;
    applyPageSeo({
      title: `${SITE_NAME} - ${title}`,
      description: seoDesc,
      canonical: `${SITE_URL}/details?id=${encodeURIComponent(itemId)}&type=${itemType}`,
      ogImage: details.poster_path ? posterUrl(details.poster_path, "w500") : undefined,
      robots: "index, follow",
      ogType: itemType === "tv" ? "video.tv_show" : "video.movie",
      syncH1: false,
    });
    box.innerHTML = `
      <section class="detail-hero">
        ${details.backdrop_path ? `<img class="detail-backdrop" src="${posterUrl(details.backdrop_path, "original")}" alt="">` : ""}
        <div class="detail-content">
          <div class="detail-poster-container">
            <img class="detail-poster" src="${posterUrl(details.poster_path, "w500")}" alt="${escapeHtml(title)}">
          </div>
          <div class="detail-info">
            <h1 class="detail-title">${escapeHtml(title)}</h1>
            ${details.tagline ? `<p class="detail-tagline">"${escapeHtml(details.tagline)}"</p>` : ""}
            <div class="detail-meta">
              <div class="rating-large">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
                <span>${rating}</span>
              </div>
              <div class="meta-item"><span>${escapeHtml(year || "N/A")}</span></div>
              <div class="meta-item"><span>${escapeHtml(runtime)}</span></div>
              ${details.status ? `<div class="meta-item"><span>${escapeHtml(details.status)}</span></div>` : ""}
            </div>
            <div class="detail-badges">
              <span class="badge quality">HD</span>
              <span class="badge">${escapeHtml(typeLabel)}</span>
              <span class="badge">${itemType === "tv" ? "TV" : "MOVIE"}</span>
            </div>
            ${seasonsHtml}
            <div class="detail-actions">
              <button type="button" class="btn-primary" id="watch-now-btn">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>
                <span>Watch Now</span>
              </button>
            </div>
            ${details.overview ? `<div class="detail-overview"><h2>Overview</h2><p>${escapeHtml(details.overview)}</p></div>` : ""}
            ${details.genres?.length ? `<div class="detail-genres">${details.genres.map((g) => {
              const slug = typeof toSlug === "function" ? toSlug(g.name) : "";
              const href = slug ? `/genre/${slug}` : "/genre";
              return `<a class="genre-tag" href="${href}">${escapeHtml(g.name)}</a>`;
            }).join("")}</div>` : ""}
            <div class="detail-extra">
              <div class="info-item"><div class="info-label">Type</div><div class="info-value">${escapeHtml(typeLabel)}</div></div>
              <div class="info-item"><div class="info-label">Original Language</div><div class="info-value">${escapeHtml(langName(details.original_language))}</div></div>
              ${originalName ? `<div class="info-item"><div class="info-label">Original Name</div><div class="info-value">${escapeHtml(originalName)}</div></div>` : ""}
              ${details.status ? `<div class="info-item"><div class="info-label">Status</div><div class="info-value">${escapeHtml(details.status)}</div></div>` : ""}
              ${networks ? `<div class="info-item"><div class="info-label">Network</div><div class="info-value">${escapeHtml(networks)}</div></div>` : ""}
              ${creators.length ? `<div class="info-item"><div class="info-label">Creator</div><div class="info-value">${escapeHtml(creators.join(", "))}</div></div>` : ""}
              ${directors.length ? `<div class="info-item"><div class="info-label">Director</div><div class="info-value">${escapeHtml(directors.slice(0, 3).join(", "))}</div></div>` : ""}
              ${details.number_of_seasons ? `<div class="info-item"><div class="info-label">Seasons</div><div class="info-value">${details.number_of_seasons}</div></div>` : ""}
              ${details.number_of_episodes ? `<div class="info-item"><div class="info-label">Episodes</div><div class="info-value">${details.number_of_episodes}</div></div>` : ""}
            </div>
            ${keywords.length ? `<div class="detail-overview" style="margin-top:1.5rem"><h2>Keywords</h2><div class="detail-genres">${keywords.map((k) => `<a class="genre-tag" href="${keywordHref(k)}">${escapeHtml(k.name)}</a>`).join("")}</div></div>` : ""}
            ${cast.length ? `<div class="detail-cast" style="margin-top:1.75rem"><h2>Cast</h2><div class="cast-grid">${cast.map((p) => `<a class="cast-card" href="${castHref(p)}"><img class="cast-photo" src="${p.profile_path ? posterUrl(p.profile_path) : "/assets/logo.png"}" alt="${escapeHtml(p.name)}" loading="lazy"><div class="cast-name">${escapeHtml(p.name)}</div><div class="cast-character">${escapeHtml(p.character || "")}</div></a>`).join("")}</div></div>` : ""}
          </div>
        </div>
      </section>
      <section class="content-section">
        <div class="container">
          <div class="section-header"><h2 class="section-title">More like this</h2></div>
          <div id="similar-grid" class="movies-grid"></div>
        </div>
      </section>`;

    renderGrid(qs("#similar-grid"), (similar.results || []).slice(0, 12), itemType);

    qs("#watch-now-btn")?.addEventListener("click", () => {
      openPlayerOnce(getWatchPayload());
    });

    if (itemType === "tv" && details.number_of_seasons > 0) {
      const seasonSelect = qs("#season-select");
      const episodeSelect = qs("#episode-select");
      async function loadSeason(n) {
        episodeSelect.innerHTML = `<option>Loading...</option>`;
        try {
          const season = await tmdb(`/tv/${itemId}/season/${n}`);
          const eps = season.episodes || [];
          episodeSelect.innerHTML = eps.length
            ? eps
                .map(
                  (ep) =>
                    `<option value="${ep.episode_number}">E${ep.episode_number}${ep.name ? " - " + escapeHtml(ep.name) : ""}</option>`
                )
                .join("")
            : `<option value="1">No episodes</option>`;
        } catch {
          episodeSelect.innerHTML = `<option value="1">Failed</option>`;
        }
      }
      seasonSelect?.addEventListener("change", () => loadSeason(seasonSelect.value));
      loadSeason(1);
    }
  } catch (err) {
    console.error(err);
    box.innerHTML = `<p class="empty">Failed to load details.</p>`;
  }
}

/* -------- Browse hubs (genre / year / country indexes) -------- */
function bootBrowseHub() {
  const kind = document.body.dataset.browse || "genre";
  const box = qs("#browse-links");
  if (!box) return;
  let items = [];
  let hrefOf = () => "#";
  if (kind === "genre") {
    items = typeof GENRE_PAGES !== "undefined" ? GENRE_PAGES : [];
    hrefOf = (it) => `/genre/${it.slug}`;
  } else if (kind === "year") {
    items = typeof YEAR_PAGES !== "undefined" ? YEAR_PAGES : [];
    hrefOf = (it) => `/year/${it.slug}`;
  } else if (kind === "country") {
    items = typeof COUNTRY_PAGES !== "undefined" ? COUNTRY_PAGES : [];
    hrefOf = (it) => `/country/${it.slug}`;
  }
  box.innerHTML = items
    .map(
      (it) =>
        `<a class="chip filter-btn" href="${hrefOf(it)}">${escapeHtml(it.name)}</a>`
    )
    .join("");
}

/* -------- Category list (genre / year / country) - TMDB discover -------- */
function bootBrowse() {
  const kind = document.body.dataset.browse; // genre | year | country
  const slug = String(document.body.dataset.slug || "").toLowerCase();
  const type = document.body.dataset.type === "tv" ? "tv" : "movie";
  let page = 1;
  let sortBy = "popularity.desc";

  const grid = qs("#list-grid");
  const label = qs("#page-label");
  const titleEl = qs("#page-title");
  const chips = qs("#browse-chips");
  const sort = qs("#sort-by");
  const prev = qs("#prev-page");
  const next = qs("#next-page");

  let filter = null;
  let heading = "Browse";

  if (kind === "genre") {
    filter = (typeof GENRE_PAGES !== "undefined" ? GENRE_PAGES : []).find((g) => g.slug === slug);
    if (!filter) {
      grid.innerHTML = `<p class="empty">Unknown genre.</p>`;
      return;
    }
    heading = watchFreeTitle(filter.name);
  } else if (kind === "year") {
    filter = (typeof YEAR_PAGES !== "undefined" ? YEAR_PAGES : []).find((y) => y.slug === slug);
    if (!filter) {
      grid.innerHTML = `<p class="empty">Unknown year.</p>`;
      return;
    }
    heading = "Watch Free Movies & TV Shows From " + String(filter.year);
  } else if (kind === "country") {
    filter = (typeof COUNTRY_PAGES !== "undefined" ? COUNTRY_PAGES : []).find((c) => c.slug === slug);
    if (!filter) {
      grid.innerHTML = `<p class="empty">Unknown country.</p>`;
      return;
    }
    heading = watchFreeTitle(filter.name);
  } else {
    grid.innerHTML = `<p class="empty">Invalid browse page.</p>`;
    return;
  }

  if (titleEl) titleEl.textContent = heading;

  const pathBase =
    kind === "genre" ? "genre" : kind === "year" ? "year" : "country";
  const pretty = `${SITE_URL}/${pathBase}/${slug}`;
  const topic =
    kind === "year"
      ? String(filter.year)
      : filter && filter.name
        ? filter.name
        : String(heading || "").replace(/^Watch Free\s+/i, "").replace(/\s+Movies & TV Shows Online.*$/i, "").trim();
  let seoDesc = "";
  if (kind === "genre") {
    seoDesc =
      "Explore " +
      topic +
      " movies and TV shows on " +
      SITE_NAME +
      ". Find popular " +
      topic +
      " hits, underrated picks, and new releases streaming free in HD.";
  } else if (kind === "year") {
    seoDesc =
      "Watch movies and TV shows released in " +
      topic +
      " on " +
      SITE_NAME +
      ". Browse " +
      topic +
      " titles, popular picks, and top-rated releases free in HD.";
  } else {
    seoDesc =
      "Discover movies and TV shows from " +
      topic +
      " on " +
      SITE_NAME +
      ". Stream popular " +
      topic +
      " titles and international hits free in HD.";
  }
  applyPageSeo({
    title: `${SITE_NAME} - ${heading} - Watch Online HD`,
    description: seoDesc,
    canonical: pretty,
    robots: "index, follow",
  });

  if (chips) {
    chips.hidden = true;
    chips.innerHTML = "";
  }

  async function load() {
    grid.innerHTML = `<p class="loading">Loading...</p>`;
    try {
      const params = {
        page: String(page),
        sort_by: sortBy,
        include_adult: "false",
      };
      if (kind === "genre") params.with_genres = String(filter.id);
      if (kind === "year") {
        if (type === "tv") params.first_air_date_year = String(filter.year);
        else params.primary_release_year = String(filter.year);
      }
      if (kind === "country") params.with_origin_country = filter.code;

      const data = await tmdb(`/discover/${type}`, params);
      renderGrid(grid, data.results || [], type);
      if (label) label.textContent = `Page ${data.page} / ${data.total_pages || 1}`;
      if (prev) prev.disabled = page <= 1;
      if (next) next.disabled = page >= (data.total_pages || 1);
    } catch (err) {
      console.error(err);
      grid.innerHTML = `<p class="empty">Failed to load.</p>`;
    }
  }

  sort?.addEventListener("change", () => {
    sortBy = sort.value;
    page = 1;
    load();
  });
  prev?.addEventListener("click", () => {
    page -= 1;
    load();
  });
  next?.addEventListener("click", () => {
    page += 1;
    load();
  });
  load();
}

/* -------- Cast person page (on-demand URL) -------- */
async function bootCast() {
  const parts = location.pathname.split("/").filter(Boolean);
  const seg = parts[parts.length - 1] || "";
  const id =
    document.body.dataset.id ||
    idFromSlug(seg) ||
    new URLSearchParams(location.search).get("id") ||
    "";
  const grid = qs("#list-grid");
  const titleEl = qs("#page-title");
  const metaEl = qs("#cast-bio");
  const photoEl = qs("#cast-photo");
  if (!id) {
    if (grid) grid.innerHTML = `<p class="empty">Missing cast id.</p>`;
    return;
  }
  if (grid) grid.innerHTML = `<p class="loading">Loading...</p>`;
  try {
    const [person, credits] = await Promise.all([
      tmdb(`/person/${id}`),
      tmdb(`/person/${id}/movie_credits`),
    ]);
    const name = person.name || "Cast";
    const slugPath = typeof toSlug === "function" ? `${toSlug(name)}-${id}` : id;
    applyPageSeo({
      title: `${SITE_NAME} - ${name} Movies - Watch Online`,
      description: `Watch movies starring ${name} on ${SITE_NAME}. Browse their filmography, popular credits, and top-rated titles free in HD.`,
      canonical: `${SITE_URL}/cast/${slugPath}`,
      ogImage: person.profile_path ? posterUrl(person.profile_path, "w500") : undefined,
      robots: "index, follow",
    });
    if (titleEl) titleEl.textContent = `${name} - Movies`;
    if (photoEl && person.profile_path) {
      photoEl.src = posterUrl(person.profile_path, "w342");
      photoEl.alt = name;
      photoEl.hidden = false;
    }
    if (metaEl) {
      const bits = [person.known_for_department, person.birthday, person.place_of_birth].filter(Boolean);
      metaEl.innerHTML = bits.length
        ? `<p class="page-info">${escapeHtml(bits.join(" · "))}</p>` +
          (person.biography
            ? `<p class="page-info" style="max-width:50rem">${escapeHtml(person.biography.slice(0, 320))}${person.biography.length > 320 ? "..." : ""}</p>`
            : "")
        : "";
    }
    const seen = new Set();
    const movies = [...(credits.cast || []), ...(credits.crew || [])]
      .filter((m) => {
        if (!m || !m.id || seen.has(m.id)) return false;
        seen.add(m.id);
        return true;
      })
      .sort((a, b) => (b.popularity || 0) - (a.popularity || 0));
    renderGrid(grid, movies.slice(0, 40), "movie");
  } catch (err) {
    console.error(err);
    if (grid) grid.innerHTML = `<p class="empty">Failed to load cast.</p>`;
  }
}

/* -------- Keyword page (on-demand URL) -------- */
function bootKeyword() {
  const parts = location.pathname.split("/").filter(Boolean);
  const seg = parts[parts.length - 1] || "";
  const id =
    document.body.dataset.id ||
    idFromSlug(seg) ||
    new URLSearchParams(location.search).get("id") ||
    "";
  const grid = qs("#list-grid");
  const titleEl = qs("#page-title");
  const label = qs("#page-label");
  const prev = qs("#prev-page");
  const next = qs("#next-page");
  const sort = qs("#sort-by");
  if (!id) {
    if (grid) grid.innerHTML = `<p class="empty">Missing keyword id.</p>`;
    return;
  }
  let page = 1;
  let sortBy = "popularity.desc";
  let kwName = "Keyword";

  async function load() {
    if (grid) grid.innerHTML = `<p class="loading">Loading...</p>`;
    try {
      if (page === 1) {
        try {
          const kw = await tmdb(`/keyword/${id}`);
          kwName = kw.name || kwName;
        } catch (_) {}
      }
      const slugPath = typeof toSlug === "function" ? `${toSlug(kwName)}-${id}` : id;
      applyPageSeo({
        title: `${SITE_NAME} - ${kwName} Movies - Watch Online`,
        description: `Find movies tagged "${kwName}" on ${SITE_NAME}. Explore related films, popular matches, and top-rated titles free in HD.`,
        canonical: `${SITE_URL}${location.pathname.endsWith("/") ? location.pathname : location.pathname + "/"}`,
        robots: "index, follow",
      });
      if (titleEl) titleEl.textContent = watchFreeTitle(kwName);
      const data = await tmdb("/discover/movie", {
        with_keywords: String(id),
        sort_by: sortBy,
        page: String(page),
        include_adult: "false",
      });
      renderGrid(grid, data.results || [], "movie");
      if (label) label.textContent = `Page ${data.page} / ${data.total_pages || 1}`;
      if (prev) prev.disabled = page <= 1;
      if (next) next.disabled = page >= (data.total_pages || 1);
    } catch (err) {
      console.error(err);
      if (grid) grid.innerHTML = `<p class="empty">Failed to load keyword movies.</p>`;
    }
  }

  sort?.addEventListener("change", () => {
    sortBy = sort.value;
    page = 1;
    load();
  });
  prev?.addEventListener("click", () => {
    page -= 1;
    load();
  });
  next?.addEventListener("click", () => {
    page += 1;
    load();
  });
  load();
}

/* -------- Popular cast hub -------- */
async function bootCastHub() {
  const box = qs("#browse-links") || qs("#list-grid");
  if (!box) return;
  box.innerHTML = `<p class="loading">Loading popular cast...</p>`;
  try {
    if (typeof CAST_PAGES !== "undefined" && CAST_PAGES.length) {
      box.className = "cast-grid";
      box.style.cssText = "max-width:1400px;margin:0 auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:1rem";
      box.innerHTML = CAST_PAGES.map((p) => `<a class="cast-card" href="${castHref(p)}"><div class="cast-name">${escapeHtml(p.name)}</div></a>`).join("");
      return;
    }
    const data = await tmdb("/person/popular", { page: "1" });
    const people = data.results || [];
    box.className = "cast-grid";
    box.style.cssText = "max-width:1400px;margin:0 auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:1rem";
    box.innerHTML = people
      .map(
        (p) =>
          `<a class="cast-card" href="${castHref(p)}">
            <img class="cast-photo" src="${p.profile_path ? posterUrl(p.profile_path) : "/assets/logo.png"}" alt="${escapeHtml(p.name)}" loading="lazy">
            <div class="cast-name">${escapeHtml(p.name)}</div>
          </a>`
      )
      .join("");
  } catch (err) {
    console.error(err);
    box.innerHTML = `<p class="empty">Could not load popular cast.</p>`;
  }
}

document.addEventListener("DOMContentLoaded", () => {
  wireChrome();
  const page = document.body.dataset.page;
  const hasId = !!(new URLSearchParams(location.search).get("id"));
  if (page === "home") bootHome();
  else if (page === "network") bootNetwork();
  else if (page === "network-hub") bootNetworkHub();
  else if (page === "discover") bootDiscover();
  else if (page === "top") bootTop();
  else if (page === "search") bootSearch();
  else if (page === "details") bootDetails();
  else if (page === "browse-hub") bootBrowseHub();
  else if (page === "browse") bootBrowse();
  else if (page === "cast") bootCast();
  else if (page === "keyword") bootKeyword();
  else if (page === "cast-hub") bootCastHub();
  else if (page === "cast-or-hub") {
    if (hasId) {
      qs("#cast-hub")?.setAttribute("hidden", "");
      qs(".page-info") && null;
      const hub = qs("#browse-links");
      if (hub) hub.hidden = true;
      const hubWrap = qs("#cast-hub");
      if (hubWrap) hubWrap.hidden = true;
      const block = qs("#cast-person-block");
      if (block) block.hidden = false;
      bootCast();
    } else bootCastHub();
  } else if (page === "keyword-or-hub") {
    if (hasId) {
      const hubWrap = qs("#keyword-hub");
      if (hubWrap) hubWrap.hidden = true;
      const block = qs("#keyword-block");
      if (block) block.hidden = false;
      bootKeyword();
    } else {
      const box = qs("#browse-links");
      if (box && typeof KEYWORD_PAGES !== "undefined") {
        box.innerHTML = KEYWORD_PAGES.map(
          (k) => `<a class="chip filter-btn" href="${keywordHref(k)}">${escapeHtml(k.name)}</a>`
        ).join("");
      }
    }
  }
});
