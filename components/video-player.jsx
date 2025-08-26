"use client";

import { useEffect, useRef } from "react";
import { toEmbeddableYouTube, isYouTubeUrl, extractYouTubeId } from "@/lib/normalize-video-url";

/**
 * VideoPlayer
 * - Plays YouTube (via IFrame API) or direct video files (.mp4, .webm)
 * - Calls onEnded() when the video finishes so progress can be updated.
 */
export const VideoPlayer = ({ url, onEnded }) => {
  const containerRef = useRef(null);
  const playerRef = useRef(null);
  const safeUrl = toEmbeddableYouTube(url);

  useEffect(() => {
    if (!isYouTubeUrl(url)) return;
    const ensureAPI = () =>
      new Promise((resolve) => {
        if (window.YT && window.YT.Player) return resolve();
        const tag = document.createElement("script");
        tag.src = "https://www.youtube.com/iframe_api";
        window.onYouTubeIframeAPIReady = () => resolve();
        document.head.appendChild(tag);
      });

    let destroyed = false;
    const setup = async () => {
      await ensureAPI();
      if (destroyed) return;
      const id = extractYouTubeId(safeUrl) || extractYouTubeId(url);
      playerRef.current = new window.YT.Player(containerRef.current, {
        videoId: id || undefined,
        events: {
          onStateChange: (e) => {
            if (e?.data === window.YT.PlayerState.ENDED) {
              onEnded && onEnded();
            }
          },
        },
        playerVars: {
          origin: typeof window !== "undefined" ? window.location.origin : undefined,
          rel: 0,
          modestbranding: 1,
          playsinline: 1,
          enablejsapi: 1,
        },
      });
    };
    setup();

    return () => {
      destroyed = true;
      try { playerRef.current?.destroy?.(); } catch {}
    };
  }, [url, safeUrl, onEnded]);

  if (isYouTubeUrl(url)) {
    return (
      <div className="relative aspect-video">
        <div ref={containerRef} className="w-full h-full" />
      </div>
    );
  }

  // Fallback: regular HTML5 video for local/remote files.
  return (
    <div className="relative aspect-video">
      <video
        className="w-full h-full"
        src={safeUrl}
        controls
        onEnded={() => onEnded && onEnded()}
      />
    </div>
  );
};
