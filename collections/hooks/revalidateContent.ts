import { revalidatePath, revalidateTag } from "next/cache";
import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  GlobalAfterChangeHook,
} from "payload";
import { canonicalCourseSlug } from "@/lib/courses";

const PUBLIC_LISTING_PATHS = [
  "/",
  "/blog",
  "/courses",
  "/club",
  "/puzzle",
  "/store",
  "/coaching",
  "/llms.txt",
  "/sitemap.xml",
] as const;

function revalidateRoutePath(path: string) {
  revalidatePath(path);
  const encoded = path
    .split("/")
    .map((segment) => (segment ? encodeURIComponent(segment) : ""))
    .join("/");
  if (encoded && encoded !== path) revalidatePath(encoded);
}

function refresh(paths: string[] = [], options?: { layout?: boolean; courses?: boolean }) {
  try {
    for (const path of paths) {
      if (path) revalidateRoutePath(path);
    }
    for (const path of PUBLIC_LISTING_PATHS) {
      revalidatePath(path);
    }
    if (options?.courses) revalidatePath("/courses/[slug]", "page");
    if (options?.layout) revalidatePath("/", "layout");
    revalidateTag("payload");
    revalidateTag("blog");
  } catch {
    // Next cache APIs only exist during a request.
  }
}

export const revalidatePost: CollectionAfterChangeHook = ({ doc, previousDoc }) => {
  const paths: string[] = [];
  if (typeof doc?.slug === "string" && doc.slug) paths.push(`/${doc.slug}`);
  if (typeof previousDoc?.slug === "string" && previousDoc.slug && previousDoc.slug !== doc?.slug) {
    paths.push(`/${previousDoc.slug}`);
  }
  refresh(paths);
  return doc;
};

export const revalidatePostDelete: CollectionAfterDeleteHook = ({ doc }) => {
  refresh(typeof doc?.slug === "string" && doc.slug ? [`/${doc.slug}`] : []);
  return doc;
};

function coursePaths(slug?: unknown) {
  if (typeof slug !== "string" || !slug) return [];
  const canonical = canonicalCourseSlug(slug);
  return canonical === slug ? [`/courses/${canonical}`] : [`/courses/${canonical}`, `/courses/${slug}`];
}

export const revalidateCourse: CollectionAfterChangeHook = ({ doc, previousDoc }) => {
  refresh([...coursePaths(doc?.slug), ...coursePaths(previousDoc?.slug)]);
  return doc;
};

export const revalidateCourseDelete: CollectionAfterDeleteHook = ({ doc }) => {
  refresh(coursePaths(doc?.slug));
  return doc;
};

export const revalidateProduct: CollectionAfterChangeHook = ({ doc }) => {
  const id = doc?.id != null ? String(doc.id) : null;
  refresh(id ? [`/store/${id}`] : []);
  return doc;
};

export const revalidateProductDelete: CollectionAfterDeleteHook = ({ doc }) => {
  const id = doc?.id != null ? String(doc.id) : null;
  refresh(id ? [`/store/${id}`] : []);
  return doc;
};

const touchPublicContent = ({
  doc,
  collection,
}: {
  doc: unknown;
  collection?: { slug?: string };
}) => {
  const slug = collection?.slug;
  refresh([], {
    courses: slug === "coaches",
    layout: slug === "post_categories",
  });
  return doc;
};

export const revalidatePublicContent: CollectionAfterChangeHook = touchPublicContent;
export const revalidatePublicDelete: CollectionAfterDeleteHook = touchPublicContent;

export const revalidateGlobalSeo: GlobalAfterChangeHook = ({ doc }) => {
  try {
    revalidateTag("payload");
    revalidatePath("/", "layout");
    revalidatePath("/robots.txt");
    revalidatePath("/sitemap.xml");
  } catch {
    // Next cache APIs only exist during a request.
  }
  return doc;
};
