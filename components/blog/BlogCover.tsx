"use client";

import Image from "next/image";
import useEmblaCarousel from "embla-carousel-react";
import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Slide } from "@/lib/lexical-media";

function Frame({
  slide,
  label,
  priority,
}: {
  slide: Slide;
  label: string;
  priority?: boolean;
}) {
  const canOptimize =
    slide.url.startsWith("/") && !slide.url.toLowerCase().endsWith(".svg");

  return (
    <figure className="relative aspect-[16/9] md:aspect-[21/9] overflow-hidden bg-black border-2 border-black shadow-[8px_8px_0px_#000]">
      {canOptimize ? (
        <Image
          src={slide.url}
          alt={slide.alt}
          fill
          sizes="(min-width: 1024px) 1100px, 100vw"
          priority={Boolean(priority)}
          className="object-cover"
        />
      ) : (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={slide.url}
          srcSet={slide.srcSet}
          sizes="(min-width: 1024px) 1100px, 100vw"
          alt={slide.alt}
          width={slide.width || 1400}
          height={slide.height || 788}
          decoding="async"
          fetchPriority={priority ? "high" : "auto"}
          className="w-full h-full object-cover"
        />
      )}
      <div className="absolute top-3 left-3 bg-black text-white font-mono text-[10px] tracking-widest px-3 py-1 border border-white/20 uppercase">
        {label}
      </div>
      {slide.caption && (
        <figcaption className="absolute inset-x-0 bottom-0 bg-black/80 text-white text-sm px-4 py-3 font-bold">
          {slide.caption}
        </figcaption>
      )}
    </figure>
  );
}

export default function BlogCover({
  slides,
  embedded = false,
}: {
  slides: Slide[];
  embedded?: boolean;
}) {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: slides.length > 1, direction: "rtl" });
  const [index, setIndex] = useState(0);

  const scrollTo = useCallback((next: number) => emblaApi?.scrollTo(next), [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    const onSelect = () => setIndex(emblaApi.selectedScrollSnap());
    onSelect();
    emblaApi.on("select", onSelect);
    return () => {
      emblaApi.off("select", onSelect);
    };
  }, [emblaApi]);

  const shell = embedded ? "" : "max-w-5xl mx-auto mb-16 md:mb-20";

  if (slides.length === 0) return null;
  if (slides.length === 1) {
    return (
      <div className={shell}>
        <Frame slide={slides[0]} label="FIGURE // 01" priority={!embedded} />
      </div>
    );
  }

  return (
    <div className={shell}>
      <div className="overflow-hidden" ref={emblaRef}>
        <div className="flex">
          {slides.map((slide, slideIndex) => (
            <div key={`${slide.url}-${slideIndex}`} className="min-w-0 shrink-0 grow-0 basis-full">
              <Frame
                slide={slide}
                label={`FIGURE // ${String(slideIndex + 1).padStart(2, "0")}`}
                priority={slideIndex === 0}
              />
            </div>
          ))}
        </div>
      </div>
      <div className="mt-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => emblaApi?.scrollPrev()}
            className="w-10 h-10 border-2 border-black bg-white hover:bg-black hover:text-white flex items-center justify-center"
            aria-label="تصویر قبلی"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => emblaApi?.scrollNext()}
            className="w-10 h-10 border-2 border-black bg-white hover:bg-black hover:text-white flex items-center justify-center"
            aria-label="تصویر بعدی"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="font-mono text-[11px] font-bold tracking-widest">
            {String(index + 1).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}
          </span>
        </div>
        <div className="flex gap-1.5">
          {slides.map((slide, slideIndex) => (
            <button
              key={`${slide.url}-dot-${slideIndex}`}
              type="button"
              aria-label={`رفتن به تصویر ${slideIndex + 1}`}
              onClick={() => scrollTo(slideIndex)}
              className={`h-2.5 border border-black ${index === slideIndex ? "w-8 bg-[#c8ff00]" : "w-2.5 bg-white"}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}