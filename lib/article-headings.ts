type LexicalNode = {
  type?: string;
  tag?: string;
  text?: string;
  children?: LexicalNode[];
};

type HeadingTarget = {
  id: string;
  slug: string;
};

export type ArticleHeadingPlan = {
  ids: WeakMap<object, string>;
  tocHrefs: WeakMap<object, string>;
};

const HEADING_TAGS = new Set(["h1", "h2", "h3", "h4", "h5", "h6"]);

export function slugifyHeading(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80)
    .replace(/-$/g, "");
}

export function lexicalPlainText(node: unknown): string {
  if (!node || typeof node !== "object") return "";
  const record = node as LexicalNode;
  if (typeof record.text === "string") return record.text;
  if (!Array.isArray(record.children)) return "";
  return record.children.map(lexicalPlainText).join("");
}

function uniqueHeadingId(base: string, used: Set<string>, fallbackIndex: number): string {
  const stem = base || `sec-${fallbackIndex}`;
  if (!used.has(stem)) {
    used.add(stem);
    return stem;
  }
  let n = 2;
  while (used.has(`${stem}-${n}`)) n += 1;
  const id = `${stem}-${n}`;
  used.add(id);
  return id;
}

function normalizeHeadingLabel(value: string): string {
  return value
    .replace(/\u200c/g, "")
    .replace(/[يى]/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/\s+/g, " ")
    .trim();
}

export function isArticleTocHeading(text: string): boolean {
  const label = normalizeHeadingLabel(text);
  return label.includes("در این راهنما") && /چه می.?خوانید/.test(label);
}

function containsLink(node: LexicalNode): boolean {
  if (node.type === "link" || node.type === "autolink") return true;
  return (node.children || []).some(containsLink);
}

function resolveTocTarget(itemText: string, headings: HeadingTarget[]): string | null {
  const slug = slugifyHeading(itemText);
  if (!slug) return null;

  const exact = headings.find((heading) => heading.slug === slug);
  if (exact) return exact.id;

  if (slug.length < 12) return null;
  const prefixMatches = headings.filter(
    (heading) => heading.slug.startsWith(slug) || slug.startsWith(heading.slug),
  );
  return prefixMatches.length === 1 ? prefixMatches[0].id : null;
}

function rootChildren(content: unknown): LexicalNode[] {
  if (!content || typeof content !== "object") return [];
  const root = (content as { root?: { children?: LexicalNode[] } }).root;
  return Array.isArray(root?.children) ? root.children : [];
}

function assignHeadingIds(
  nodes: LexicalNode[],
  ids: WeakMap<object, string>,
  used: Set<string>,
  h2Targets: HeadingTarget[],
  counter: { n: number },
) {
  for (const node of nodes) {
    if (node.type === "heading") {
      const tag = HEADING_TAGS.has(node.tag || "") ? node.tag : "h1";
      if (tag === "h2" || tag === "h3") {
        counter.n += 1;
        const text = lexicalPlainText(node);
        const slug = slugifyHeading(text);
        const id = uniqueHeadingId(slug, used, counter.n);
        ids.set(node, id);
        if (tag === "h2" && !isArticleTocHeading(text)) {
          h2Targets.push({ id, slug: slug || id });
        }
      }
    }
    if (Array.isArray(node.children)) {
      assignHeadingIds(node.children, ids, used, h2Targets, counter);
    }
  }
}

function linkTocLists(nodes: LexicalNode[], tocHrefs: WeakMap<object, string>, headings: HeadingTarget[]) {
  for (let i = 0; i < nodes.length; i += 1) {
    const node = nodes[i];
    if (node.type !== "heading" || node.tag !== "h2" || !isArticleTocHeading(lexicalPlainText(node))) {
      continue;
    }

    for (let j = i + 1; j < nodes.length; j += 1) {
      const sibling = nodes[j];
      if (sibling.type === "heading") break;
      if (sibling.type !== "list" || !Array.isArray(sibling.children)) continue;

      for (const item of sibling.children) {
        if (item.type !== "listitem" || containsLink(item)) continue;
        const hrefId = resolveTocTarget(lexicalPlainText(item), headings);
        if (hrefId) tocHrefs.set(item, `#${hrefId}`);
      }
      break;
    }
  }
}

export function planArticleHeadings(content: unknown): ArticleHeadingPlan {
  const ids = new WeakMap<object, string>();
  const tocHrefs = new WeakMap<object, string>();
  const used = new Set<string>();
  const h2Targets: HeadingTarget[] = [];
  const children = rootChildren(content);

  assignHeadingIds(children, ids, used, h2Targets, { n: 0 });
  linkTocLists(children, tocHrefs, h2Targets);

  return { ids, tocHrefs };
}
