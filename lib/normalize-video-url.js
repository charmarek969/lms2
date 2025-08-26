
/**
 * Convert common YouTube links (watch, shorts, youtu.be, playlist)
 * to an embeddable URL that works inside an <iframe>.
 * Falls back to the original URL when it isn't a YouTube link.
 */
export function toEmbeddableYouTube(url) {
  if (!url || typeof url !== "string") return url;

  try {
    const u = new URL(url.trim());

    // Recognize YouTube hostnames
    const host = u.hostname.replace(/^www\./, "");
    const isYouTube =
      host === "youtube.com" ||
      host === "m.youtube.com" ||
      host === "youtu.be" ||
      host === "music.youtube.com";

    if (!isYouTube) {
      return url;
    }

    // Prefer privacy-enhanced domain
    const YT_BASE = "https://www.youtube-nocookie.com";

    // youtu.be/<id>?enablejsapi=1
    if (host === "youtu.be") {
      const id = u.pathname.split("/").filter(Boolean)[0];
      const query = u.search ? u.search.replace(/^\?/, "&") : "";
      return `${YT_BASE}/embed/${id}${query}`;
    }

    // youtube.com/shorts/<id>
    if (/^\/shorts\//.test(u.pathname)) {
      const id = u.pathname.split("/")[2];
      const query = u.search ? u.search.replace(/^\?/, "&") : "";
      return `${YT_BASE}/embed/${id}${query}`;
    }

    // youtube.com/watch?v=<id> (may include list)
    if (u.pathname === "/watch") {
      const id = u.searchParams.get("v");
      const list = u.searchParams.get("list");
      const params = new URLSearchParams();

      // keep start time (t or start) if present
      const t = u.searchParams.get("t") || u.searchParams.get("start");
      if (t) params.set("start", String(parseInt(t, 10)));

      if (list && id) {
        params.set("list", list);
      }

      const suffix = params.toString() ? `?${params.toString()}` : "";
      if (id) return `${YT_BASE}/embed/${id}${suffix}${suffix ? '&' : '?'}enablejsapi=1`;

      // watch with playlist only (no v) -> videoseries
      if (list && !id) return `${YT_BASE}/embed/videoseries?list=${list}&enablejsapi=1`;

      return url;
    }

    // youtube.com/playlist?list=<id>
    if (u.pathname === "/playlist") {
      const list = u.searchParams.get("list");
      if (list) return `${YT_BASE}/embed/videoseries?list=${list}&enablejsapi=1`;
    }

    // Already looks like /embed/<id> or /embed/videoseries
    if (/^\/embed\//.test(u.pathname)) {
      return `${YT_BASE}${u.pathname}${u.search}`;
    }

    // Fallback to original
    return url;
  } catch {
    return url;
  }
}


/** Returns true if url is a YouTube link */
export function isYouTubeUrl(url) {
  try {
    const u = new URL((url||"").trim());
    const host = u.hostname.replace(/^www\./, "");
    return ["youtube.com","m.youtube.com","youtu.be","music.youtube.com"].includes(host);
  } catch {
    return false;
  }
}

/** Extract best-effort video ID from a YouTube URL (watch/youtu.be/shorts/embed)?enablejsapi=1 */
export function extractYouTubeId(url) {
  try {
    const u = new URL((url||"").trim());
    const host = u.hostname.replace(/^www\./, "");
    if (host === "youtu.be") {
      const id = u.pathname.split("/").filter(Boolean)[0];
      return id || null;
    }
    if (/^\/shorts\//.test(u.pathname)) return u.pathname.split("/")[2] || null;
    if (u.pathname === "/watch") return u.searchParams.get("v");
    if (/^\/embed\//.test(u.pathname)) return u.pathname.split("/")[2] || null;
    return null;
  } catch {
    return null;
  }
}
