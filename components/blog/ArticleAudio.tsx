type ArticleAudioProps = {
  src: string;
  title?: string | null;
};

export default function ArticleAudio({ src, title }: ArticleAudioProps) {
  const label = title?.trim() || "نسخه صوتی";

  return (
    <section className="mt-14 border-2 border-black bg-white p-5 md:p-6 shadow-[6px_6px_0px_#000]">
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <span className="border-2 border-black bg-[#c8ff00] px-2 py-1 font-mono text-[10px] font-bold tracking-widest">
          AUDIO
        </span>
        <h2 className="text-xl font-black" style={{ fontFamily: "var(--font-doran)" }}>
          {label}
        </h2>
      </div>
      <audio controls preload="none" src={src} className="w-full">
        مرورگر شما پخش صدا را پشتیبانی نمی‌کند.
      </audio>
    </section>
  );
}
