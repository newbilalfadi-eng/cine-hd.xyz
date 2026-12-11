// CineHD Universal Navigation Bar Component
// Single-source navigation across all CineHD pages (Cinema Architecture)

(function () {
  const currentPath = window.location.pathname.toLowerCase();
  const isMovies = currentPath.includes('/movies') || currentPath.includes('/movie/');
  const isTV = currentPath.includes('/tv-shows') || currentPath.includes('/tv/');
  const isApp = currentPath.includes('/app') || currentPath.includes('/apk');
  const isBlog = currentPath === '/blog' || currentPath.startsWith('/blog/');
  const isHome = currentPath === '/home' || currentPath === '/home/' || currentPath.endsWith('/home/index.html') || (currentPath.endsWith('/index.html') && !currentPath.includes('/movies') && !currentPath.includes('/tv-shows')) || currentPath === '';

  const navbarHTML = `
  <header class="sticky top-0 z-40 w-full bg-[#080a0f]/95 backdrop-blur-md border-b border-amber-500/15 transition-all">
    <div class="max-w-[1700px] mx-auto px-4 sm:px-8 lg:px-14 h-16 sm:h-20 flex items-center justify-between gap-4">
      
      <!-- Brand Logo -->
      <a href="/home/" class="flex items-center gap-2.5 group select-none flex-shrink-0" title="CineHD - Watch Movies & TV Shows Free Online">
        <div class="w-9 h-9 sm:w-11 sm:h-11 rounded-xl bg-gradient-to-br from-amber-400 via-amber-500 to-amber-700 p-0.5 shadow-[0_0_20px_rgba(245,158,11,0.45)] group-hover:shadow-[0_0_28px_rgba(245,158,11,0.7)] transition-all">
          <div class="w-full h-full bg-[#080a0f] rounded-[10px] flex items-center justify-center">
            <svg class="w-4 h-4 sm:w-5 sm:h-5 fill-amber-400 ml-0.5 group-hover:scale-110 transition-transform" viewBox="0 0 24 24">
              <polygon points="6 4 20 12 6 20 6 4" />
            </svg>
          </div>
        </div>
        <div class="flex items-center tracking-tight">
          <span class="text-xl sm:text-2xl font-black text-white font-sans tracking-wider">CINE</span>
          <span class="text-xl sm:text-2xl font-black ml-1 px-1.5 py-0.5 rounded bg-gradient-to-r from-amber-400 to-amber-600 text-slate-950 font-sans tracking-wide shadow-[0_0_12px_rgba(245,158,11,0.4)]">HD</span>
        </div>
      </a>

      <!-- Desktop Nav Links -->
      <nav class="hidden md:flex items-center gap-1 lg:gap-2">
        <a href="/home/" class="px-3.5 py-2 rounded-lg text-sm font-semibold transition-all ${isHome ? 'text-amber-400 bg-amber-400/10' : 'text-slate-300 hover:text-white hover:bg-white/5'}">Home</a>
        <a href="/movies" class="px-3.5 py-2 rounded-lg text-sm font-semibold transition-all ${isMovies ? 'text-amber-400 bg-amber-400/10' : 'text-slate-300 hover:text-white hover:bg-white/5'}">Movies</a>
        <a href="/tv-shows" class="px-3.5 py-2 rounded-lg text-sm font-semibold transition-all ${isTV ? 'text-amber-400 bg-amber-400/10' : 'text-slate-300 hover:text-white hover:bg-white/5'}">TV Shows</a>
        <a href="/blog/" class="px-3.5 py-2 rounded-lg text-sm font-semibold transition-all ${isBlog ? 'text-amber-400 bg-amber-400/10' : 'text-slate-300 hover:text-white hover:bg-white/5'}">Blog</a>
        <a href="/home/#row-top10" class="px-3.5 py-2 rounded-lg text-sm font-semibold text-slate-300 hover:text-white hover:bg-white/5 transition-all">Top 10</a>
        <a href="/app" class="px-3.5 py-2 rounded-lg text-sm font-semibold transition-all flex items-center gap-1.5 ${isApp ? 'text-amber-400 bg-amber-400/10' : 'text-slate-300 hover:text-white hover:bg-white/5'}">
          <span>CineHD App</span>
          <span class="px-1.5 py-0.2 rounded text-[10px] font-black bg-amber-500 text-slate-950 uppercase tracking-wider">APK</span>
        </a>
      </nav>

      <!-- Search & Mobile Hamburger -->
      <div class="flex items-center gap-2 sm:gap-3">
        <!-- Live Typable Search Bar -->
        <div class="relative flex items-center">
          <svg class="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-400 absolute left-3 pointer-events-none" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input 
            type="text" 
            id="nav-search-input" 
            placeholder="${isMovies ? 'Search movies...' : (isTV ? 'Search TV shows...' : 'Search movies & series...')}" 
            class="pl-9 pr-3 sm:pr-8 py-1.5 sm:py-2 bg-[#111722] border border-amber-500/25 focus:border-amber-400 focus:bg-[#0c1017] rounded-full text-xs sm:text-sm text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-amber-400 w-[4.75rem] max-w-[38vw] sm:w-52 sm:max-w-none md:w-64 focus:w-[6.75rem] sm:focus:w-72 transition-all shadow-inner"
            aria-label="Search movies and series"
            autocomplete="off"
          />
          <kbd class="hidden lg:inline-block absolute right-3 pointer-events-none px-1.5 py-0.5 text-[9px] font-mono text-slate-400 bg-white/5 rounded border border-white/10">/</kbd>
        </div>

        <!-- Mobile Menu Toggle Button -->
        <button 
          id="mobile-menu-btn"
          onclick="openMobileDrawer()"
          class="md:hidden p-2 rounded-lg text-slate-300 hover:text-amber-400 hover:bg-white/5 transition-colors cursor-pointer"
          aria-label="Open mobile menu"
        >
          <svg class="w-6 h-6 stroke-current fill-none stroke-2" viewBox="0 0 24 24">
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>
      </div>
    </div>
  </header>

  <!-- MOBILE SLIDE-OUT DRAWER BACKDROP (Rendered outside <header> for true viewport stacking) -->
  <div id="mobile-drawer-backdrop" onclick="closeMobileDrawer()" class="md:hidden" aria-hidden="true"></div>

  <!-- MOBILE SLIDE-OUT DRAWER (100% Solid Opaque Obsidian Gold) -->
  <aside id="mobile-drawer" class="md:hidden" aria-label="Mobile Navigation">
    <!-- Header with Brand Logo & Close X Button -->
    <div class="p-5 border-b border-amber-500/20 flex items-center justify-between flex-shrink-0">
      <div class="flex items-center gap-2.5">
        <div class="w-8 h-8 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center shadow-[0_0_12px_rgba(245,158,11,0.5)]">
          <svg class="w-4 h-4 fill-slate-950 ml-0.5" viewBox="0 0 24 24"><polygon points="6 4 20 12 6 20 6 4" /></svg>
        </div>
        <div class="flex items-center tracking-tight">
          <span class="text-xl font-black text-white font-sans tracking-wider">CINE</span>
          <span class="text-xl font-black ml-1 px-1.5 py-0.2 rounded bg-amber-500 text-slate-950 font-sans">HD</span>
        </div>
      </div>
      <button onclick="closeMobileDrawer()" class="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer" aria-label="Close menu">
        <svg class="w-6 h-6 stroke-current fill-none stroke-2" viewBox="0 0 24 24">
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      </button>
    </div>

    <!-- Navigation Links with Rich Filter Submenus -->
    <nav class="p-4 space-y-1.5 text-sm font-medium flex-grow overflow-y-auto">
      <!-- Home Link -->
      <a href="/home/" onclick="closeMobileDrawer()" class="flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-all ${isHome ? 'bg-amber-500/15 text-amber-400 font-bold border border-amber-500/30' : 'text-slate-300 hover:text-white hover:bg-white/5'}">
        <svg class="w-5 h-5 text-amber-400" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
        <span>Home</span>
      </a>

      <!-- Movies with Submenu Accordion -->
      <div>
        <div class="flex items-center justify-between rounded-xl ${isMovies ? 'bg-amber-500/15 text-amber-400 font-bold border border-amber-500/30' : 'text-slate-300 hover:text-white hover:bg-white/5'}">
          <a href="/movies" onclick="closeMobileDrawer()" class="flex items-center gap-3 px-3.5 py-2.5 flex-grow">
            <svg class="w-5 h-5 text-amber-400" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><rect x="2" y="2" width="20" height="20" rx="2.18" ry="2.18"/><line x1="7" y1="2" x2="7" y2="22"/><line x1="17" y1="2" x2="17" y2="22"/><line x1="2" y1="12" x2="22" y2="12"/><line x1="2" y1="7" x2="7" y2="7"/><line x1="2" y1="17" x2="7" y2="17"/><line x1="17" y1="17" x2="22" y2="17"/><line x1="17" y1="7" x2="22" y2="7"/></svg>
            <span>Movies</span>
          </a>
          <button onclick="toggleDrawerAccordion('movies-subnav')" class="p-2.5 text-slate-400 hover:text-white focus:outline-none" aria-label="Toggle Movies submenu">
            <svg id="movies-subnav-chevron" class="w-4 h-4 transition-transform duration-200 ${isMovies ? 'rotate-180' : ''}" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><polyline points="6 9 12 15 18 9"/></svg>
          </button>
        </div>
        <div id="movies-subnav" class="${isMovies ? '' : 'hidden'} pl-10 pr-3 py-1 space-y-1 text-xs text-slate-400">
          <a href="/movies?sort=revenue.desc" onclick="closeMobileDrawer()" class="block py-2 hover:text-amber-400 transition-colors">🎟️ Box Office Hits</a>
          <a href="/movies?rating=8&sort=vote_average.desc" onclick="closeMobileDrawer()" class="block py-2 hover:text-amber-400 transition-colors">🏆 IMDb 8+ Masterpieces</a>
          <a href="/movies?genre=28" onclick="closeMobileDrawer()" class="block py-2 hover:text-amber-400 transition-colors">⚡ Action &amp; Sci-Fi</a>
          <a href="/movies?year=2026" onclick="closeMobileDrawer()" class="block py-2 hover:text-amber-400 transition-colors">🎬 In Theaters (2026)</a>
        </div>
      </div>

      <!-- TV Shows with Submenu Accordion -->
      <div>
        <div class="flex items-center justify-between rounded-xl ${isTV ? 'bg-amber-500/15 text-amber-400 font-bold border border-amber-500/30' : 'text-slate-300 hover:text-white hover:bg-white/5'}">
          <a href="/tv-shows" onclick="closeMobileDrawer()" class="flex items-center gap-3 px-3.5 py-2.5 flex-grow">
            <svg class="w-5 h-5 text-amber-400" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><rect x="2" y="7" width="20" height="15" rx="2" ry="2"/><polyline points="17 2 12 7 7 2"/></svg>
            <span>TV Shows</span>
          </a>
          <button onclick="toggleDrawerAccordion('tv-subnav')" class="p-2.5 text-slate-400 hover:text-white focus:outline-none" aria-label="Toggle TV Shows submenu">
            <svg id="tv-subnav-chevron" class="w-4 h-4 transition-transform duration-200 ${isTV ? 'rotate-180' : ''}" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><polyline points="6 9 12 15 18 9"/></svg>
          </button>
        </div>
        <div id="tv-subnav" class="${isTV ? '' : 'hidden'} pl-10 pr-3 py-1 space-y-1 text-xs text-slate-400">
          <a href="/tv-shows?rating=8&sort=vote_average.desc" onclick="closeMobileDrawer()" class="block py-2 hover:text-amber-400 transition-colors">👑 Binge-Worthy Series</a>
          <a href="/tv-shows?genre=10765" onclick="closeMobileDrawer()" class="block py-2 hover:text-amber-400 transition-colors">🔮 Sci-Fi &amp; Fantasy</a>
          <a href="/tv-shows?genre=80" onclick="closeMobileDrawer()" class="block py-2 hover:text-amber-400 transition-colors">🕵️ Crime &amp; Mystery</a>
          <a href="/tv-shows?year=2026" onclick="closeMobileDrawer()" class="block py-2 hover:text-amber-400 transition-colors">🆕 New Seasons (2026)</a>
        </div>
      </div>

      <!-- Top 10 Link -->
      <a href="/home/#row-top10" onclick="closeMobileDrawer()" class="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-slate-300 hover:text-white hover:bg-white/5 transition-all">
        <svg class="w-5 h-5 text-amber-400" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
        <span>Top 10 Today</span>
      </a>

      <!-- 4K Spotlight Link -->
      <a href="/home/#row-widescreen-spotlight" onclick="closeMobileDrawer()" class="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-slate-300 hover:text-white hover:bg-white/5 transition-all">
        <svg class="w-5 h-5 text-amber-400" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><polygon points="10 8 16 12 10 16 10 8"/></svg>
        <span>4K Spotlight</span>
      </a>

      <!-- FAQs Link -->
      <a href="/#faq-section" onclick="closeMobileDrawer()" class="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-slate-300 hover:text-white hover:bg-white/5 transition-all">
        <svg class="w-5 h-5 text-amber-400" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
        <span>FAQs</span>
      </a>
    </nav>

    <!-- Bottom Tray: Get App CTA & Legal Links -->
    <div class="p-4 border-t border-amber-500/20 space-y-3 bg-[#080a0f] flex-shrink-0">
      <a href="/app" onclick="closeMobileDrawer()" class="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 text-xs font-black rounded-xl shadow-[0_0_15px_rgba(245,158,11,0.4)] transition-all uppercase tracking-wider">
        <svg class="w-4 h-4 stroke-current fill-none stroke-2" viewBox="0 0 24 24">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
        </svg>
        <span>Download Android APK</span>
      </a>
      <div class="grid grid-cols-2 gap-2 text-center text-xs text-slate-400 pt-1">
        <a href="/dmca" onclick="closeMobileDrawer()" class="hover:text-amber-400 py-1 transition-colors">DMCA</a>
        <a href="/contact" onclick="closeMobileDrawer()" class="hover:text-amber-400 py-1 transition-colors">Contact</a>
        <a href="/privacy" onclick="closeMobileDrawer()" class="hover:text-amber-400 py-1 transition-colors">Privacy</a>
        <a href="/terms" onclick="closeMobileDrawer()" class="hover:text-amber-400 py-1 transition-colors">Terms</a>
      </div>
      <div class="text-[11px] text-slate-500 text-center pt-0.5">
        CineHD &bull; 4K Ultra HD Streaming
      </div>
    </div>
  </aside>
  `;

  function mountUniversalHeader() {
    const container = document.getElementById('universal-header');
    if (!container) return;

    container.innerHTML = navbarHTML;

    // Viewport Teleport: Move drawer & backdrop to document.body
    // Ensures zero containing-block clipping from sticky header or backdrop-blur!
    const drawer = document.getElementById('mobile-drawer');
    const backdrop = document.getElementById('mobile-drawer-backdrop');
    if (drawer && drawer.parentElement !== document.body) {
      document.body.appendChild(drawer);
    }
    if (backdrop && backdrop.parentElement !== document.body) {
      document.body.appendChild(backdrop);
    }

    // Active Search Input Behavior
    const navInput = document.getElementById('nav-search-input');
    if (navInput) {
      try {
        const urlParams = new URLSearchParams(window.location.search);
        if (urlParams.has('search')) {
          navInput.value = urlParams.get('search');
        }
      } catch(e) {}

      navInput.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          const val = navInput.value.trim();
          if (val) {
            if (isMovies) {
              const filterSearch = document.getElementById('filter-search');
              if (filterSearch) filterSearch.value = val;
              if (window.triggerSearch) window.triggerSearch();
            } else if (isTV) {
              const filterSearch = document.getElementById('filter-search');
              if (filterSearch) filterSearch.value = val;
              if (window.triggerSearch) window.triggerSearch();
            } else if (isHome && window.openSearchModal) {
              window.openSearchModal(val);
            } else {
              window.location.href = '/movies?search=' + encodeURIComponent(val);
            }
          }
        }
      });

      const syncModalSearch = (query) => {
        const modal = document.getElementById('search-results-modal');
        if (modal) {
          if (modal.classList.contains('hidden')) modal.classList.remove('hidden');
          const mInput = document.getElementById('modal-search-input');
          const clearBtn = document.getElementById('modal-search-clear');
          if (mInput) {
            mInput.value = query;
          }
          if (clearBtn) {
            clearBtn.classList.toggle('hidden', !query || query.trim().length === 0);
          }
          if (window.executeLiveSearch) {
            window.executeLiveSearch(query.trim());
          } else if (window.performLiveSearch) {
            window.performLiveSearch(query.trim());
          }
          mInput?.focus();
        }
      };

      if (isHome) {
        navInput.addEventListener('click', function () {
          const modal = document.getElementById('search-results-modal');
          if (modal && modal.classList.contains('hidden')) {
            modal.classList.remove('hidden');
            const mInput = document.getElementById('modal-search-input');
            if (mInput) {
              mInput.value = navInput.value;
              mInput.focus();
              if (navInput.value.trim()) {
                syncModalSearch(navInput.value);
              }
            }
          }
        });

        navInput.addEventListener('input', function () {
          syncModalSearch(navInput.value);
        });

        navInput.addEventListener('paste', function () {
          setTimeout(() => {
            syncModalSearch(navInput.value);
          }, 20);
        });
      } else {
        navInput.addEventListener('paste', function () {
          setTimeout(() => {
            const val = navInput.value.trim();
            if (isMovies || isTV) {
              const filterSearch = document.getElementById('filter-search');
              if (filterSearch) {
                filterSearch.value = val;
                filterSearch.dispatchEvent(new Event('input', { bubbles: true }));
              }
              if (window.triggerSearch) window.triggerSearch();
            }
          }, 20);
        });
      }
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountUniversalHeader);
  } else {
    mountUniversalHeader();
  }

  // Keyboard shortcut '/' to trigger search & Escape to close modal/drawer
  document.addEventListener('keydown', function (e) {
    if (e.key === '/' && !['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) {
      e.preventDefault();
      const nInput = document.getElementById('nav-search-input');
      if (nInput) {
        nInput.focus();
        nInput.select();
      }
    }
    if (e.key === 'Escape') {
      window.closeMobileDrawer();
      const modal = document.getElementById('search-results-modal');
      if (modal && !modal.classList.contains('hidden')) {
        modal.classList.add('hidden');
      }
    }
  });

  // Global Drawer Handlers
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

  window.toggleMobileDrawer = function () {
    const drawer = document.getElementById('mobile-drawer');
    if (drawer && drawer.classList.contains('open')) {
      window.closeMobileDrawer();
    } else {
      window.openMobileDrawer();
    }
  };

  window.toggleDrawerAccordion = function (id) {
    const submenu = document.getElementById(id);
    const chevron = document.getElementById(id + '-chevron');
    if (!submenu) return;
    if (submenu.classList.contains('hidden')) {
      submenu.classList.remove('hidden');
      if (chevron) chevron.style.transform = 'rotate(180deg)';
    } else {
      submenu.classList.add('hidden');
      if (chevron) chevron.style.transform = 'rotate(0deg)';
    }
  };

  // Register CineHD PWA Service Worker (Zero-Overhead v2)
  if ('serviceWorker' in navigator && window.location.protocol === 'https:') {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('/sw.js?v=12474083', { scope: '/' }).catch(function () {});
    });
  }
})();
