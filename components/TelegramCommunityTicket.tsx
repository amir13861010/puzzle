"use client";

import { trackEvent } from "@/lib/analytics";

export const TELEGRAM_COMMUNITY_URL = "https://t.me/puzzle_modiarn_mahsol";
export const TELEGRAM_COMMUNITY_HANDLE = "@puzzle_modiarn_mahsol";

const PUZZLE_GRID = [
  true,
  false,
  true,
  false,
  true,
  true,
  true,
  true,
  false,
] as const;

type TelegramCommunityTicketProps = {
  location: string;
  title?: string;
  label?: string;
  className?: string;
};

/**
 * Perforated "Club Pass" CTA linking directly to the Puzzle Telegram community.
 */
export default function TelegramCommunityTicket({
  location,
  title = "کارت ورود به جمع مدیران محصول جوان",
  label = "ورود به تلگرام",
  className = "",
}: TelegramCommunityTicketProps) {
  return (
    <a
      href={TELEGRAM_COMMUNITY_URL}
      target="_blank"
      rel="noopener noreferrer"
      dir="rtl"
      onClick={() =>
        trackEvent("contact_click", {
          method: "telegram_community",
          location,
        })
      }
      className={`group flex items-stretch border-2 border-black bg-white text-black shadow-[4px_4px_0px_#000] transition-all hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[2px_2px_0px_#000] ${className}`}
    >
      {/* ته‌برگ پرفراژدار پازل */}
      <div className="flex w-[72px] shrink-0 flex-col items-center justify-center gap-2 border-l-2 border-dashed border-[#c8ff00] bg-black px-2 py-3 text-white sm:w-24 sm:p-3.5">
        <div className="grid grid-cols-3 gap-[3px]" aria-hidden="true">
          {PUZZLE_GRID.map((active, index) => (
            <span
              key={index}
              className={`h-1.5 w-1.5 sm:h-2 sm:w-2 ${
                active ? "bg-[#c8ff00]" : "bg-white/20"
              }`}
            />
          ))}
        </div>
        <span className="font-mono text-[8px] tracking-[0.16em] text-white/75" dir="ltr">
          PASS // 01
        </span>
      </div>

      {/* بدنه بلیت */}
      <div className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-2.5 px-3.5 py-3 sm:gap-4 sm:px-5 sm:py-4">
        <div className="min-w-0">
          <p
            className="text-sm font-black leading-snug text-black sm:text-base"
            style={{ fontFamily: "var(--font-doran)" }}
          >
            {title}
          </p>
          <p
            className="mt-0.5 font-mono text-[10px] text-neutral-500 sm:text-xs"
            dir="ltr"
          >
            {TELEGRAM_COMMUNITY_HANDLE}
          </p>
        </div>

        <span className="inline-flex shrink-0 items-center gap-1.5 border-2 border-black bg-[#c8ff00] px-3 py-1.5 text-xs font-black text-black transition-colors group-hover:bg-black group-hover:text-[#c8ff00]">
          <span style={{ fontFamily: "var(--font-doran)" }}>{label}</span>
          <span aria-hidden="true" className="font-mono">
            ←
          </span>
        </span>
      </div>
    </a>
  );
}
