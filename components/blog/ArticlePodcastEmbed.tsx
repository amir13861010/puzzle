type ArticlePodcastEmbedProps = {
  embedUrl: string;
  episodeUrl: string;
  title: string;
  kicker?: string;
};

/**
 * Minimal Neo-Brutalist Castbox official iframe wrapper matching ArticleAudio/ArticleVideoEmbed.
 * Uses Castbox's official embed player so plays register in Castbox Creator Studio without login.
 */
export default function ArticlePodcastEmbed({
  embedUrl,
  episodeUrl,
  title,
  kicker = "اپیزود صوتی مقاله · کست‌باکس",
}: ArticlePodcastEmbedProps) {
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

      {/* پلیر رسمی کست‌باکس */}
      <div className="w-full overflow-hidden bg-white" dir="ltr">
        <iframe
          src={embedUrl}
          title={title}
          allow="autoplay"
          className="block h-[188px] w-full border-0 bg-white"
        />
      </div>
    </section>
  );
}
