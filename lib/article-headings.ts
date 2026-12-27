type LexicalNode = {
  type?: string;
  tag?: string;
  text?: string;
  fields?: { text?: string };
  children?: LexicalNode[];
};

export type ArticleFaqItem = {
  question: string;
  answer: string;
};

export type ArticleTocItem = {
  id: string;
  title: string;
};

type HeadingTarget = {
  id: string;
  slug: string;
  title: string;
};

export type ArticleHeadingPlan = {
  ids: WeakMap<object, string>;
  tocHrefs: WeakMap<object, string>;
  tocItems: ArticleTocItem[];
  hiddenTocNodes: WeakSet<object>;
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
  const stem = base || `${fallbackIndex}`;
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

export function isArticleFaqHeading(text: string): boolean {
  const label = normalizeHeadingLabel(text);
  return (
    label.includes("سوالات متداول") ||
    label.includes("سوالهای متداول") ||
    label.includes("پرسشهای متداول") ||
    /\bfaq\b/i.test(label)
  );
}

function faqNodeText(node: unknown): string {
  if (!node || typeof node !== "object") return "";
  const record = node as LexicalNode;
  if (record.type === "linebreak") return "\n";
  if (typeof record.text === "string") return record.text;
  if (record.type === "block" && typeof record.fields?.text === "string") {
    return record.fields.text;
  }
  if (!Array.isArray(record.children)) return "";
  if (record.type === "list") {
    return record.children
      .map((child) => faqNodeText(child).trim())
      .filter(Boolean)
      .join("\n");
  }
  if (record.type === "table") {
    return record.children
      .map((row) =>
        Array.isArray(row.children)
          ? row.children
              .map((cell) => faqNodeText(cell).trim())
              .filter(Boolean)
              .join(" | ")
          : faqNodeText(row).trim(),
      )
      .filter(Boolean)
      .join("\n");
  }
  return record.children.map(faqNodeText).join("");
}

function cleanFaqBlockText(value: string): string {
  return value
    .split("\n")
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .join("\n");
}

/** Extracts FAQ Q&A pairs from an article's FAQ H2 section (H3 questions + body answers). */
export function extractArticleFaq(content: unknown): ArticleFaqItem[] {
  const children = rootChildren(content);
  const items: ArticleFaqItem[] = [];
  let inFaq = false;
  let currentQuestion = "";
  let answerParts: string[] = [];

  const flush = () => {
    const question = currentQuestion.trim();
    const answer = answerParts.join("\n").trim();
    if (question && answer) {
      items.push({ question, answer });
    }
    currentQuestion = "";
    answerParts = [];
  };

  for (const node of children) {
    if (node.type === "heading") {
      const tag = HEADING_TAGS.has(node.tag || "") ? node.tag : "h1";
      const text = cleanFaqBlockText(lexicalPlainText(node));
      if (tag === "h2") {
        if (inFaq) {
          flush();
          inFaq = false;
        }
        if (isArticleFaqHeading(text)) {
          inFaq = true;
        }
        continue;
      }
      if (inFaq && tag === "h3") {
        flush();
        currentQuestion = text;
        continue;
      }
    }

    if (!inFaq || !currentQuestion) continue;
    const text = cleanFaqBlockText(faqNodeText(node));
    if (text) answerParts.push(text);
  }

  if (inFaq) flush();
  return items;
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
  counters: { h2: number; h3: number },
) {
  for (const node of nodes) {
    if (node.type === "heading") {
      const tag = HEADING_TAGS.has(node.tag || "") ? node.tag : "h1";
      if (tag === "h2") {
        const text = lexicalPlainText(node);
        if (isArticleTocHeading(text)) {
          ids.set(node, uniqueHeadingId("toc", used, 0));
        } else {
          counters.h2 += 1;
          counters.h3 = 0;
          const id = uniqueHeadingId(String(counters.h2), used, counters.h2);
          ids.set(node, id);
          const title = text.replace(/\s+/g, " ").trim();
          if (title) {
            h2Targets.push({ id, slug: slugifyHeading(text) || id, title });
          }
        }
      } else if (tag === "h3") {
        counters.h3 += 1;
        const id = uniqueHeadingId(`${counters.h2}-${counters.h3}`, used, counters.h3);
        ids.set(node, id);
      }
    }
    if (Array.isArray(node.children)) {
      assignHeadingIds(node.children, ids, used, h2Targets, counters);
    }
  }
}

function linkTocLists(
  nodes: LexicalNode[],
  tocHrefs: WeakMap<object, string>,
  hiddenTocNodes: WeakSet<object>,
  headings: HeadingTarget[],
) {
  for (let i = 0; i < nodes.length; i += 1) {
    const node = nodes[i];
    if (node.type !== "heading" || node.tag !== "h2" || !isArticleTocHeading(lexicalPlainText(node))) {
      continue;
    }

    for (let j = i + 1; j < nodes.length; j += 1) {
      const sibling = nodes[j];
      if (sibling.type === "heading") break;
      if (sibling.type !== "list" || !Array.isArray(sibling.children)) continue;

      hiddenTocNodes.add(node);
      hiddenTocNodes.add(sibling);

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
  const hiddenTocNodes = new WeakSet<object>();
  const used = new Set<string>();
  const h2Targets: HeadingTarget[] = [];
  const children = rootChildren(content);

  assignHeadingIds(children, ids, used, h2Targets, { h2: 0, h3: 0 });
  linkTocLists(children, tocHrefs, hiddenTocNodes, h2Targets);

  return {
    ids,
    tocHrefs,
    tocItems: h2Targets.map(({ id, title }) => ({ id, title })),
    hiddenTocNodes,
  };
}
