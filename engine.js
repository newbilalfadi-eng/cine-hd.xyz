// CineHD 4K Ultra HD Streaming Engine
// Core client engine for live TMDB content, 16:9 widescreen spotlight, Top 10, tabbed sliders, and sub-1.2s LCP

const TMDB_API_KEY = 'b31d2e5f33b74ffa7b3b483ff353f760';
const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
const TMDB_POSTER_URL = 'https://image.tmdb.org/t/p/w342';
const TMDB_BACKDROP_URL = typeof window !== 'undefined' && window.innerWidth <= 768 
  ? 'https://image.tmdb.org/t/p/w780' 
  : 'https://image.tmdb.org/t/p/w1280';
const CACHE_KEY = 'cinehd_live_cache_v3';
const CACHE_TTL_MS = 6 * 60 * 60 * 1000; // 6 hours smart cache

// Global state
let activeMovieDatabase = [];
let liveTrendingMovies = [];
let liveTrendingTV = [];
let liveSpotlight4K = [];
let liveTop10 = [];
let liveLatest = [];
let activeTabType = 'movies'; // 'movies' | 'tv'

// Slugify matching production standard
function slugify(text) {
  if (!text) return 'stream';
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-');
}

function getMediaUrl(item) {
  const isTV = item.mediaType === 'tv' || item.category === 'Series';
  const type = isTV ? 'tv' : 'movie';
  return `/details?id=${encodeURIComponent(item.id)}&type=${encodeURIComponent(type)}`;
}

// Curated Fallback Database (100% Uptime Guarantee)
const fallbackDatabase = [
  {
    id: 533535,
    mediaType: 'movie',
    title: "Deadpool & Wolverine",
    year: "2024",
    rating: "96% Match",
    imdb: "7.8",
    age: "18+",
    quality: "4K Ultra HD",
    duration: "2h 08m",
    genre: "Action • Comedy",
    category: "Movies",
    image: "https://image.tmdb.org/t/p/w342/8cdWjvZQUExUUTzyp4t6EDMubfO.jpg",
    backdrop: "https://image.tmdb.org/t/p/w1280/yDHYTfA3R0jFYba16jBB1jv82ew.jpg",
    description: "A listless Wade Wilson toils away in civilian life with his days as the morally flexible mercenary behind him, until the TVA forces a reunion with Wolverine.",
    isTop10: true,
    rank: 1
  },
  {
    id: 1058424,
    mediaType: 'movie',
    title: "Hope",
    year: "2026",
    rating: "92% Match",
    imdb: "7.1",
    age: "16+",
    quality: "4K Ultra HD",
    duration: "2h 02m",
    genre: "Drama • Sci-Fi",
    category: "Movies",
    image: "https://image.tmdb.org/t/p/w342/3bNEhG39zrqzT0kM8dE2q3p41a.jpg",
    backdrop: "https://image.tmdb.org/t/p/w1280/3bNEhG39zrqzT0kM8dE2q3p41a.jpg",
    description: "In an isolated harbor town, residents face a desperate battle when a strange discovery is unearthed near the coastline.",
    isTop10: true,
    rank: 2
  },
  {
    id: 533535,
    mediaType: 'movie',
    title: "Deadpool & Wolverine",
    year: "2024",
    rating: "96% Match",
    imdb: "7.8",
    age: "18+",
    quality: "4K Ultra HD",
    duration: "2h 08m",
    genre: "Action • Comedy",
    category: "Movies",
    image: "https://image.tmdb.org/t/p/w342/8cdWjvZQUExUUTzyp4t6EDMubfO.jpg",
    backdrop: "https://image.tmdb.org/t/p/w1280/yDHYTfA3R0jFYba16jBB1jv82ew.jpg",
    description: "A listless Wade Wilson toils away in civilian life with his days as the morally flexible mercenary behind him, until the TVA forces a reunion with Wolverine.",
    isTop10: true,
    rank: 3
  },
  {
    id: 1022789,
    mediaType: 'movie',
    title: "Inside Out 2",
    year: "2024",
    rating: "94% Match",
    imdb: "7.6",
    age: "PG",
    quality: "4K Ultra HD",
    duration: "1h 36m",
    genre: "Animation • Adventure",
    category: "Movies",
    image: "https://image.tmdb.org/t/p/w342/vpnVM9B6NMmQpWeZvzLvDESb2QY.jpg",
    backdrop: "https://image.tmdb.org/t/p/w1280/stKGOmPAgWk0e5wA0d3r948vBvU.jpg",
    description: "Teenager Riley's mind headquarters undergoes a sudden demolition to make room for something entirely unexpected: new Emotions!",
    isTop10: true,
    rank: 4
  },
  {
    id: 945961,
    mediaType: 'movie',
    title: "Alien: Romulus",
    year: "2024",
    rating: "91% Match",
    imdb: "7.2",
    age: "18+",
    quality: "4K Ultra HD",
    duration: "1h 59m",
    genre: "Horror • Sci-Fi",
    category: "Movies",
    image: "https://image.tmdb.org/t/p/w342/b33nnKl1GSFbao4l3fZDDqsMx0F.jpg",
    backdrop: "https://image.tmdb.org/t/p/w1280/9SSEUrSqhljBMzRe4aBTh17r0aC.jpg",
    description: "While scavenging the deep ends of a derelict space station, a group of young space colonizers come face to face with the most terrifying life form in the universe.",
    isTop10: true,
    rank: 5
  },
  {
    id: 1399,
    mediaType: 'tv',
    title: "Game of Thrones",
    year: "2019",
    rating: "99% Match",
    imdb: "9.2",
    age: "18+",
    quality: "4K Ultra HD",
    duration: "8 Seasons",
    genre: "Drama • Fantasy",
    category: "Series",
    image: "https://image.tmdb.org/t/p/w342/1XS1oqL89opfnbLl8WnZY1O1uJx.jpg",
    backdrop: "https://image.tmdb.org/t/p/w1280/2OMB0ynKlyIenMJWI2Dy9IWT4c.jpg",
    description: "Seven noble families fight for control of the mythical land of Westeros. Friction between the houses leads to full-scale war.",
    isTop10: true,
    rank: 6
  },
  {
    id: 94605,
    mediaType: 'tv',
    title: "Arcane",
    year: "2024",
    rating: "98% Match",
    imdb: "9.0",
    age: "16+",
    quality: "4K Ultra HD",
    duration: "2 Seasons",
    genre: "Animation • Sci-Fi",
    category: "Series",
    image: "https://image.tmdb.org/t/p/w342/fqldf2t8ztc9aiwn397rWW2vNcF.jpg",
    backdrop: "https://image.tmdb.org/t/p/w1280/9faGSFi5jam6pDWGNd0p8J2vjhg.jpg",
    description: "Set in Utopian Piltover and the oppressed underground of Zaun, the story follows the origins of two iconic League champions-and the power that will tear them apart.",
    isTop10: true,
    rank: 7
  },
  {
    id: 603,
    mediaType: 'movie',
    title: "The Matrix",
    year: "1999",
    rating: "98% Match",
    imdb: "8.7",
    age: "16+",
    quality: "4K Ultra HD",
    duration: "2h 16m",
    genre: "Action • Sci-Fi",
    category: "Movies",
    image: "https://image.tmdb.org/t/p/w342/f89U3ADr1oiB1s9GkdPOEpXUk5H.jpg",
    backdrop: "https://image.tmdb.org/t/p/w1280/hEpWvX6Bp79eLxY1W9FmG2HhG2Q.jpg",
    description: "Set in the 22nd century, The Matrix tells the story of a computer hacker who joins a group of underground insurgents fighting the vast and powerful computers who now rule the earth.",
    isTop10: true,
    rank: 8
  },
  {
    id: 157336,
    mediaType: 'movie',
    title: "Interstellar",
    year: "2014",
    rating: "99% Match",
    imdb: "8.7",
    age: "13+",
    quality: "4K Ultra HD",
    duration: "2h 49m",
    genre: "Adventure • Sci-Fi",
    category: "Movies",
    image: "https://image.tmdb.org/t/p/w342/gEU2QniE6EwfVDxCzs3flTeZrZ9.jpg",
    backdrop: "https://image.tmdb.org/t/p/w1280/xJHokMbljvjADYdit5fK5VQsXEG.jpg",
    description: "The adventures of a group of explorers who make use of a newly discovered wormhole to surpass the limitations on human space travel and conquer the vast distances involved in an interstellar voyage.",
    isTop10: true,
    rank: 9
  },
  {
    id: 299536,
    mediaType: 'movie',
    title: "Avengers: Infinity War",
    year: "2018",
    rating: "97% Match",
    imdb: "8.4",
    age: "13+",
    quality: "4K Ultra HD",
    duration: "2h 29m",
    genre: "Action • Sci-Fi",
    category: "Movies",
    image: "https://image.tmdb.org/t/p/w342/7WsyChQLEftFiDOVTGkv3hFpyyt.jpg",
    backdrop: "https://image.tmdb.org/t/p/w1280/lmZFxVIz3ujsbUpogZu3a8iUtx2.jpg",
    description: "As the Avengers and their allies have continued to protect the world from threats too large for any one hero to handle, a new danger has emerged from the cosmic shadows: Thanos.",
    isTop10: true,
    rank: 10
  },
  {
    id: 94605,
    mediaType: 'tv',
    title: "Arcane",
    year: "2024",
    rating: "99% Match",
    imdb: "9.0",
    age: "16+",
    quality: "4K Ultra HD",
    duration: "2 Seasons",
    genre: "Animation • Sci-Fi",
    category: "Series",
    image: "https://image.tmdb.org/t/p/w342/fqldf2t8ztc9aiwn397rWW2vNcF.jpg",
    backdrop: "https://image.tmdb.org/t/p/w1280/9faGSFi5jam6pDWGNd0p8J2vjhg.jpg",
    description: "Amid the stark discord of twin cities Piltover and Zaun, two sisters fight on rival sides of a war between magic technologies and incompatible convictions.",
    isTop10: false,
    rank: 1
  },
  {
    id: 1396,
    mediaType: 'tv',
    title: "Breaking Bad",
    year: "2013",
    rating: "99% Match",
    imdb: "9.5",
    age: "18+",
    quality: "4K Ultra HD",
    duration: "5 Seasons",
    genre: "Drama • Crime",
    category: "Series",
    image: "https://image.tmdb.org/t/p/w342/ztkUQFLlC19CCMYHW9o1zWhJRNq.jpg",
    backdrop: "https://image.tmdb.org/t/p/w1280/tsRy63Mu5cu8etL1X7ZLyf7UP1M.jpg",
    description: "Walter White, a New Mexico chemistry teacher, is diagnosed with Stage III cancer and decides to enter the dangerous world of drugs and crime.",
    isTop10: false,
    rank: 2
  },
  {
    id: 76479,
    mediaType: 'tv',
    title: "The Boys",
    year: "2024",
    rating: "96% Match",
    imdb: "8.7",
    age: "18+",
    quality: "4K Ultra HD",
    duration: "4 Seasons",
    genre: "Sci-Fi • Action",
    category: "Series",
    image: "https://image.tmdb.org/t/p/w342/2zmTngn1tYC1AvfnrFLhxeD82hz.jpg",
    backdrop: "https://image.tmdb.org/t/p/w1280/n6bUvigpRFqSwmPp1m2YADdbRBc.jpg",
    description: "A fun and irreverent take on what happens when superheroes abuse their superpowers rather than use them for good.",
    isTop10: false,
    rank: 3
  },
  {
    id: 94997,
    mediaType: 'tv',
    title: "House of the Dragon",
    year: "2024",
    rating: "95% Match",
    imdb: "8.4",
    age: "18+",
    quality: "4K Ultra HD",
    duration: "2 Seasons",
    genre: "Drama • Fantasy",
    category: "Series",
    image: "https://image.tmdb.org/t/p/w342/1XS1oqL89opfnbLl8WnZY1O1uJx.jpg",
    backdrop: "https://image.tmdb.org/t/p/w1280/2OMB0ynKlyIenMJWI2Dy9IWT4c.jpg",
    description: "The Targaryen dynasty is at the absolute apex of its power, with more than 15 dragons under their yoke.",
    isTop10: false,
    rank: 4
  },
  {
    id: 106379,
    mediaType: 'tv',
    title: "Fallout",
    year: "2024",
    rating: "94% Match",
    imdb: "8.4",
    age: "16+",
    quality: "4K Ultra HD",
    duration: "1 Season",
    genre: "Action • Sci-Fi",
    category: "Series",
    image: "https://image.tmdb.org/t/p/w342/AnsSKrq99JaPpIZ9yfAH0MGzI02.jpg",
    backdrop: "https://image.tmdb.org/t/p/w1280/8Z8G8oXw4L1tNfHw783hL3lZ5.jpg",
    description: "The story of haves and have-nots in a world in which there's almost nothing left to have, 200 years after the apocalypse.",
    isTop10: false,
    rank: 5
  },
  {
    id: 66732,
    mediaType: 'tv',
    title: "Stranger Things",
    year: "2024",
    rating: "97% Match",
    imdb: "8.7",
    age: "16+",
    quality: "4K Ultra HD",
    duration: "4 Seasons",
    genre: "Sci-Fi • Mystery",
    category: "Series",
    image: "https://image.tmdb.org/t/p/w342/49WJfeN0moxb9IPfGn8AIqMGskD.jpg",
    backdrop: "https://image.tmdb.org/t/p/w1280/56v2KjBlU4XaOv9rVYEQypROD7P.jpg",
    description: "When a young boy vanishes, a small town uncovers a mystery involving secret experiments, terrifying supernatural forces and one strange little girl.",
    isTop10: false,
    rank: 6
  },
  {
    id: 100088,
    mediaType: 'tv',
    title: "The Last of Us",
    year: "2024",
    rating: "96% Match",
    imdb: "8.8",
    age: "18+",
    quality: "4K Ultra HD",
    duration: "1 Season",
    genre: "Drama • Sci-Fi",
    category: "Series",
    image: "https://image.tmdb.org/t/p/w342/uKvVjK1qYXxAZRq2gq0kK5j7.jpg",
    backdrop: "https://image.tmdb.org/t/p/w1280/uDgy6hyPd82kOHh6I95FLtLnj6p.jpg",
    description: "Twenty years after modern civilization has been destroyed, Joel is hired to smuggle Ellie out of an oppressive quarantine zone.",
    isTop10: false,
    rank: 7
  },
  {
    id: 126308,
    mediaType: 'tv',
    title: "Shōgun",
    year: "2024",
    rating: "98% Match",
    imdb: "8.7",
    age: "18+",
    quality: "4K Ultra HD",
    duration: "1 Season",
    genre: "Drama • History",
    category: "Series",
    image: "https://image.tmdb.org/t/p/w342/7O4iVfOMQmdCSxhOg1WnzG1AgYT.jpg",
    backdrop: "https://image.tmdb.org/t/p/w1280/5v6BwF4o2qYcT4vM3r8I3U2e9p1.jpg",
    description: "When a mysterious European ship is found marooned in a nearby fishing village, Lord Yoshii Toranaga discovers secrets that could tip the scales of power.",
    isTop10: false,
    rank: 8
  }
];

// TMDB Genre Map
const GENRE_MAP = {
  28: "Action", 12: "Adventure", 16: "Animation", 35: "Comedy",
  80: "Crime", 99: "Documentary", 18: "Drama", 10751: "Family",
  14: "Fantasy", 36: "History", 27: "Horror", 10402: "Music",
  9648: "Mystery", 10749: "Romance", 878: "Sci-Fi", 10770: "TV Movie",
  53: "Thriller", 10752: "War", 37: "Western",
  10759: "Action & Adv", 10765: "Sci-Fi & Fantasy"
};

function formatGenres(genreIds) {
  if (!genreIds || !genreIds.length) return "Cinema";
  return genreIds.slice(0, 2).map(id => GENRE_MAP[id] || "Drama").join(" • ");
}

// ============================================================
// CINEHD GLOBAL SAFESEARCH & UNIVERSAL ADULT/NUDITY FILTER SHIELD
// ============================================================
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
  664413, 829557, 985939,                 // 365 Days trilogy
  216015, 337170, 337171,                 // Fifty Shades trilogy
  105214,                                 // Dark Desire (Oscuro deseo)
  759324, 759174, 760728, 753947, 293550, 763909, 760740, 859630, 225045, // Dark Desires franchise
  126280,                                 // Sex/Life
  135251,                                 // The Idol
  227371, 227230,                         // Fake Profile (Perfil falso)
  135814, 61227, 473415, 293131,         // Voyeur titles
  60658, 460372,                          // Victim of Desire
  2251, 8286, 42419, 222847, 496869, 754740, 1240573, 1235881, // Unfaithful & adulterous titles
  206586,                                 // Obsession (2023)
  979, 980,                               // Nymphomaniac
  11435,                                  // Basic Instinct
  9643                                    // Wild Things
]);

const SAFE_MAINSTREAM_IDS = new Set([
  1434, 456, 2190, 60625, 1399, 1396, 66732, 94605, 1402, 46952,
  275102, 63, 92628, 2391, 38939, 282767, 1107565, 377158, 19995,
  76600, 83533, 597, 466420, 615777, 156022, 345887, 926393, 2288,
  210577, 1412, 1413, 269, 688, 1435, 13945, 60572, 94664, 1325734
]);

function isRestrictedAdultMedia(item) {
  if (!item) return false;
  const numId = Number(item.id);
  if (numId && SAFE_MAINSTREAM_IDS.has(numId)) return false;
  if (item.adult === true) return true;
  if (numId && (RESTRICTED_MEDIA_IDS.has(numId) || (typeof GLOBAL_BANNED_MEDIA_IDS !== 'undefined' && GLOBAL_BANNED_MEDIA_IDS.has(numId)))) return true;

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

function normalizeTMDBItem(item, type, index) {
  if (isRestrictedAdultMedia(item)) return null;
  const isTV = type === 'tv' || !!item.first_air_date;
  const title = item.title || item.name || "Untitled";
  const year = (item.release_date || item.first_air_date || "2026").substring(0, 4);
  const ratingVal = (window.getUnifiedRating && item.id)
    ? window.getUnifiedRating(item.id, item.vote_average)
    : (item.vote_average ? item.vote_average.toFixed(1) : "8.2");
  const matchPercent = Math.min(99, Math.max(80, Math.round((parseFloat(ratingVal) || 8) * 10))) + "% Match";
  const poster = item.poster_path ? `${TMDB_POSTER_URL}${item.poster_path}` : "https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=600&auto=format&fit=crop&q=80";
  const backdrop = item.backdrop_path ? `${TMDB_BACKDROP_URL}${item.backdrop_path}` : poster;

  return {
    id: item.id,
    mediaType: isTV ? 'tv' : 'movie',
    category: isTV ? 'Series' : 'Movies',
    title: title,
    year: year,
    rating: matchPercent,
    imdb: ratingVal,
    age: isTV ? "16+" : "13+",
    quality: "4K Ultra HD",
    duration: isTV ? "TV Series" : (item.runtime ? `${Math.floor(item.runtime / 60)}h ${item.runtime % 60}m` : "Feature Film"),
    genre: formatGenres(item.genre_ids),
    image: poster,
    backdrop: backdrop,
    description: item.overview || `Watch ${title} in 4K Ultra HD streaming online on CineHD. Zero ads, no subscription required.`,
    rank: index !== undefined ? index + 1 : 1
  };
}

// Initialize Application Engine
document.addEventListener('DOMContentLoaded', async () => {
  initEngine();
});

async function initEngine() {
  try {
    loadCachedOrFallback();
    fetchTMDBLive();
    setupEventListeners();
  } catch (err) {
    console.error("CineHD engine initialization fallback:", err);
  }
}

function loadCachedOrFallback() {
  try {
    const cached = localStorage.getItem(CACHE_KEY);
    if (cached) {
      const parsed = JSON.parse(cached);
      if (Date.now() - parsed.timestamp < CACHE_TTL_MS && parsed.database && parsed.database.length >= 8) {
        applyDataToUI(parsed);
        return;
      }
    }
  } catch (e) {
    // Ignore localStorage parse errors
  }

  // Use curated fallback
  const fallbackPack = {
    trendingMovies: fallbackDatabase.filter(m => m.category === 'Movies'),
    trendingTV: fallbackDatabase.filter(m => m.category === 'Series'),
    spotlight4K: fallbackDatabase.slice(0, 8),
    top10: fallbackDatabase.slice(0, 10),
    latest: fallbackDatabase.slice(2, 10),
    database: fallbackDatabase
  };
  applyDataToUI(fallbackPack);
}

async function fetchTMDBLive() {
  try {
    const [trendingRes, nowPlayingRes, tvRes, topRatedRes] = await Promise.all([
      fetch(`${TMDB_BASE_URL}/trending/movie/day?api_key=${TMDB_API_KEY}&without_keywords=${ADULT_EXCLUDE_KEYWORDS}`).then(r => r.json()).catch(() => null),
      fetch(`${TMDB_BASE_URL}/movie/now_playing?api_key=${TMDB_API_KEY}&without_keywords=${ADULT_EXCLUDE_KEYWORDS}`).then(r => r.json()).catch(() => null),
      fetch(`${TMDB_BASE_URL}/trending/tv/day?api_key=${TMDB_API_KEY}&without_keywords=${ADULT_EXCLUDE_KEYWORDS}`).then(r => r.json()).catch(() => null),
      fetch(`${TMDB_BASE_URL}/movie/top_rated?api_key=${TMDB_API_KEY}&without_keywords=${ADULT_EXCLUDE_KEYWORDS}`).then(r => r.json()).catch(() => null)
    ]);

    if (!trendingRes || !trendingRes.results) return;

    const trendingMovies = (trendingRes.results || []).map((m, i) => normalizeTMDBItem(m, 'movie', i)).filter(Boolean).slice(0, 15);
    const latestMovies = (nowPlayingRes?.results || []).map((m, i) => normalizeTMDBItem(m, 'movie', i)).filter(Boolean).slice(0, 15);
    const trendingTV = (tvRes?.results || []).map((m, i) => normalizeTMDBItem(m, 'tv', i)).filter(Boolean).slice(0, 15);
    const spotlight4K = (topRatedRes?.results || trendingRes.results).map((m, i) => normalizeTMDBItem(m, 'movie', i)).filter(Boolean).slice(0, 10);

    const allCombined = [...trendingMovies, ...latestMovies, ...trendingTV];
    const uniqueMap = new Map();
    allCombined.forEach(item => {
      const key = `${item.mediaType}-${item.id}`;
      if (!uniqueMap.has(key)) uniqueMap.set(key, item);
    });
    const combinedDatabase = Array.from(uniqueMap.values());

    const dataPack = {
      timestamp: Date.now(),
      trendingMovies,
      trendingTV,
      spotlight4K,
      top10: trendingMovies.slice(0, 10),
      latest: latestMovies.slice(0, 10),
      database: combinedDatabase
    };

    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify(dataPack));
    } catch (e) {}

    applyDataToUI(dataPack);
  } catch (err) {
    console.warn("Live TMDB fetch error, running on cache/fallback:", err);
  }
}

function applyDataToUI(data) {
  activeMovieDatabase = data.database || fallbackDatabase;
  liveTrendingMovies = data.trendingMovies || [];
  liveTrendingTV = data.trendingTV || [];
  liveSpotlight4K = data.spotlight4K || [];
  liveTop10 = data.top10 || [];
  liveLatest = data.latest || [];

  // Automatically update Hero Billboard with today's #1 Trending Title
  updateHeroBillboard(liveTop10[0] || liveTrendingMovies[0] || fallbackDatabase[0]);

  // Render Unique Sliders
  renderWidescreenSpotlight(liveSpotlight4K);
  renderTop10Slider(liveTop10);
  renderTabbedSlider(activeTabType === 'movies' ? liveTrendingMovies : liveTrendingTV);
  renderStandardRow('row-latest', liveLatest);
  renderStandardRow('row-series', liveTrendingTV);
}

// ============================================================
// CINEHD HERO BILLBOARD ENGINE (Sub-1.2s LCP Single Billboard)
// ============================================================
function updateHeroBillboard(topMovie) {
  if (!topMovie) return;

  const heroImg = document.querySelector('.hero-img-lcp');
  const heroTitle = document.querySelector('#hero-movie-title');
  const heroDesc = document.querySelector('#hero-movie-desc');
  const heroImdb = document.querySelector('#hero-movie-imdb');
  const heroYear = document.querySelector('#hero-movie-year');
  const heroDuration = document.querySelector('#hero-movie-duration');
  const heroQuality = document.querySelector('#hero-movie-quality');
  const heroPlayBtn = document.querySelector('#hero-play-btn');
  const heroExploreBtn = document.querySelector('#hero-explore-btn');
  const genreContainer = document.querySelector('#hero-genre-pills');
  const rankBadge = document.querySelector('#hero-badge-rank');
  const typeBadge = document.querySelector('#hero-badge-type');

  const url = getMediaUrl(topMovie);

  // Direct image assignment - paints immediately with no mismatched layers
  if (heroImg && topMovie.backdrop && heroImg.src !== topMovie.backdrop) {
    heroImg.src = topMovie.backdrop;
    heroImg.alt = `Watch ${topMovie.title} 4K Ultra HD Online Free - CineHD`;
    heroImg.style.opacity = '0.85';
  }

  if (heroTitle && heroTitle.textContent !== topMovie.title) heroTitle.textContent = topMovie.title;
  if (heroDesc) heroDesc.textContent = topMovie.description || '';
  const heroRating = (window.getUnifiedRating && topMovie.id) ? window.getUnifiedRating(topMovie.id, topMovie.imdb) : (topMovie.imdb || '8.5');
  if (heroImdb) heroImdb.innerHTML = `★ ${heroRating} TMDB`;
  if (heroYear) heroYear.textContent = topMovie.year || '2026';
  if (heroDuration) {
    const hasRuntime = topMovie.duration && topMovie.duration !== 'Feature Film' && topMovie.duration !== 'TV Series';
    if (hasRuntime) {
      heroDuration.textContent = topMovie.duration;
      heroDuration.classList.remove('hidden');
    } else {
      heroDuration.classList.add('hidden');
    }
  }
  if (heroQuality) heroQuality.textContent = topMovie.quality || '4K Ultra HD';
  if (rankBadge) rankBadge.textContent = '#1 Trending Today';
  if (typeBadge) typeBadge.textContent = topMovie.category === 'Series' ? 'TV Series' : 'Feature Film';

  if (genreContainer && topMovie.genre) {
    const genres = topMovie.genre.split('•').map(g => g.trim());
    genreContainer.innerHTML = genres.map(g => `
      <span class="px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-md bg-white/10 text-slate-300 text-[10px] sm:text-[11px] font-medium">${g}</span>
    `).join('');
  }

  if (heroPlayBtn) heroPlayBtn.onclick = () => { window.location.href = url; };
  if (heroExploreBtn) heroExploreBtn.onclick = () => { window.location.href = url; };
}

// ============================================================
// UNIQUE SLIDER 1: 16:9 WIDESCREEN 4K SPOTLIGHT (Movie-Box)
// ============================================================
function renderWidescreenSpotlight(items) {
  const container = document.getElementById('row-widescreen-spotlight');
  if (!container) return;

  container.innerHTML = items.map(item => `
    <a 
      href="${getMediaUrl(item)}" 
      class="widescreen-item group" 
      title="Watch ${item.title} (${item.year}) in 4K Ultra HD - CineHD"
    >
      <div class="chd-widescreen-card relative shadow-lg">
        <img 
          src="${item.backdrop || item.image}" 
          alt="${item.title} 4K Stream" 
          class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          loading="lazy"
          decoding="async"
          width="640"
          height="360"
        />
        <!-- Bottom Vignette Scrim -->
        <div class="absolute inset-0 bg-gradient-to-t from-[#080a0f] via-[#080a0f]/40 to-transparent"></div>
        
        <!-- Top Badges -->
        <div class="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between">
          <span class="px-2 py-0.5 rounded text-[10px] font-black tracking-wider uppercase bg-amber-500 text-slate-950 shadow-[0_0_10px_rgba(245,158,11,0.5)]">
            4K UHD
          </span>
          <span class="px-2 py-0.5 rounded text-[10px] font-bold bg-black/60 backdrop-blur border border-amber-500/30 text-amber-300 flex items-center gap-1">
            ★ ${item.imdb}
          </span>
        </div>

        <!-- Center Quick Play Hover Button -->
        <div class="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
          <div class="w-12 h-12 rounded-full bg-amber-500 text-slate-950 flex items-center justify-center shadow-[0_0_20px_rgba(245,158,11,0.8)] transform scale-90 group-hover:scale-100 transition-transform">
            <svg class="w-5 h-5 fill-slate-950 ml-0.5" viewBox="0 0 24 24"><polygon points="6 4 20 12 6 20 6 4" /></svg>
          </div>
        </div>

        <!-- Bottom Content -->
        <div class="absolute inset-x-0 bottom-0 p-3 sm:p-4">
          <h3 class="text-xs sm:text-sm font-bold text-white truncate drop-shadow">${item.title}</h3>
          <div class="flex items-center gap-2 text-[10px] sm:text-xs text-slate-300 mt-1">
            <span>${item.year}</span>
            <span>&bull;</span>
            <span class="text-amber-400 font-semibold">${item.genre}</span>
          </div>
        </div>
      </div>
    </a>
  `).join('');
}

// ============================================================
// UNIQUE SLIDER 2: TOP 10 NUMBERED SLIDER
// ============================================================
function renderTop10Slider(items) {
  const container = document.getElementById('row-top10');
  if (!container) return;

  container.innerHTML = items.slice(0, 10).map((item, index) => `
    <a 
      href="${getMediaUrl(item)}" 
      class="top10-item group" 
      title="Watch #${index + 1} ${item.title} Free on CineHD"
    >
      <span class="chd-rank-num ${index === 9 ? 'double-digit' : ''}">${index + 1}</span>
      <div class="chd-card ml-7 sm:ml-9 md:ml-10 lg:ml-12 relative rounded-xl overflow-hidden bg-[#131822] aspect-[2/3] border border-amber-500/20 shadow-md">
        <img 
          src="${item.image}" 
          alt="Watch ${item.title} Online Free on CineHD" 
          class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          loading="lazy"
          decoding="async"
          width="240"
          height="360"
        />
        <div class="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity p-3 flex flex-col justify-end">
          <div class="flex items-center gap-1.5 mb-1">
            <span class="w-6 h-6 rounded-full bg-amber-400 text-black flex items-center justify-center shadow">
              <svg class="w-3 h-3 fill-black ml-0.5" viewBox="0 0 24 24"><polygon points="6 4 20 12 6 20 6 4"/></svg>
            </span>
            <span class="text-xs font-bold text-amber-400">${item.imdb}</span>
          </div>
          <div class="text-xs font-bold text-white truncate">${item.title}</div>
          <div class="flex items-center gap-1 text-[10px] text-slate-300 mt-0.5">
            <span>${item.year}</span>
            <span class="text-amber-400 font-bold ml-auto">4K</span>
          </div>
        </div>
      </div>
    </a>
  `).join('');
}

// ============================================================
// UNIQUE SLIDER 3: INTERACTIVE TABBED SLIDER (Movies vs TV)
// ============================================================
function renderTabbedSlider(items) {
  const container = document.getElementById('row-tabbed-slider');
  if (!container) return;

  container.innerHTML = items.slice(0, 12).map(item => createStandardCard(item)).join('');
}

window.switchTab = function (type) {
  activeTabType = type;
  const movieBtn = document.getElementById('tab-btn-movies');
  const tvBtn = document.getElementById('tab-btn-tv');

  if (type === 'movies') {
    movieBtn?.classList.add('active');
    tvBtn?.classList.remove('active');
    renderTabbedSlider(liveTrendingMovies);
  } else {
    tvBtn?.classList.add('active');
    movieBtn?.classList.remove('active');
    renderTabbedSlider(liveTrendingTV);
  }
};

// ============================================================
// DIRECTORY / GRID CARD RENDERER (100% Column Width for Search & Grids)
// ============================================================
function createDirectoryCard(item) {
  const itemUrl = getMediaUrl(item);
  return `
    <a 
      href="${itemUrl}" 
      class="chd-card w-full group bg-[#131822] rounded-xl overflow-hidden border border-amber-500/20 shadow relative select-none block hover:border-amber-400/60 transition-all"
      title="Watch ${item.title} (${item.year}) Online Free HD - CineHD"
    >
      <div class="relative aspect-[2/3] overflow-hidden bg-black/50">
        <img 
          src="${item.image}" 
          alt="Watch ${item.title} Online Free HD on CineHD" 
          class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
          loading="lazy"
          decoding="async"
          onerror="this.src='https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=600&auto=format&fit=crop&q=80'"
        />
        <div class="absolute top-2 right-2 bg-gradient-to-r from-amber-400 to-amber-600 text-slate-950 text-[9px] font-black px-1.5 py-0.5 rounded shadow tracking-wider uppercase">
          ${item.quality && item.quality.includes('4K') ? '4K' : 'HD'}
        </div>
        ${item.category === 'Series' ? '<div class="absolute top-2 left-2 bg-[#080a0f]/85 backdrop-blur text-amber-300 text-[9px] font-bold px-1.5 py-0.5 rounded border border-amber-500/30">SERIES</div>' : ''}
        
        <!-- Hover Scrim -->
        <div class="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity p-2.5 flex flex-col justify-end">
          <div class="flex items-center gap-1 mb-1">
            <span class="w-5 h-5 rounded-full bg-amber-400 text-black flex items-center justify-center shadow">
              <svg class="w-2.5 h-2.5 fill-black ml-0.5" viewBox="0 0 24 24"><polygon points="5 3 19 12 5 21 5 3"/></svg>
            </span>
            <span class="text-[11px] font-bold text-amber-400">★ ${item.imdb}</span>
          </div>
          <div class="text-[11px] font-bold text-white truncate">${item.title}</div>
        </div>
      </div>
      <div class="p-2 sm:p-2.5 bg-[#131822]">
        <h4 class="text-xs sm:text-sm font-bold text-white truncate group-hover:text-amber-400 transition-colors">
          ${item.title}
        </h4>
        <div class="flex items-center justify-between text-[11px] text-slate-400 mt-1">
          <span class="text-amber-400/90 font-semibold">★ ${item.imdb}</span>
          <span>${item.year}</span>
          <span class="px-1 border border-white/20 text-[9px] text-slate-300 rounded">${item.category === 'Series' ? 'TV' : '4K'}</span>
        </div>
      </div>
    </a>
  `;
}

// ============================================================
// STANDARD 2:3 POSTER CARD RENDERER (For Horizontal Rails)
// ============================================================
function createStandardCard(item) {
  return `
    <a 
      href="${getMediaUrl(item)}" 
      class="standard-item group" 
      title="Stream ${item.title} (${item.year}) Free HD"
    >
      <div class="chd-card relative aspect-[2/3] bg-[#131822] shadow">
        <img 
          src="${item.image}" 
          alt="${item.title}" 
          class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          loading="lazy"
          decoding="async"
          width="240"
          height="360"
        />
        <div class="absolute top-2 right-2 bg-gradient-to-r from-amber-400 to-amber-600 text-slate-950 text-[9px] font-black px-1.5 py-0.5 rounded shadow tracking-wider uppercase">
          ${item.quality && item.quality.includes('4K') ? '4K' : 'HD'}
        </div>
        ${item.category === 'Series' ? '<div class="absolute top-2 left-2 bg-[#080a0f]/85 backdrop-blur text-amber-300 text-[9px] font-bold px-1.5 py-0.5 rounded border border-amber-500/30">SERIES</div>' : ''}
        
        <!-- Hover Scrim -->
        <div class="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity p-3 flex flex-col justify-end">
          <div class="flex items-center gap-1.5 mb-1">
            <span class="w-6 h-6 rounded-full bg-amber-400 text-black flex items-center justify-center shadow">
              <svg class="w-3 h-3 fill-black ml-0.5" viewBox="0 0 24 24"><polygon points="6 4 20 12 6 20 6 4"/></svg>
            </span>
            <span class="text-xs font-bold text-amber-400">${item.imdb}</span>
          </div>
          <div class="text-xs font-bold text-white truncate">${item.title}</div>
          <div class="flex items-center gap-1 text-[10px] text-slate-300 mt-0.5">
            <span>${item.year}</span>
            <span class="text-amber-400 font-bold ml-auto">${item.category === 'Series' ? 'TV' : '4K'}</span>
          </div>
        </div>
      </div>
      <div class="mt-2 text-xs font-bold text-slate-200 group-hover:text-amber-400 transition-colors truncate">
        ${item.title}
      </div>
      <div class="text-[11px] text-slate-400 flex items-center justify-between">
        <span>${item.year}</span>
        <span class="text-amber-400/90 font-medium">★ ${item.imdb}</span>
      </div>
    </a>
  `;
}

function renderStandardRow(containerId, items) {
  const container = document.getElementById(containerId);
  if (!container) return;
  container.innerHTML = items.map(item => createStandardCard(item)).join('');
}

// ============================================================
// HORIZONTAL ROW SMOOTH SCROLLING
// ============================================================
window.scrollRow = function (rowId, direction) {
  const row = document.getElementById(rowId);
  if (!row) return;
  const scrollAmount = row.clientWidth * 0.75;
  row.scrollBy({
    left: direction === 'left' ? -scrollAmount : scrollAmount,
    behavior: 'smooth'
  });
};

// ============================================================
// LIVE SEARCH ENGINE WITH MODAL & DEBOUNCE
// ============================================================
let searchDebounce = null;

function setupEventListeners() {
  const searchInput = document.getElementById('modal-search-input');
  const clearBtn = document.getElementById('modal-search-clear');

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      const q = e.target.value.trim();
      if (clearBtn) {
        clearBtn.classList.toggle('hidden', q.length === 0);
      }
      clearTimeout(searchDebounce);
      searchDebounce = setTimeout(() => {
        executeLiveSearch(q);
      }, 250);
    });

    // Instant execution on paste event (resolves paste-fill quirk)
    searchInput.addEventListener('paste', (e) => {
      setTimeout(() => {
        const q = searchInput.value.trim();
        if (clearBtn) clearBtn.classList.toggle('hidden', q.length === 0);
        clearTimeout(searchDebounce);
        executeLiveSearch(q);
      }, 20);
    });
  }
}

window.openSearchModal = function (query) {
  const modal = document.getElementById('search-results-modal');
  const input = document.getElementById('modal-search-input');
  const clearBtn = document.getElementById('modal-search-clear');
  if (modal) {
    modal.classList.remove('hidden');
    if (typeof query === 'string' && query.trim() !== '') {
      if (input) input.value = query;
      if (clearBtn) clearBtn.classList.remove('hidden');
      executeLiveSearch(query.trim());
    }
    input?.focus();
  }
};

window.closeSearchModal = function () {
  const modal = document.getElementById('search-results-modal');
  if (modal) modal.classList.add('hidden');
};

window.clearModalSearch = function () {
  const input = document.getElementById('modal-search-input');
  const clearBtn = document.getElementById('modal-search-clear');
  if (input) {
    input.value = '';
    input.focus();
  }
  if (clearBtn) clearBtn.classList.add('hidden');
  executeLiveSearch('');
};

window.executeLiveSearch = executeLiveSearch;
window.performLiveSearch = executeLiveSearch;

function escapeHtml(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

async function executeLiveSearch(query) {
  const grid = document.getElementById('search-results-grid');
  if (!grid) return;

  if (!query) {
    // Show top picks by default in search modal
    grid.innerHTML = activeMovieDatabase.filter(m => !isRestrictedAdultMedia(m)).slice(0, 18).map(item => createDirectoryCard(item)).join('');
    return;
  }

  // Immediate SafeSearch & 18+ Erotic Query Interception (CineHD Standard)
  const qTrim = query.trim().toLowerCase();
  const isRestrictedQuery = (typeof RESTRICTED_QUERY_REGEX !== 'undefined' && RESTRICTED_QUERY_REGEX.test(qTrim)) ||
                            (typeof RESTRICTED_TITLE_REGEX !== 'undefined' && RESTRICTED_TITLE_REGEX.test(qTrim)) ||
                            (typeof RESTRICTED_KEYWORD_REGEX !== 'undefined' && RESTRICTED_KEYWORD_REGEX.test(qTrim));
  if (isRestrictedQuery) {
    grid.innerHTML = `
      <div class="col-span-full py-16 text-center space-y-3">
        <div class="w-12 h-12 rounded-full bg-red-600/20 text-red-500 flex items-center justify-center mx-auto text-xl font-black">🛡️</div>
        <div class="text-white font-bold text-base">Restricted Content Notice</div>
        <div class="text-slate-400 text-xs max-w-md mx-auto">Adult, 18+ erotic, and sexually explicit titles are strictly restricted on CineHD under our Family-Safe policy. Please search for mainstream cinema and TV series.</div>
      </div>
    `;
    return;
  }

  // 1. Filter local database (enforcing adult shield)
  const qLower = query.toLowerCase();
  const localMatches = activeMovieDatabase.filter(m => 
    !isRestrictedAdultMedia(m) && (
      m.title.toLowerCase().includes(qLower) || 
      (m.genre && m.genre.toLowerCase().includes(qLower))
    )
  );

  // 2. Fetch live TMDB multi-search if query >= 2 characters
  let remoteMatches = [];
  if (query.length >= 2) {
    try {
      const res = await fetch(`${TMDB_BASE_URL}/search/multi?api_key=${TMDB_API_KEY}&query=${encodeURIComponent(query)}&include_adult=false`);
      const data = await res.json();
      if (data && data.results) {
        remoteMatches = data.results
          .filter(r => (r.media_type === 'movie' || r.media_type === 'tv') && r.poster_path && !isRestrictedAdultMedia(r))
          .map((r, i) => normalizeTMDBItem(r, r.media_type, i))
          .filter(Boolean)
          .slice(0, 18);
      }
    } catch (e) {}
  }

  // Merge unique
  const combined = [...localMatches];
  remoteMatches.forEach(item => {
    if (!combined.some(c => c.id === item.id && c.mediaType === item.mediaType)) {
      combined.push(item);
    }
  });

  if (combined.length === 0) {
    grid.innerHTML = `
      <div class="col-span-full py-16 text-center text-slate-400">
        <svg class="w-12 h-12 text-slate-600 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
        <p class="text-base font-semibold text-white">No results found for "${escapeHtml(query)}"</p>
        <p class="text-xs text-slate-400 mt-1">Try searching by title, actor, director, or genre.</p>
      </div>
    `;
    return;
  }

  grid.innerHTML = combined.map(item => createDirectoryCard(item)).join('');
}

// ============================================================
// ACCORDION FAQ TOGGLE
// ============================================================
window.toggleFaq = function (button) {
  const content = button.nextElementSibling;
  const icon = button.querySelector('.faq-chevron');
  const isOpen = content.classList.contains('open');

  // Close all other accordions
  document.querySelectorAll('.chd-faq-content').forEach(c => c.classList.remove('open'));
  document.querySelectorAll('.faq-chevron').forEach(i => i.classList.remove('rotate-180'));

  if (!isOpen) {
    content.classList.add('open');
    icon?.classList.add('rotate-180');
  }
};
