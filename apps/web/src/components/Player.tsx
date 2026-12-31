import { Box } from "@mui/material";
import { useEffect, useRef } from "react";
import { saveProgress } from "../api/queries";

type YouTubePlayer = { getCurrentTime?: () => number; destroy: () => void };
declare global {
  interface Window {
    YT?: { Player: new (el: HTMLElement, options: object) => YouTubePlayer };
    onYouTubeIframeAPIReady?: () => void;
  }
}

let apiReady: Promise<void> | undefined;
function loadYouTubeApi() {
  apiReady ??= new Promise<void>((resolve) => {
    if (window.YT?.Player) return resolve();
    window.onYouTubeIframeAPIReady = () => resolve();
    const script = document.createElement("script");
    script.src = "https://www.youtube.com/iframe_api";
    document.head.append(script);
  });
  return apiReady;
}

type Props = { episodeId: number; youtubeId: string; startAt: number; title: string };

export function Player({ episodeId, youtubeId, startAt, title }: Props) {
  const host = useRef<HTMLDivElement>(null);
  // Read once: a later refetch of progress must not restart the video.
  const start = useRef(startAt);

  useEffect(() => {
    let player: YouTubePlayer | undefined;
    let cancelled = false;
    let last = start.current;
    // YouTube replaces the element it is given, so hand it one React does not own.
    const mount = document.createElement("div");
    host.current?.append(mount);

    void loadYouTubeApi().then(() => {
      if (cancelled || !window.YT) return;
      player = new window.YT.Player(mount, {
        videoId: youtubeId,
        host: "https://www.youtube-nocookie.com",
        width: "100%",
        height: "100%",
        playerVars: { start: start.current, rel: 0 },
      });
    });

    const timer = setInterval(() => {
      const now = Math.floor(player?.getCurrentTime?.() ?? 0);
      if (now > 0 && now !== last) {
        last = now;
        void saveProgress(episodeId, now);
      }
    }, 5000);

    return () => {
      cancelled = true;
      clearInterval(timer);
      player?.destroy();
      mount.remove();
    };
  }, [episodeId, youtubeId]);

  return (
    <Box
      ref={host}
      aria-label={title}
      sx={{ aspectRatio: "16 / 9", bgcolor: "black", "& iframe": { display: "block" } }}
    />
  );
}
