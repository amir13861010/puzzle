"use client";

import { RichText, type JSXConvertersFunction } from "@payloadcms/richtext-lexical/react";
import BlogCover from "./BlogCover";
import { asMedia, mediaUrl } from "@/lib/media";
import { toSlide, type Slide } from "@/lib/lexical-media";

type BlockFields = {
  blockType?: string;
  text?: string;
  tone?: string;
  caption?: string;
  width?: string;
  image?: unknown;
  images?: Array<{ image?: unknown; caption?: string | null }>;
};

function slidesFrom(images: BlockFields["images"]): Slide[] {
  return (images || [])
    .map((item) => toSlide(asMedia(item.image), item.caption))
    .filter((slide): slide is Slide => Boolean(slide));
}

type UploadNode = {
  fields?: { alt?: string | null };
  value?: unknown;
};

function InlineUpload({ node }: { node: UploadNode }) {
  const media = asMedia(node.value);
  const url = mediaUrl(media);
  if (!url || !media) return null;
  if (media.mimeType && !media.mimeType.startsWith("image/")) {
    return (
      <a href={url} rel="noopener noreferrer">
        {media.filename || media.alt || "فایل"}
      </a>
    );
  }
  return (
    <figure className="my-8">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={url}
        alt={node.fields?.alt || media.alt || ""}
        width={media.width || undefined}
        height={media.height || undefined}
        loading="lazy"
        decoding="async"
        className="w-full h-auto border-2 border-black shadow-[6px_6px_0px_#000]"
      />
    </figure>
  );
}

const converters: JSXConvertersFunction = ({ defaultConverters }) => ({
  ...defaultConverters,
  upload: ({ node }: { node: UploadNode }) => <InlineUpload node={node} />,
  blocks: {
    figure: ({ node }: { node: { fields: BlockFields } }) => {
      const fields = node.fields;
      const media = asMedia(fields.image);
      const url = mediaUrl(media);
      if (!url || !media) return null;
      const narrow = fields.width === "medium";
      return (
        <figure className={`my-8 ${narrow ? "max-w-md mx-auto" : ""}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={url}
            alt={media.alt || fields.caption || ""}
            width={media.width || 1200}
            height={media.height || 800}
            loading="lazy"
            decoding="async"
            className="w-full h-auto border-2 border-black shadow-[6px_6px_0px_#000]"
          />
          {fields.caption && (
            <figcaption className="mt-3 font-mono text-xs font-bold text-neutral-600">
              {fields.caption}
            </figcaption>
          )}
        </figure>
      );
    },
    imageSlider: ({ node }: { node: { fields: BlockFields } }) => {
      const fields = node.fields;
      const slides = slidesFrom(fields.images);
      if (slides.length === 0) return null;
      return (
        <div className="my-10">
          <BlogCover slides={slides} embedded />
        </div>
      );
    },
    callout: ({ node }: { node: { fields: BlockFields } }) => {
      const fields = node.fields;
      const tone = fields.tone || "note";
      const toneClass =
        tone === "highlight"
          ? "bg-[#c8ff00]"
          : tone === "warning"
            ? "bg-orange-100"
            : "bg-white";
      return (
        <aside className={`my-8 border-2 border-black border-r-8 p-5 shadow-[4px_4px_0px_#000] ${toneClass}`}>
          <p className="font-bold leading-relaxed whitespace-pre-wrap">{fields.text}</p>
        </aside>
      );
    },
  },
});

export default function PostBody({ content }: { content: Parameters<typeof RichText>[0]["data"] }) {
  return <RichText converters={converters} data={content} />;
}
