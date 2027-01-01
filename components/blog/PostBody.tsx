import { cloneElement, isValidElement, type ReactElement, type ReactNode } from "react";
import Link from "next/link";
import { RichText, type JSXConvertersFunction } from "@payloadcms/richtext-lexical/react";
import BlogCover from "./BlogCover";
import { asMedia, mediaUrl } from "@/lib/media";
import { toSlide, type Slide } from "@/lib/lexical-media";
import {
  isArticleFaqHeading,
  lexicalPlainText,
  planArticleHeadings,
  type ArticleHeadingPlan,
} from "@/lib/article-headings";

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

function collectLinkedUploadNodes(content: unknown): WeakSet<object> {
  const linked = new WeakSet<object>();
  const walk = (node: unknown, insideLink: boolean) => {
    if (!node || typeof node !== "object") return;
    const rec = node as { type?: string; children?: unknown[] };
    const nextInsideLink = insideLink || rec.type === "link" || rec.type === "autolink";
    if (rec.type === "upload" && insideLink) {
      linked.add(rec);
    }
    if (Array.isArray(rec.children)) {
      for (const child of rec.children) walk(child, nextInsideLink);
    }
  };
  walk((content as { root?: unknown } | null)?.root, false);
  return linked;
}

function isBlankTextNode(node: unknown): boolean {
  if (!node || typeof node !== "object") return false;
  const rec = node as { type?: string; text?: string };
  return rec.type === "text" && !(rec.text ?? "").trim();
}

function isSingleLinkedImageUploadLink(node: unknown): boolean {
  if (!node || typeof node !== "object") return false;
  const rec = node as { type?: string; children?: unknown[] };
  if ((rec.type !== "link" && rec.type !== "autolink") || !Array.isArray(rec.children)) {
    return false;
  }
  const meaningful = rec.children.filter((child) => !isBlankTextNode(child));
  if (meaningful.length !== 1) return false;
  const only = meaningful[0] as UploadNode & { type?: string };
  if (only?.type !== "upload") return false;
  const media = asMedia(only.value);
  return Boolean(media && mediaUrl(media) && (!media.mimeType || media.mimeType.startsWith("image/")));
}

function isSingleLinkedUploadParagraph(node: unknown): boolean {
  if (!node || typeof node !== "object") return false;
  const rec = node as { type?: string; children?: unknown[] };
  if (rec.type !== "paragraph" || !Array.isArray(rec.children)) return false;
  const meaningful = rec.children.filter((child) => !isBlankTextNode(child));
  return meaningful.length === 1 && isSingleLinkedImageUploadLink(meaningful[0]);
}

function MediaFigureImage({
  url,
  alt,
  width,
  height,
  filename,
  currentSlug,
  wrappedInLink = false,
}: {
  url: string;
  alt: string;
  width?: number;
  height?: number;
  filename?: string | null;
  currentSlug?: string;
  wrappedInLink?: boolean;
}) {
  const targetHref = wrappedInLink ? null : bannerHrefForMedia(url, alt, filename, currentSlug);
  const imgClass =
    targetHref || wrappedInLink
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

function InlineUpload({
  node,
  currentSlug,
  wrappedInLink = false,
}: {
  node: UploadNode;
  currentSlug?: string;
  wrappedInLink?: boolean;
}) {
  const media = asMedia(node.value);
  const url = mediaUrl(media);
  if (!url || !media) return null;
  if (media.mimeType && !media.mimeType.startsWith("image/")) {
    if (wrappedInLink) return <span>{media.filename || media.alt || "فایل"}</span>;
    return (
      <a href={url} rel="noopener noreferrer">
        {media.filename || media.alt || "فایل"}
      </a>
    );
  }
  const img = (
    <MediaFigureImage
      url={url}
      alt={node.fields?.alt || media.alt || ""}
      width={media.width || undefined}
      height={media.height || undefined}
      filename={media.filename}
      currentSlug={currentSlug}
      wrappedInLink={wrappedInLink}
    />
  );
  if (wrappedInLink) return img;
  return <figure className="my-8">{img}</figure>;
}

const HEADING_TAGS = new Set(["h1", "h2", "h3", "h4", "h5", "h6"]);

function headingConverters(
  plan: ArticleHeadingPlan,
  hideInlineToc: boolean,
  linkedUploads: WeakSet<object>,
  currentSlug?: string,
): JSXConvertersFunction {
  return ({ defaultConverters }) => {
    const enhanceLink = (
      defaultLink: typeof defaultConverters.link,
    ): typeof defaultConverters.link => (args) => {
      const rendered = typeof defaultLink === "function" ? defaultLink(args) : defaultLink;
      if (!isValidElement(rendered) || !isSingleLinkedImageUploadLink(args.node)) {
        return rendered ?? null;
      }
      const linkEl = rendered as ReactElement<{ className?: string }>;
      return cloneElement(linkEl, {
        className: linkEl.props.className
          ? `${linkEl.props.className} group block cursor-pointer`
          : "group block cursor-pointer",
      });
    };

    return {
    ...defaultConverters,
    paragraph: (args) => {
      if (isSingleLinkedUploadParagraph(args.node)) {
        return (
          <figure className="my-8">
            {args.nodesToJSX({ nodes: args.node.children })}
          </figure>
        );
      }
      const defaultParagraph = defaultConverters.paragraph;
      if (typeof defaultParagraph === "function") return defaultParagraph(args);
      return defaultParagraph ?? null;
    },
    link: enhanceLink(defaultConverters.link),
    autolink: enhanceLink(defaultConverters.autolink as typeof defaultConverters.link) as typeof defaultConverters.autolink,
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
    upload: ({ node }: { node: UploadNode }) => (
      <InlineUpload
        node={node}
        currentSlug={currentSlug}
        wrappedInLink={linkedUploads.has(node)}
      />
    ),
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
  };
  };
}

type RichTextData = Parameters<typeof RichText>[0]["data"];

function splitLexicalAtVisibleH2(
  content: RichTextData,
  plan: ArticleHeadingPlan,
  visibleH2Index?: number,
  beforeFaq?: boolean,
): [RichTextData, RichTextData] | null {
  const children = content?.root?.children;
  if (!Array.isArray(children) || children.length < 2) return null;

  const visibleH2Indices: number[] = [];
  let faqH2Index: number | undefined;
  for (let i = 0; i < children.length; i += 1) {
    const node = children[i] as { type?: string; tag?: string };
    if (node?.type === "heading" && node?.tag === "h2" && !plan.hiddenTocNodes.has(node)) {
      visibleH2Indices.push(i);
      if (faqH2Index === undefined && isArticleFaqHeading(lexicalPlainText(node))) {
        faqH2Index = i;
      }
    }
  }

  let splitIndex: number;
  if (beforeFaq) {
    if (faqH2Index === undefined) return null;
    splitIndex = faqH2Index;
  } else if (typeof visibleH2Index === "number" && visibleH2Indices.length > visibleH2Index) {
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
  slotBeforeFaq = false,
  currentSlug,
}: {
  content: RichTextData;
  hideInlineToc?: boolean;
  middleSlot?: ReactNode;
  slotBeforeH2Index?: number;
  slotBeforeFaq?: boolean;
  currentSlug?: string;
}) {
  const plan = planArticleHeadings(content);
  const linkedUploads = collectLinkedUploadNodes(content);
  const converters = headingConverters(plan, hideInlineToc, linkedUploads, currentSlug);
  const split = middleSlot
    ? splitLexicalAtVisibleH2(content, plan, slotBeforeH2Index, slotBeforeFaq)
    : null;

  if (!split) {
    return (
      <>
        <RichText converters={converters} data={content} />
        {slotBeforeFaq && middleSlot}
      </>
    );
  }

  return (
    <>
      <RichText converters={converters} data={split[0]} />
      {middleSlot}
      <RichText converters={converters} data={split[1]} />
    </>
  );
}
