"use client";

import { useRef, useState } from "react";

type ArticleAudioProps = {
  src: string;
  title?: string | null;
};

const BARS = [18, 34, 22, 44, 28, 38, 16, 48, 30, 40, 24, 42, 20, 36, 46, 26, 32, 18, 40, 28, 44, 22, 36, 30];

function clock(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) return "۰:۰۰";
  const whole = Math.floor(seconds);
  const minutes = Math.floor(whole / 60).toLocaleString("fa-IR");
  const rest = (whole % 60).toLocaleString("fa-IR").padStart(2, "۰");
  return `${minutes}:${rest}`;
}

export default function ArticleAudio({ src, title }: ArticleAudioProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [current, setCurrent] = useState(0);
  const [failed, setFailed] = useState(false);
  const label = title?.trim() || "نسخه صوتی";
  const progress = duration > 0 ? Math.min(1, current / duration) : 0;

  function toggle() {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      void audio.play().catch(() => setFailed(true));
    } else {
      audio.pause();
    }
  }

  function seek(ratio: number) {
    const audio = audioRef.current;
    if (!audio || !Number.isFinite(audio.duration)) return;
    audio.currentTime = Math.min(1, Math.max(0, ratio)) * audio.duration;
  }

  function seekFromPointer(clientX: number) {
    const track = trackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    if (rect.width <= 0) return;
    seek((clientX - rect.left) / rect.width);
  }

  return (
    <section className="relative mb-10 md:mb-12 border-2 border-black bg-white shadow-[6px_6px_0px_#000]" dir="rtl">
      <div className="flex items-stretch">
        <button
          type="button"
          onClick={toggle}
          aria-label={playing ? "توقف پخش" : "پخش نسخه صوتی"}
          className="grid w-[4.5rem] shrink-0 place-items-center border-l-2 border-black bg-black text-[#c8ff00] transition-colors hover:bg-[#c8ff00] hover:text-black focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
        >
          {playing ? (
            <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
              <rect x="3" y="2" width="4" height="14" fill="currentColor" />
              <rect x="11" y="2" width="4" height="14" fill="currentColor" />
            </svg>
          ) : (
            <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
              <path d="M4 2.5v13l11-6.5L4 2.5z" fill="currentColor" />
            </svg>
          )}
        </button>

        <div className="min-w-0 flex-1 px-4 py-4 md:px-5">
          <div className="mb-3 flex items-baseline justify-between gap-4">
            <h2 className="truncate text-lg font-black md:text-xl" style={{ fontFamily: "var(--font-doran)" }}>
              {label}
            </h2>
            <p className="shrink-0 font-mono text-[11px] font-bold text-neutral-600" dir="ltr">
              {clock(current)} / {clock(duration)}
            </p>
          </div>

          <div
            ref={trackRef}
            dir="ltr"
            role="slider"
            tabIndex={0}
            aria-label="جای پخش"
            aria-valuemin={0}
            aria-valuemax={Math.round(duration) || 0}
            aria-valuenow={Math.round(current)}
            aria-valuetext={`${clock(current)} از ${clock(duration)}`}
            className="flex h-12 cursor-pointer items-end gap-[3px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-black"
            onPointerDown={(event) => {
              event.currentTarget.setPointerCapture(event.pointerId);
              seekFromPointer(event.clientX);
            }}
            onPointerMove={(event) => {
              if (event.currentTarget.hasPointerCapture(event.pointerId)) seekFromPointer(event.clientX);
            }}
            onKeyDown={(event) => {
              if (event.key === "ArrowRight" || event.key === "ArrowUp") {
                event.preventDefault();
                seek(progress + 0.05);
              }
              if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
                event.preventDefault();
                seek(progress - 0.05);
              }
              if (event.key === "Home") {
                event.preventDefault();
                seek(0);
              }
              if (event.key === "End") {
                event.preventDefault();
                seek(1);
              }
            }}
          >
            {BARS.map((height, index) => {
              const played = (index + 1) / BARS.length <= progress + 0.001;
              return (
                <span
                  key={index}
                  className={`min-w-0 flex-1 ${played ? "bg-[#c8ff00]" : "bg-black"}`}
                  style={{ height: `${height}px`, border: "1.5px solid #000" }}
                />
              );
            })}
          </div>

          {failed && (
            <p className="mt-3 text-sm text-neutral-700" style={{ fontFamily: "var(--font-doran)" }}>
              پخش صدا شروع نشد. اتصال را چک کن و دوباره بزن.
            </p>
          )}
        </div>
      </div>

      <audio
        ref={audioRef}
        src={src}
        preload="metadata"
        className="pointer-events-none absolute h-px w-px overflow-hidden"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        onLoadedMetadata={(event) => setDuration(event.currentTarget.duration)}
        onTimeUpdate={(event) => setCurrent(event.currentTarget.currentTime)}
        onError={() => setFailed(true)}
      />
    </section>
  );
}
