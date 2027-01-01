"use client";

import { useState } from "react";
import { Play } from "lucide-react";

type ArticleVideoEmbedProps = {
  videoId: string;
  title: string;
  kicker?: string;
  videoSrc?: string;
};

/**
 * Minimal Neo-Brutalist inline video player with click-to-play thumbnail facade.
 * Uses standard youtube.com/embed so existing browser sessions avoid nocookie bot-walls,
 * and supports a direct self-hosted videoSrc when provided.
 */
export default function ArticleVideoEmbed({
  videoId,
  title,
  kicker = "ویدیوی مرتبط با مصاحبه APM",
  videoSrc,
}: ArticleVideoEmbedProps) {
  const [playing, setPlaying] = useState(false);
  const [useFallbackPoster, setUseFallbackPoster] = useState(false);
  const watchUrl = `https://youtu.be/${encodeURIComponent(videoId)}`;
  const embedUrl = `https://www.youtube.com/embed/${encodeURIComponent(videoId)}?autoplay=1&rel=0&playsinline=1`;
  const posterUrl = `https://i.ytimg.com/vi/${encodeURIComponent(videoId)}/${useFallbackPoster ? "hqdefault" : "maxresdefault"}.jpg`;

  return (
    <figure className="my-10 md:my-12 not-prose" dir="rtl">
      <div className="border-2 border-black bg-black text-white shadow-[4px_4px_0px_#000] md:shadow-[6px_6px_0px_#000]">
        {/* نوار مینی‌مال بالا */}
        <div className="flex items-center justify-between gap-3 border-b-2 border-black bg-[#fafafa] px-3.5 py-2 text-black sm:px-4">
          <div className="flex min-w-0 items-center gap-2">
            <span
              aria-hidden="true"
              className="h-2.5 w-2.5 shrink-0 border border-black bg-[#c8ff00]"
            />
            <span
              className="truncate text-xs font-black sm:text-sm"
              style={{ fontFamily: "var(--font-doran)" }}
            >
              {kicker}
            </span>
          </div>
          <a
            href={watchUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 font-mono text-[10px] font-bold tracking-[0.16em] text-neutral-600 transition-colors hover:text-black"
            dir="ltr"
          >
            YOUTUBE ↗
          </a>
        </div>

        {/* کادر ۱۶:۹ پخش درون صفحه */}
        <div className="relative aspect-video w-full overflow-hidden bg-black">
          {playing ? (
            videoSrc ? (
              <video
                src={videoSrc}
                poster={posterUrl}
                controls
                autoPlay
                playsInline
                preload="metadata"
                className="absolute inset-0 h-full w-full bg-black object-contain"
              />
            ) : (
              <iframe
                src={embedUrl}
                title={title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
                className="absolute inset-0 h-full w-full border-0"
              />
            )
          ) : (
            <button
              type="button"
              onClick={() => setPlaying(true)}
              aria-label={`پخش ویدیو: ${title}`}
              className="group relative block h-full w-full cursor-pointer text-right focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c8ff00]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={posterUrl}
                alt={title}
                loading="lazy"
                decoding="async"
                onError={() => {
                  if (!useFallbackPoster) setUseFallbackPoster(true);
                }}
                className="h-full w-full object-cover opacity-85 transition-all duration-300 group-hover:scale-[1.02] group-hover:opacity-100"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent transition-opacity group-hover:via-black/15" />

              {/* دکمه پخش مرکزی */}
              <span className="absolute inset-0 flex items-center justify-center">
                <span className="flex h-14 w-14 items-center justify-center border-2 border-black bg-[#c8ff00] text-black shadow-[4px_4px_0px_#000] transition-transform duration-200 group-hover:scale-105 group-active:translate-x-0.5 group-active:translate-y-0.5 sm:h-16 sm:w-16">
                  <Play
                    className="h-6 w-6 fill-black sm:h-7 sm:w-7"
                    aria-hidden="true"
                  />
                </span>
              </span>

              {/* عنوان پایین کادر */}
              <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 px-4 py-3 sm:px-5 sm:py-4">
                <span
                  className="truncate text-sm font-black text-white sm:text-base"
                  style={{ fontFamily: "var(--font-doran)" }}
                >
                  {title}
                </span>
                <span
                  className="shrink-0 border border-white/25 bg-black/70 px-2 py-0.5 font-mono text-[10px] font-bold text-[#c8ff00]"
                  dir="ltr"
                >
                  PLAY IN PAGE
                </span>
              </span>
            </button>
          )}
        </div>
      </div>
    </figure>
  );
}
