"use client";

import { useRef, useState } from "react";
import { Pause, Play, RotateCcw, RotateCw } from "lucide-react";

type ArticlePodcastEmbedProps = {
  audioUrl: string;
  episodeUrl: string;
  title: string;
  coverUrl?: string;
  kicker?: string;
  defaultDurationSeconds?: number;
};

const SPEEDS = [1, 1.25, 1.5, 2] as const;

function formatClock(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "۰:۰۰";
  const whole = Math.floor(seconds);
  const mins = Math.floor(whole / 60).toLocaleString("fa-IR");
  const secs = (whole % 60).toLocaleString("fa-IR").padStart(2, "۰");
  return `${mins}:${secs}`;
}

/**
 * Minimal Neo-Brutalist inline podcast player for Castbox episodes matching ArticleVideoEmbed.
 */
export default function ArticlePodcastEmbed({
  audioUrl,
  episodeUrl,
  title,
  coverUrl,
  kicker = "اپیزود صوتی مرتبط · کست‌باکس",
  defaultDurationSeconds = 0,
}: ArticlePodcastEmbedProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false);
  const [duration, setDuration] = useState(defaultDurationSeconds);
  const [current, setCurrent] = useState(0);
  const [speedIndex, setSpeedIndex] = useState(0);
  const [failed, setFailed] = useState(false);

  const effectiveDuration = duration > 0 ? duration : defaultDurationSeconds;
  const progress = effectiveDuration > 0 ? Math.min(1, current / effectiveDuration) : 0;

  function togglePlay() {
    const audio = audioRef.current;
    if (!audio) return;
    setFailed(false);
    if (audio.paused) {
      void audio.play().catch(() => setFailed(true));
    } else {
      audio.pause();
    }
  }

  function seekRatio(ratio: number) {
    const audio = audioRef.current;
    if (!audio || !Number.isFinite(audio.duration) || audio.duration <= 0) return;
    audio.currentTime = Math.min(1, Math.max(0, ratio)) * audio.duration;
  }

  function skipSeconds(delta: number) {
    const audio = audioRef.current;
    if (!audio) return;
    const cap = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : effectiveDuration;
    const next = Math.max(0, audio.currentTime + delta);
    audio.currentTime = cap > 0 ? Math.min(cap, next) : next;
  }

  function cycleSpeed() {
    const nextIdx = (speedIndex + 1) % SPEEDS.length;
    setSpeedIndex(nextIdx);
    if (audioRef.current) {
      audioRef.current.playbackRate = SPEEDS[nextIdx];
    }
  }

  function seekFromPointer(clientX: number) {
    const track = trackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    if (rect.width <= 0) return;
    seekRatio((clientX - rect.left) / rect.width);
  }

  return (
    <figure className="my-8 md:my-10 not-prose" dir="rtl">
      <div className="border-2 border-black bg-white text-black shadow-[4px_4px_0px_#000] md:shadow-[6px_6px_0px_#000]">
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

        {/* بدنه پلیر */}
        <div className="p-4 sm:p-5">
          <div className="flex items-start gap-3.5 sm:gap-5">
            {coverUrl && (
              <div className="relative h-20 w-20 shrink-0 overflow-hidden border-2 border-black bg-neutral-100 shadow-[3px_3px_0px_#000] sm:h-24 sm:w-24">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={coverUrl}
                  alt={title}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              </div>
            )}

            <div className="min-w-0 flex-1">
              <p
                className="line-clamp-2 text-sm font-black leading-snug text-black sm:text-base md:text-lg"
                style={{ fontFamily: "var(--font-doran)" }}
              >
                {title}
              </p>

              {/* کنترل‌های پخش و زمان */}
              <div className="mt-3 flex flex-wrap items-center gap-2 sm:gap-2.5">
                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label={playing ? `توقف پخش: ${title}` : `پخش اپیزود: ${title}`}
                  className="inline-flex h-10 items-center gap-2 border-2 border-black bg-[#c8ff00] px-3.5 text-xs font-black text-black shadow-[3px_3px_0px_#000] transition-all hover:bg-black hover:text-[#c8ff00] active:translate-x-0.5 active:translate-y-0.5 sm:px-4"
                  style={{ fontFamily: "var(--font-doran)" }}
                >
                  {playing ? (
                    <>
                      <Pause className="h-4 w-4 fill-current" aria-hidden="true" />
                      <span>توقف</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                      <span>پخش اپیزود</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => skipSeconds(-15)}
                  aria-label="۱۵ ثانیه عقب"
                  className="inline-flex h-10 items-center gap-1 border-2 border-black bg-white px-2.5 font-mono text-[11px] font-bold text-black transition-colors hover:bg-neutral-100"
                  dir="ltr"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>15s</span>
                </button>

                <button
                  type="button"
                  onClick={() => skipSeconds(15)}
                  aria-label="۱۵ ثانیه جلو"
                  className="inline-flex h-10 items-center gap-1 border-2 border-black bg-white px-2.5 font-mono text-[11px] font-bold text-black transition-colors hover:bg-neutral-100"
                  dir="ltr"
                >
                  <span>15s</span>
                  <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={cycleSpeed}
                  aria-label="تغییر سرعت پخش"
                  className="inline-flex h-10 items-center border-2 border-black bg-[#fafafa] px-2.5 font-mono text-[11px] font-bold text-black transition-colors hover:bg-[#c8ff00]"
                  dir="ltr"
                >
                  {SPEEDS[speedIndex]}x
                </button>

                <span
                  className="mr-auto font-mono text-[11px] font-bold text-neutral-600"
                  dir="ltr"
                >
                  {formatClock(current)} / {formatClock(effectiveDuration)}
                </span>
              </div>
            </div>
          </div>

          {/* نوار پیشرفت کلیک‌پذیر */}
          <div
            ref={trackRef}
            dir="ltr"
            role="slider"
            tabIndex={0}
            aria-label="پیشرفت پخش اپیزود"
            aria-valuemin={0}
            aria-valuemax={Math.round(effectiveDuration) || 0}
            aria-valuenow={Math.round(current)}
            aria-valuetext={`${formatClock(current)} از ${formatClock(effectiveDuration)}`}
            className="mt-4 h-3 w-full cursor-pointer border-2 border-black bg-[#f2f2f2] p-[1px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
            onPointerDown={(event) => {
              event.currentTarget.setPointerCapture(event.pointerId);
              seekFromPointer(event.clientX);
            }}
            onPointerMove={(event) => {
              if (event.currentTarget.hasPointerCapture(event.pointerId)) {
                seekFromPointer(event.clientX);
              }
            }}
            onKeyDown={(event) => {
              if (event.key === "ArrowRight" || event.key === "ArrowUp") {
                event.preventDefault();
                seekRatio(progress + 0.05);
              }
              if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
                event.preventDefault();
                seekRatio(progress - 0.05);
              }
            }}
          >
            <div
              className="h-full bg-[#c8ff00] transition-[width] duration-100"
              style={{ width: `${Math.round(progress * 1000) / 10}%` }}
            />
          </div>

          {failed && (
            <p
              className="mt-3 text-xs font-bold text-neutral-700"
              style={{ fontFamily: "var(--font-doran)" }}
            >
              پخش مستقیم فایل صوتی برقرار نشد؛ می‌توانید از دکمه{" "}
              <a
                href={episodeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-4"
              >
                مشاهده در کست‌باکس
              </a>{" "}
              گوش دهید.
            </p>
          )}
        </div>
      </div>

      <audio
        ref={audioRef}
        src={audioUrl}
        preload="metadata"
        className="pointer-events-none absolute h-px w-px overflow-hidden"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        onLoadedMetadata={(event) => {
          const d = event.currentTarget.duration;
          if (Number.isFinite(d) && d > 0) setDuration(d);
        }}
        onTimeUpdate={(event) => setCurrent(event.currentTarget.currentTime)}
        onError={() => setFailed(true)}
      />
    </figure>
  );
}
