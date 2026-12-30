"use client";

import { useState } from "react";
import { Headphones, Play } from "lucide-react";

type ArticlePodcastEmbedProps = {
  embedUrl: string;
  episodeUrl: string;
  title: string;
  kicker?: string;
  durationLabel?: string;
};

const WAVE_BARS = [16, 28, 20, 38, 24, 34, 18, 40, 26, 32, 20, 36];

function withAutoplay(url: string): string {
  try {
    const parsed = new URL(url);
    parsed.searchParams.set("autoplay", "1");
    return parsed.toString();
  } catch {
    return url.replace(/autoplay=0/i, "autoplay=1");
  }
}

/**
 * Minimal Neo-Brutalist Castbox click-to-load iframe wrapper matching ArticleVideoEmbed.
 * Defers Castbox scripts/fonts until the user clicks Play, while still counting plays in Castbox.
 */
export default function ArticlePodcastEmbed({
  embedUrl,
  episodeUrl,
  title,
  kicker = "اپیزود صوتی مقاله · کست‌باکس",
  durationLabel = "۶۸ دقیقه · پخش درون صفحه",
}: ArticlePodcastEmbedProps) {
  const [loaded, setLoaded] = useState(false);

  return (
    <section
      aria-label={title}
      className="mb-10 md:mb-12 border-2 border-black bg-white text-black shadow-[4px_4px_0px_#000] md:shadow-[6px_6px_0px_#000]"
      dir="rtl"
    >
      {/* نوار مینی‌مال بالا هم‌استایل با پلیر یوتیوب */}
      <div className="flex items-center justify-between gap-3 border-b-2 border-black bg-[#fafafa] px-3.5 py-2 sm:px-4">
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
          href={episodeUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 font-mono text-[10px] font-bold tracking-[0.16em] text-neutral-600 transition-colors hover:text-black"
          dir="ltr"
        >
          CASTBOX ↗
        </a>
      </div>

      {/* نمای سبک کلیک‌خور و جایگزینی با پلیر رسمی کست‌باکس پس از کلیک */}
      <div className="w-full overflow-hidden bg-white">
        {loaded ? (
          <div className="w-full bg-white" dir="ltr">
            <iframe
              src={withAutoplay(embedUrl)}
              title={title}
              allow="autoplay"
              className="block h-[188px] w-full border-0 bg-white"
            />
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setLoaded(true)}
            aria-label={`پخش اپیزود: ${title}`}
            className="group flex min-h-[160px] w-full cursor-pointer items-center justify-between gap-4 px-4 py-5 text-right transition-colors hover:bg-[#fafafa] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c8ff00] sm:h-[188px] sm:px-6 sm:py-0"
          >
            <div className="flex min-w-0 flex-1 items-center gap-3.5 sm:gap-5">
              {/* نشان گرافیکی پادکست بدون درخواست تصویر خارجی */}
              <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center border-2 border-black bg-black text-[#c8ff00] shadow-[3px_3px_0px_#000] transition-transform duration-200 group-hover:scale-105 sm:h-20 sm:w-20">
                <Headphones className="h-6 w-6 sm:h-7 sm:w-7" aria-hidden="true" />
                <span className="mt-1 font-mono text-[9px] font-bold tracking-widest text-white">
                  AUDIO
                </span>
              </div>

              <div className="min-w-0 flex-1 space-y-1.5">
                <p
                  className="line-clamp-2 text-sm font-black leading-snug text-black sm:text-base md:text-lg"
                  style={{ fontFamily: "var(--font-doran)" }}
                >
                  {title}
                </p>
                <div className="flex flex-wrap items-center gap-2.5 text-[11px] font-bold text-neutral-600 sm:text-xs">
                  <span style={{ fontFamily: "var(--font-doran)" }}>{durationLabel}</span>
                  <span
                    aria-hidden="true"
                    className="hidden h-4 items-end gap-[2px] sm:inline-flex"
                    dir="ltr"
                  >
                    {WAVE_BARS.map((height, idx) => (
                      <span
                        key={idx}
                        className="w-[3px] bg-black/25 transition-colors group-hover:bg-black"
                        style={{ height: `${Math.round(height * 0.35)}px` }}
                      />
                    ))}
                  </span>
                </div>
              </div>
            </div>

            <span className="inline-flex shrink-0 items-center gap-2 border-2 border-black bg-[#c8ff00] px-3.5 py-2.5 text-xs font-black text-black shadow-[3px_3px_0px_#000] transition-all group-hover:bg-black group-hover:text-[#c8ff00] sm:px-4 sm:text-sm">
              <Play className="h-4 w-4 fill-current" aria-hidden="true" />
              <span style={{ fontFamily: "var(--font-doran)" }}>پخش اپیزود</span>
            </span>
          </button>
        )}
      </div>
    </section>
  );
}
