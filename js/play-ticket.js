/**
 * One-time play tickets (static hosting friendly).
 * Ticket lives only in this browser's sessionStorage.
 * URL is opaque: player.html?t=TOKEN — share/copy/reopen fails after first use.
 */
const PLAY_TICKET_PREFIX = "goojara_ot_";
const PLAY_TICKET_TTL_MS = 4 * 60 * 1000; // must open player within 4 minutes

function _randomToken() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) return crypto.randomUUID().replace(/-/g, "");
  return Date.now().toString(36) + Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2);
}

/** Create ticket + go to player. Payload: id, type, title, imdb, season, episode */
function openPlayerOnce(payload) {
  const token = _randomToken();
  const data = {
    id: String(payload.id || ""),
    type: payload.type === "tv" ? "tv" : "movie",
    title: payload.title || "",
    imdb: payload.imdb || "",
    season: String(payload.season || "1"),
    episode: String(payload.episode || "1"),
    exp: Date.now() + PLAY_TICKET_TTL_MS,
  };
  try {
    sessionStorage.setItem(PLAY_TICKET_PREFIX + token, JSON.stringify(data));
  } catch (e) {
    console.error(e);
    alert("Unable to start watch session. Allow site storage and try again.");
    return;
  }
  const playerUrl = "/player?t=" + encodeURIComponent(token);
  if (typeof window.fireDirectLinkAd === "function" && window.fireDirectLinkAd()) {
    setTimeout(function () { location.href = playerUrl; }, 75);
  } else {
    location.href = playerUrl;
  }
}

/**
 * Read + delete ticket (one-time). Returns payload or null.
 */
function consumePlayTicket(token) {
  if (!token) return null;
  const key = PLAY_TICKET_PREFIX + token;
  let raw = null;
  try {
    raw = sessionStorage.getItem(key);
    sessionStorage.removeItem(key);
  } catch (e) {
    return null;
  }
  if (!raw) return null;
  try {
    const data = JSON.parse(raw);
    if (!data || !data.id || !data.exp || data.exp < Date.now()) return null;
    return data;
  } catch (e) {
    return null;
  }
}
