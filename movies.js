/**
 * CINEHD MOVIES CATALOG ENGINE (movies.js)
 * Cyber Obsidian Edition - High-performance movie browsing, filtering, and infinite "Load More" pagination.
 */

(function () {
  'use strict';

  const TMDB_KEY = '26eca294d39ba7d5045f8f78840603fc';
  const BASE_URL = 'https://api.themoviedb.org/3';
  const IMG_PREFIX = 'https://image.tmdb.org/t/p/w500';
  const FALLBACK_POSTER = 'https://placehold.co/400x600/0c1017/06b6d4?text=CineHD+Movie';

  // DOM Elements
  const gridEl = document.getElementById('movies-catalog-grid');
  const countBadgeEl = document.getElementById('movies-count-badge');
  const noResultsEl = document.getElementById('no-results-msg');
  const loadMoreSection = document.getElementById('load-more-section');
  const loadMoreBtn = document.getElementById('load-more-btn');
  const loadMoreIcon = document.getElementById('load-more-icon');
  const loadMoreSpinner = document.getElementById('load-more-spinner');

  const filterForm = document.getElementById('catalog-filter-form');
  const searchInput = document.getElementById('filter-search');
  const navSearchInput = document.getElementById('nav-search-input');
  const genreSelect = document.getElementById('filter-genre');
  const sortSelect = document.getElementById('filter-sort');
  const yearSelect = document.getElementById('filter-year');
  const ratingSelect = document.getElementById('filter-rating');

  // State Management
  let currentPage = 1;
  let totalPages = 1;
  let totalResults = 0;
  let totalLoadedCount = 0;
  let isLoading = false;

  // CineHD Global SafeSearch & Universal Adult/Nudity Filter Shield
  const ADULT_EXCLUDE_KEYWORDS = '281741|359980|359981|380575|380475|367629|256466|207767|325693|155477|282903|347060|354470|158713|445|4378';
  const RESTRICTED_QUERY_REGEX = /\b(erotic[a-z]*|erotique|erotismo|erotika|eroticism|softcore|hardcore|porn[a-z]*|hentai|xxx|ecchi|nud[a-z]*|naked|sex[a-z]*|sensual[a-z]*|steamy[a-z]*|seduct[a-z]*|voyeur[a-z]*|bdsm|bondage|fetish|striptease|stripper|escort[a-z]*|prostitut[a-z]*|call\s*girl[a-z]*|gigolo|brothel|desires?|lust[a-z]*|carnal|fake\s*profile|perfil\s*falso|50\s*shades|fifty\s*shades|365\s*(days?|dni|giorni|jours|dias|días)|nymphomaniac|caligula|salo\b|emmanuelle|unrated|unfaith[a-z]*|adulter[a-z]*|infidelity|extramarital|mistress[a-z]*|pink\s*film|roman\s*porno|taboo|threesome|orgy|orgies|swinger[a-z]*|orgasm[a-z]*|topless|passion[a-z]*|intima[a-z]*|love\s*island|too\s*hot\s*to\s*handle|temptation\s*island|naked\s*attraction|milf\s*manor|ex\s*on\s*the\s*beach|fboy\s*island|dating\s*naked|singles?\s*inferno|paradise\s*hotel|deep\s*fake\s*love|falso\s*amor|dated\s*(&|and)\s*related|are\s*you\s*the\s*one)\b/i;
  const RESTRICTED_TITLE_REGEX = /\b(erotic[a-z]*|erotique|erotismo|erotika|eroticism|softcore|hardcore|porn[a-z]*|hentai|xxx|ecchi|nud[a-z]*|naked|sensual[a-z]*|steamy[a-z]*|seduct[a-z]*|voyeur[a-z]*|bdsm|bondage|fetish|striptease|stripper|escort[a-z]*|prostitut[a-z]*|call\s*girl[a-z]*|gigolo|brothel|fake\s*profile|perfil\s*falso|[a-z]*\s*desires?|unrated\s*(cut|edition|version)|50\s*shades|fifty\s*shades|365\s*(days?|dni|giorni|jours|dias|días)|nymphomaniac|caligula|salo\b|emmanuelle|sex\s*(scene|tape|diary|diaries|doll|life|and|with|crazed|maniac|drive|lies|worker|work|addict)|red\s*shoe\s*diaries|hotel\s*erotica|passion\s*cove|carnal\s*(desires?|instinct|knowledge)|poison\s*ivy\b|unfaith[a-z]*|adulter[a-z]*|infidelity|extramarital|mistress[a-z]*|pink\s*film|roman\s*porno|taboo|threesome|orgy|orgies|swinger[a-z]*|orgasm[a-z]*|topless|heat\s*of\s*passion|fatal\s*passion|forbidden\s*passion|love\s*island|too\s*hot\s*to\s*handle|temptation\s*island|naked\s*attraction|milf\s*manor|ex\s*on\s*the\s*beach|fboy\s*island|dating\s*naked|singles?\s*inferno|paradise\s*hotel|deep\s*fake\s*love|falso\s*amor|dated\s*(&|and)\s*related|are\s*you\s*the\s*one)\b/i;
  const RESTRICTED_KEYWORD_REGEX = /\b(sex|sexy|sexual[a-z]*|sex\s*worker|voyeur[a-z]*|erotic[a-z]*|erotica|eroticism|steamy|nudity|nude|topless|unsimulated\s*sex|explicit\s*sex|erotic\s*thriller|erotic\s*romance|sensual[a-z]*|seduct[a-z]*|bdsm|bondage|fetish|prostitut[a-z]*|escort[a-z]*|swinger[a-z]*|striptease|stripper|infidelity|affair[a-z]*|threesome|orgy|orgies|lust[a-z]*|carnal|orgasm[a-z]*|unfaith[a-z]*|adulter[a-z]*|extramarital|mistress[a-z]*|pink\s*film|roman\s*porno|softcore|hardcore|porn[a-z]*)\b/i;
  const ADULT_CERT_REGEX = /\b(18\+?|R18\+?|NC-17|TV-MA|19|R21|VM18|X|XXX)\b/i;
  const EROTIC_THEME_REGEX = /\b(erotic|erotica|unsimulated\s*sex|explicit\s*sex|nudity|topless|steamy|seduction|infidelity|sensual|carnal|lust|bdsm|escort|orgasm|unfaithful|adultery|sexual\s*intercourse|erotic\s*passion|carnal\s*passion|secret\s*affair|extramarital\s*affair)\b/i;
  const REALITY_DATING_THEME_REGEX = /\b(dating|dating\s*show|matchmaking|singles|hookup|romance|steamy|sexy|island|villa|bachelor)\b/i;

  const RESTRICTED_MEDIA_IDS = new Set([
    90521, 66636, 100011, 134156, 79792, 63211, 73650, 121966, 119047, 234055, 242833, // Love Island
    102085, 286867, 219053, 128251, 131589, // Too Hot to Handle
    62767, 85904, 72803, 28707, 285273,     // Temptation Island
    67385, 239922, 118421, 194675, 210406,  // Naked Attraction
    217417,                                 // MILF Manor
    111209, 78976, 67607, 60867, 219946,    // Ex on the Beach
    262469, 220349, 63006, 152252, 107507,  // Dating Naked
    255583, 129481, 214234, 202247, 214932,  // FBoy Island
    18874, 169588, 224710, 215875, 253396,  // The Ultimatum
    139798, 313995,                         // Single's Inferno
    229344, 208249, 127532, 60572,          // Deep Fake Love, Dated & Related, Sexy Beasts, Are You The One
    664413, 829557, 985939, // 365 Days trilogy
    216015, 337170, 337171, // Fifty Shades trilogy
    105214,                 // Dark Desire (Oscuro deseo)
    759324, 759174, 760728, 753947, 293550, 763909, 760740, 859630, 225045, // Dark Desires franchise
    126280,                 // Sex/Life
    135251,                 // The Idol
    227371, 227230,         // Fake Profile (Perfil falso)
    135814, 61227, 473415, 293131, // Voyeur titles
    60658, 460372,          // Victim of Desire
    2251, 8286, 42419, 222847, 496869, 754740, 1240573, 1235881, // Unfaithful & adulterous titles
    206586,                 // Obsession (2023)
    979, 980,               // Nymphomaniac
    11435,                  // Basic Instinct
    9643                    // Wild Things
  ]);

  const SAFE_MAINSTREAM_IDS = new Set([
    1434,   // Family Guy
    456,    // The Simpsons
    2190,   // South Park
    60625,  // Rick and Morty
    1399,   // Game of Thrones
    1396,   // Breaking Bad
    66732,  // Stranger Things
    94605,  // Arcane
    1402,   // The Walking Dead
    46952,  // The Blacklist
    275102, // The Scandal
    63,     // Brass Eye
    92628,  // I Hate Suzie
    2391,   // Tales from the Crypt TV
    38939,  // Tales from the Crypt Movie
    282767, // United States of Secrets
    1107565,// United States
    377158, // United States of Love
    19995,  // Avatar
    76600,  // Avatar: The Way of Water
    83533,  // Avatar: Fire and Ash
    597,    // Titanic
    466420, // Killers of the Flower Moon
    615777, // Babylon
    156022, // The Equalizer
    345887, // The Equalizer 2
    926393, // The Equalizer 3
    2288,   // Prison Break
    210577, // Gone Girl
    1412,   // Arrow
    1413,   // American Horror Story
    269,    // One Tree Hill
    688,    // The West Wing
    1435,   // The Good Wife
    13945,  // Gute Zeiten, schlechte Zeiten (GZSZ)
    60572,  // Pokémon
    94664,  // Mushoku Tensei: Jobless Reincarnation
    1325734 // The Drama
  ]);

  function isRestrictedAdultMedia(item) {
    if (!item) return false;
    if (item.id && SAFE_MAINSTREAM_IDS.has(Number(item.id))) return false;
    if (item.adult === true) return true;
    if (item.id && (RESTRICTED_MEDIA_IDS.has(Number(item.id)) || (typeof GLOBAL_BANNED_MEDIA_IDS !== 'undefined' && GLOBAL_BANNED_MEDIA_IDS.has(Number(item.id))))) return true;

    const title = (item.title || item.name || item.original_title || item.original_name || '').toLowerCase();
    if (RESTRICTED_TITLE_REGEX.test(title)) return true;

    const tagline = (item.tagline || '').toLowerCase();
    if (RESTRICTED_KEYWORD_REGEX.test(tagline) || EROTIC_THEME_REGEX.test(tagline)) return true;

    const overview = (item.overview || '').toLowerCase();
    if (RESTRICTED_KEYWORD_REGEX.test(overview)) return true;

    const kwList = [];
    if (Array.isArray(item.keywords)) {
      item.keywords.forEach(k => kwList.push((k.name || k || '').toLowerCase()));
    }
    if (item.keywords && Array.isArray(item.keywords.keywords)) {
      item.keywords.keywords.forEach(k => kwList.push((k.name || '').toLowerCase()));
    }
    if (item.keywords && Array.isArray(item.keywords.results)) {
      item.keywords.results.forEach(k => kwList.push((k.name || '').toLowerCase()));
    }
    if (kwList.some(k => RESTRICTED_KEYWORD_REGEX.test(k))) return true;

    const certs = [];
    let usRating = '';
    if (item.release_dates && Array.isArray(item.release_dates.results)) {
      item.release_dates.results.forEach(r => {
        (r.release_dates || []).forEach(rd => {
          if (rd.certification) {
            certs.push(rd.certification.toUpperCase().trim());
            if (r.iso_3166_1 === 'US') usRating = rd.certification.toUpperCase().trim();
          }
        });
      });
    }
    if (item.content_ratings && Array.isArray(item.content_ratings.results)) {
      item.content_ratings.results.forEach(r => {
        if (r.rating) {
          certs.push(r.rating.toUpperCase().trim());
          if (r.iso_3166_1 === 'US') usRating = r.rating.toUpperCase().trim();
        }
      });
    }
    const isSafeUsRating = /^(TV-14|TV-PG|TV-G|TV-Y7|TV-Y|PG-13|PG|G)$/i.test(usRating);
    const has18Rating = !isSafeUsRating && certs.some(c => ADULT_CERT_REGEX.test(c));

    const isReality = (Array.isArray(item.genres) && item.genres.some(g => (g.name || g) === 'Reality' || g.id === 10764)) ||
                      (Array.isArray(item.genre_ids) && item.genre_ids.includes(10764));
    if (isReality && (has18Rating || REALITY_DATING_THEME_REGEX.test(overview) || REALITY_DATING_THEME_REGEX.test(tagline) || kwList.some(k => REALITY_DATING_THEME_REGEX.test(k)))) {
      return true;
    }

    if (has18Rating) {
      const hasEroticTheme = EROTIC_THEME_REGEX.test(overview) || EROTIC_THEME_REGEX.test(tagline) || kwList.some(k => EROTIC_THEME_REGEX.test(k));
      if (hasEroticTheme) return true;
    }

    return false;
  }

  // Slugify helper for SEO-friendly movie URLs
  function slugify(text) {
    if (!text) return 'stream';
    return text
      .toString()
      .toLowerCase()
      .trim()
      .replace(/[\s\W-]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  // Read URL parameters on page load to support deep-linking
  function initParamsFromURL() {
    const params = new URLSearchParams(window.location.search);
    if (params.has('search')) {
      const q = params.get('search');
      if (searchInput) searchInput.value = q;
      if (navSearchInput) navSearchInput.value = q;
    }
    if (params.has('genre')) {
      const g = params.get('genre');
      if (g.toLowerCase() === 'animation') genreSelect.value = '16';
      else genreSelect.value = g;
    }
    if (params.has('sort')) sortSelect.value = params.get('sort');
    if (params.has('year')) yearSelect.value = params.get('year');
    if (params.has('rating')) ratingSelect.value = params.get('rating');
  }

  // Construct TMDB API Request URL
  function buildApiUrl(page) {
    const query = searchInput ? searchInput.value.trim() : '';
    const genre = genreSelect ? genreSelect.value : '';
    const sort = sortSelect ? sortSelect.value || 'popularity.desc' : 'popularity.desc';
    const year = yearSelect ? yearSelect.value : '';
    const rating = ratingSelect ? ratingSelect.value : '';

    if (query.length > 0) {
      let url = `${BASE_URL}/search/movie?api_key=${TMDB_KEY}&query=${encodeURIComponent(query)}&page=${page}&include_adult=false`;
      if (year) url += `&primary_release_year=${year}`;
      return url;
    } else {
      let url = `${BASE_URL}/discover/movie?api_key=${TMDB_KEY}&page=${page}&include_adult=false&without_keywords=${ADULT_EXCLUDE_KEYWORDS}`;
      
      if (sort === 'vote_average.desc') {
        url += `&sort_by=vote_average.desc&vote_count.gte=150`;
      } else if (sort === 'primary_release_date.desc') {
        url += `&sort_by=primary_release_date.desc&primary_release_date.lte=2026-12-31&vote_count.gte=15`;
      } else if (sort === 'revenue.desc') {
        url += `&sort_by=revenue.desc`;
      } else {
        url += `&sort_by=popularity.desc`;
      }

      if (genre) {
        url += `&with_genres=${genre}`;
      }

      if (year) {
        url += `&primary_release_year=${year}`;
      }

      if (rating) {
        url += `&vote_average.gte=${rating}&vote_count.gte=30`;
      }

      return url;
    }
  }

  // Render Skeleton Placeholders for Instant Perceived Performance
  function renderSkeletons(count = 18) {
    let skeletons = '';
    for (let i = 0; i < count; i++) {
      skeletons += `
        <div class="animate-pulse bg-[#0c1017] p-1.5 sm:p-2 rounded-2xl border border-amber-500/10 flex flex-col">
          <div class="aspect-[2/3] w-full rounded-xl bg-[#141b26]"></div>
          <div class="mt-2.5 flex items-start justify-between gap-2 px-0.5">
            <div class="flex-1 space-y-1.5">
              <div class="h-3.5 bg-[#1e2738] rounded w-3/4"></div>
              <div class="h-2.5 bg-[#141b26] rounded w-1/2"></div>
            </div>
            <div class="w-8 h-4 bg-[#1e2738] rounded"></div>
          </div>
        </div>
      `;
    }
    return skeletons;
  }

  // Generate Card HTML matching CineHD Cyber Obsidian brand
  function createMovieCard(movie) {
    const poster = movie.poster_path ? `${IMG_PREFIX}${movie.poster_path}` : FALLBACK_POSTER;
    const title = movie.title || movie.original_title || 'Untitled Movie';
    const year = movie.release_date ? movie.release_date.substring(0, 4) : '2026';
    const rating = (window.getUnifiedRating && movie.id)
      ? window.getUnifiedRating(movie.id, movie.vote_average)
      : (movie.vote_average ? movie.vote_average.toFixed(1) : '7.0');
    const slug = slugify(title);
    const movieUrl = `/details?id=${encodeURIComponent(movie.id)}&type=movie`;

    return `
      <a href="${movieUrl}" class="group relative flex flex-col bg-[#0c1017] hover:bg-[#111722] p-1.5 sm:p-2 rounded-2xl border border-amber-500/15 hover:border-amber-400/50 transition-all duration-300 transform hover:-translate-y-1.5 hover:shadow-[0_12px_25px_rgba(245,158,11,0.2)]">
        <div class="aspect-[2/3] w-full rounded-xl overflow-hidden bg-[#141b26] relative shadow-md">
          <img 
            src="${poster}" 
            alt="${title}" 
            loading="lazy" 
            class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            onerror="this.onerror=null;this.src='${FALLBACK_POSTER}';"
          />
          <!-- Quality Badge -->
          <div class="absolute top-2 left-2 px-1.5 py-0.5 rounded bg-black/75 backdrop-blur-md border border-amber-500/30 text-[10px] font-bold text-amber-300 shadow-sm">
            HD
          </div>
          <!-- Rating Badge -->
          <div class="absolute top-2 right-2 px-1.5 py-0.5 rounded bg-amber-400 text-slate-950 font-black text-[10px] sm:text-[11px] shadow-md flex items-center gap-0.5">
            <span class="text-[9px]">★</span>
            <span>${rating}</span>
          </div>
          <!-- Play Button Hover Overlay -->
          <div class="absolute inset-0 bg-black/40 backdrop-blur-[1px] opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center pointer-events-none">
            <div class="w-11 h-11 rounded-full bg-amber-500/90 text-slate-950 flex items-center justify-center shadow-[0_0_15px_rgba(245,158,11,0.6)] transform scale-75 group-hover:scale-100 transition-transform duration-300">
              <svg class="w-5 h-5 fill-current ml-0.5" viewBox="0 0 24 24"><polygon points="5 3 19 12 5 21 5 3"/></svg>
            </div>
          </div>
        </div>
        <div class="mt-2.5 flex items-start justify-between gap-1.5 px-0.5">
          <div class="min-w-0 flex-1">
            <h3 class="text-xs sm:text-sm font-bold text-white truncate group-hover:text-amber-400 transition-colors" title="${title}">
              ${title}
            </h3>
            <p class="text-[10px] sm:text-xs font-semibold text-slate-400 mt-0.5 uppercase tracking-wide flex items-center gap-1.5">
              <span>${year}</span>
              <span class="text-slate-600">•</span>
              <span class="text-amber-400/80">Movie</span>
            </p>
          </div>
        </div>
      </a>
    `;
  }

  // Fetch Movies Data from TMDB
  let activeFetchController = null;
  async function fetchMovies(page = 1, isAppend = false) {
    if (isLoading && isAppend) return;
    if (!isAppend && activeFetchController) {
      activeFetchController.abort();
    }
    activeFetchController = new AbortController();
    isLoading = true;

    if (!isAppend) {
      if (gridEl) gridEl.innerHTML = renderSkeletons(18);
      if (noResultsEl) noResultsEl.classList.add('hidden');
      if (countBadgeEl) countBadgeEl.textContent = 'Loading movies...';
    } else {
      if (loadMoreBtn) loadMoreBtn.disabled = true;
      if (loadMoreIcon) loadMoreIcon.classList.add('hidden');
      if (loadMoreSpinner) loadMoreSpinner.classList.remove('hidden');
    }

    const query = searchInput ? searchInput.value.trim() : '';
    if (query && (RESTRICTED_QUERY_REGEX.test(query) || RESTRICTED_TITLE_REGEX.test(query) || RESTRICTED_KEYWORD_REGEX.test(query))) {
      if (gridEl) {
        gridEl.innerHTML = `
          <div class="col-span-full py-16 text-center space-y-3">
            <div class="w-12 h-12 rounded-full bg-red-600/20 text-red-500 flex items-center justify-center mx-auto text-xl font-black">🛡️</div>
            <div class="text-white font-bold text-base">Restricted Content Notice</div>
            <div class="text-slate-400 text-xs max-w-md mx-auto">Adult, 18+ erotic, and sexually explicit titles are strictly restricted on CineHD under our Family-Safe policy. Please search for mainstream cinema and TV series.</div>
          </div>
        `;
      }
      if (countBadgeEl) countBadgeEl.textContent = 'SafeSearch Active (0 results)';
      if (loadMoreSection) loadMoreSection.classList.add('hidden');
      isLoading = false;
      return;
    }

    try {
      const url = buildApiUrl(page);
      const res = await fetch(url);
      
      if (!res.ok) {
        throw new Error(`TMDB HTTP error: ${res.status}`);
      }

      const data = await res.json();
      const results = (data.results || []).filter(m => m.poster_path && !isRestrictedAdultMedia(m));

      totalPages = data.total_pages || 1;
      totalResults = data.total_results || 0;

      if (!isAppend && gridEl) {
        gridEl.innerHTML = '';
        totalLoadedCount = 0;
      }

      if (results.length === 0 && !isAppend) {
        if (gridEl) gridEl.innerHTML = '';
        if (noResultsEl) noResultsEl.classList.remove('hidden');
        if (countBadgeEl) countBadgeEl.textContent = '0 movies found';
        if (loadMoreSection) loadMoreSection.classList.add('hidden');
      } else {
        if (noResultsEl) noResultsEl.classList.add('hidden');
        
        const fragment = document.createDocumentFragment();
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = results.map(createMovieCard).join('');
        
        while (tempDiv.firstChild) {
          fragment.appendChild(tempDiv.firstChild);
        }
        if (gridEl) gridEl.appendChild(fragment);

        totalLoadedCount += results.length;
        if (countBadgeEl) countBadgeEl.textContent = `Showing ${totalLoadedCount} movies`;

        if (loadMoreSection) {
          if (currentPage >= totalPages || currentPage >= 500) {
            loadMoreSection.classList.add('hidden');
          } else {
            loadMoreSection.classList.remove('hidden');
          }
        }
      }

    } catch (err) {
      console.error('Error fetching movies catalog:', err);
      if (!isAppend && gridEl) {
        gridEl.innerHTML = `
          <div class="col-span-full text-center py-12 text-slate-400 bg-[#0c1017] border border-amber-500/15 rounded-2xl p-6">
            <p class="text-amber-400 font-bold mb-2">Unable to load movies right now.</p>
            <button onclick="window.location.reload()" class="px-4 py-2 bg-gradient-to-r from-amber-400 to-amber-600 rounded-xl text-xs uppercase font-black text-slate-950 hover:brightness-110 transition-all shadow-md">Retry</button>
          </div>
        `;
        if (countBadgeEl) countBadgeEl.textContent = 'Error loading';
      }
    } finally {
      isLoading = false;
      if (isAppend) {
        if (loadMoreBtn) loadMoreBtn.disabled = false;
        if (loadMoreIcon) loadMoreIcon.classList.remove('hidden');
        if (loadMoreSpinner) loadMoreSpinner.classList.add('hidden');
      }
    }
  }

  // Event Listeners
  function initEventListeners() {
    if (filterForm) {
      filterForm.addEventListener('submit', function (e) {
        e.preventDefault();
        const liveNavInput = document.getElementById('nav-search-input');
        if (liveNavInput && searchInput) liveNavInput.value = searchInput.value;
        currentPage = 1;
        fetchMovies(1, false);
      });
    }

    if (searchInput) {
      let searchDebounceTimer;
      searchInput.addEventListener('input', function () {
        const liveNavInput = document.getElementById('nav-search-input');
        if (liveNavInput) liveNavInput.value = searchInput.value;
        clearTimeout(searchDebounceTimer);
        searchDebounceTimer = setTimeout(() => {
          currentPage = 1;
          fetchMovies(1, false);
        }, 350);
      });
    }

    // Top navbar search synchronization
    const liveNavInput = document.getElementById('nav-search-input');
    if (liveNavInput && searchInput) {
      let navDebounceTimer;
      liveNavInput.addEventListener('input', function () {
        searchInput.value = liveNavInput.value;
        clearTimeout(navDebounceTimer);
        navDebounceTimer = setTimeout(() => {
          currentPage = 1;
          fetchMovies(1, false);
        }, 400);
      });
      liveNavInput.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          searchInput.value = liveNavInput.value;
          currentPage = 1;
          fetchMovies(1, false);
        }
      });
    }

    // Dropdown filters
    if (genreSelect) {
      genreSelect.addEventListener('change', function () {
        currentPage = 1;
        fetchMovies(1, false);
      });
    }

    if (sortSelect) {
      sortSelect.addEventListener('change', function () {
        currentPage = 1;
        fetchMovies(1, false);
      });
    }

    if (yearSelect) {
      yearSelect.addEventListener('change', function () {
        currentPage = 1;
        fetchMovies(1, false);
      });
    }

    if (ratingSelect) {
      ratingSelect.addEventListener('change', function () {
        currentPage = 1;
        fetchMovies(1, false);
      });
    }

    // Load More Button Click Handler
    if (loadMoreBtn) {
      loadMoreBtn.addEventListener('click', function () {
        if (currentPage < totalPages && !isLoading) {
          currentPage++;
          fetchMovies(currentPage, true);
        }
      });
    }
  }

  // Global reset helper
  window.resetFilters = function () {
    if (searchInput) searchInput.value = '';
    const liveNavInput = document.getElementById('nav-search-input');
    if (liveNavInput) liveNavInput.value = '';
    if (genreSelect) genreSelect.value = '';
    if (sortSelect) sortSelect.value = 'popularity.desc';
    if (yearSelect) yearSelect.value = '';
    if (ratingSelect) ratingSelect.value = '';
    document.querySelectorAll('.capsule-pill').forEach(p => p.classList.remove('active'));
    const allChip = document.getElementById('chip-all');
    if (allChip) allChip.classList.add('active');
    currentPage = 1;
    fetchMovies(1, false);
  };

  // Mobile Slide-Out Drawer Handlers
  window.openMobileDrawer = function () {
    const drawer = document.getElementById('mobile-drawer');
    const backdrop = document.getElementById('mobile-drawer-backdrop');
    if (drawer && backdrop) {
      drawer.classList.remove('hidden', '-translate-x-full');
      drawer.classList.add('open');
      backdrop.classList.remove('hidden');
      backdrop.classList.add('open');
      document.body.style.overflow = 'hidden';
    }
  };

  window.closeMobileDrawer = function () {
    const drawer = document.getElementById('mobile-drawer');
    const backdrop = document.getElementById('mobile-drawer-backdrop');
    if (drawer && backdrop) {
      drawer.classList.remove('open');
      backdrop.classList.remove('open');
      document.body.style.overflow = '';
    }
  };

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      window.closeMobileDrawer();
    }
  });

  window.setQuickGenre = function (genreId) {
    if (genreSelect) {
      genreSelect.value = genreId;
      document.querySelectorAll('.capsule-pill').forEach(p => p.classList.remove('active'));
      const activeChip = document.getElementById(genreId ? `chip-${genreId}` : 'chip-all');
      if (activeChip) activeChip.classList.add('active');
      triggerSearch();
    }
  };

  // Initialization
  document.addEventListener('DOMContentLoaded', function () {
    initParamsFromURL();
    initEventListeners();
    fetchMovies(1, false);
  });

})();
