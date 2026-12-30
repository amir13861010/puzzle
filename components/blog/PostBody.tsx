"use client";

import { cloneElement, isValidElement, useMemo, type ReactElement, type ReactNode } from "react";
import Link from "next/link";
import { RichText, type JSXConvertersFunction } from "@payloadcms/richtext-lexical/react";
import BlogCover from "./BlogCover";
import { asMedia, mediaUrl } from "@/lib/media";
import { toSlide, type Slide } from "@/lib/lexical-media";
import { planArticleHeadings, type ArticleHeadingPlan } from "@/lib/article-headings";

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

function bannerHrefForMedia(
  url: string,
  alt?: string | null,
  filename?: string | null,
  currentSlug?: string,
): string | null {
  const isApmBanner =
    /(?:^|\/)APM(?:-\d+x\d+)?\.webp$/i.test(url) ||
    /^APM\./i.test(filename || "") ||
    Boolean(alt?.includes("وظایف دستیار مدیر محصول"));
  if (isApmBanner && currentSlug !== "APM") return "/APM";
  return null;
}

function MediaFigureImage({
  url,
  alt,
  width,
  height,
  filename,
  currentSlug,
}: {
  url: string;
  alt: string;
  width?: number;
  height?: number;
  filename?: string | null;
  currentSlug?: string;
}) {
  const targetHref = bannerHrefForMedia(url, alt, filename, currentSlug);
  const imgClass = targetHref
    ? "w-full h-auto border-2 border-black shadow-[6px_6px_0px_#000] transition-all duration-200 group-hover:-translate-x-0.5 group-hover:-translate-y-0.5 group-hover:shadow-[8px_8px_0px_#000]"
    : "w-full h-auto border-2 border-black shadow-[6px_6px_0px_#000]";
  const img = (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img
      src={url}
      alt={alt}
      width={width}
      height={height}
      loading="lazy"
      decoding="async"
      className={imgClass}
    />
  );

  if (!targetHref) return img;
  return (
    <Link href={targetHref} aria-label={alt || "مطالعه مقاله"} className="group block cursor-pointer">
      {img}
    </Link>
  );
}

function InlineUpload({ node, currentSlug }: { node: UploadNode; currentSlug?: string }) {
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
      <MediaFigureImage
        url={url}
        alt={node.fields?.alt || media.alt || ""}
        width={media.width || undefined}
        height={media.height || undefined}
        filename={media.filename}
        currentSlug={currentSlug}
      />
    </figure>
  );
}

const HEADING_TAGS = new Set(["h1", "h2", "h3", "h4", "h5", "h6"]);

function headingConverters(
  plan: ArticleHeadingPlan,
  hideInlineToc: boolean,
  currentSlug?: string,
): JSXConvertersFunction {
  return ({ defaultConverters }) => ({
    ...defaultConverters,
    heading: ({ node, nodesToJSX }) => {
      if (hideInlineToc && plan.hiddenTocNodes.has(node)) return null;
      const children = nodesToJSX({ nodes: node.children });
      const tag = HEADING_TAGS.has(node.tag) ? node.tag : "h1";
      const id = plan.ids.get(node);
      if ((tag === "h2" || tag === "h3") && id) {
        const HeadingTag = tag;
        return (
          <HeadingTag id={id} className="scroll-mt-32 lg:scroll-mt-24">
            {children}
          </HeadingTag>
        );
      }
      const HeadingTag = tag as "h1" | "h2" | "h3" | "h4" | "h5" | "h6";
      return <HeadingTag>{children}</HeadingTag>;
    },
    list: (args) => {
      if (hideInlineToc && plan.hiddenTocNodes.has(args.node)) return null;
      const defaultList = defaultConverters.list;
      if (typeof defaultList === "function") return defaultList(args);
      return defaultList ?? null;
    },
    listitem: (args) => {
      const defaultListItem = defaultConverters.listitem;
      const rendered = typeof defaultListItem === "function" ? defaultListItem(args) : defaultListItem;
      const href = plan.tocHrefs.get(args.node);
      if (!href || !isValidElement(rendered)) return rendered;
      const item = rendered as ReactElement<{ children?: ReactNode }>;
      return cloneElement(item, undefined, <a href={href}>{item.props.children}</a>);
    },
    upload: ({ node }: { node: UploadNode }) => <InlineUpload node={node} currentSlug={currentSlug} />,
    blocks: {
      figure: ({ node }: { node: { fields: BlockFields } }) => {
        const fields = node.fields;
        const media = asMedia(fields.image);
        const url = mediaUrl(media);
        if (!url || !media) return null;
        const narrow = fields.width === "medium";
        return (
          <figure className={`my-8 ${narrow ? "max-w-md mx-auto" : ""}`}>
            <MediaFigureImage
              url={url}
              alt={media.alt || fields.caption || ""}
              width={media.width || 1200}
              height={media.height || 800}
              filename={media.filename}
              currentSlug={currentSlug}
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
}

type RichTextData = Parameters<typeof RichText>[0]["data"];

function splitLexicalAtVisibleH2(
  content: RichTextData,
  plan: ArticleHeadingPlan,
  visibleH2Index?: number,
): [RichTextData, RichTextData] | null {
  const children = content?.root?.children;
  if (!Array.isArray(children) || children.length < 2) return null;

  const visibleH2Indices: number[] = [];
  for (let i = 0; i < children.length; i += 1) {
    const node = children[i] as { type?: string; tag?: string };
    if (node?.type === "heading" && node?.tag === "h2" && !plan.hiddenTocNodes.has(node)) {
      visibleH2Indices.push(i);
    }
  }

  let splitIndex: number;
  if (typeof visibleH2Index === "number" && visibleH2Indices.length > visibleH2Index) {
    splitIndex = visibleH2Indices[visibleH2Index];
  } else {
    splitIndex =
      visibleH2Indices.length >= 2
        ? visibleH2Indices[Math.floor(visibleH2Indices.length / 2)]
        : Math.floor(children.length / 2);
  }

  if (splitIndex <= 0 || splitIndex >= children.length) return null;

  return [
    { ...content, root: { ...content.root, children: children.slice(0, splitIndex) } },
    { ...content, root: { ...content.root, children: children.slice(splitIndex) } },
  ];
}

export default function PostBody({
  content,
  hideInlineToc = false,
  middleSlot,
  slotBeforeH2Index,
  currentSlug,
}: {
  content: RichTextData;
  hideInlineToc?: boolean;
  middleSlot?: ReactNode;
  slotBeforeH2Index?: number;
  currentSlug?: string;
}) {
  const plan = useMemo(() => planArticleHeadings(content), [content]);
  const converters = useMemo(
    () => headingConverters(plan, hideInlineToc, currentSlug),
    [plan, hideInlineToc, currentSlug],
  );
  const split = useMemo(
    () => (middleSlot ? splitLexicalAtVisibleH2(content, plan, slotBeforeH2Index) : null),
    [content, plan, middleSlot, slotBeforeH2Index],
  );

  if (!split) {
    return <RichText converters={converters} data={content} />;
  }

  return (
    <>
      <RichText converters={converters} data={split[0]} />
      {middleSlot}
      <RichText converters={converters} data={split[1]} />
    </>
  );
}
