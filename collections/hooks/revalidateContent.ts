import { revalidatePath, revalidateTag } from "next/cache";
import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from "payload";

function refresh(slug?: string | null) {
  try {
    if (slug) revalidatePath(`/${slug}`);
    revalidatePath("/");
    revalidateTag("payload");
    revalidateTag("blog");
  } catch {
    // Next cache APIs only exist during a request.
  }
}

export const revalidatePost: CollectionAfterChangeHook = ({ doc, previousDoc }) => {
  refresh(typeof doc?.slug === "string" ? doc.slug : null);
  if (previousDoc && previousDoc.slug && previousDoc.slug !== doc?.slug) {
    refresh(String(previousDoc.slug));
  }
  return doc;
};

export const revalidatePostDelete: CollectionAfterDeleteHook = ({ doc }) => {
  refresh(typeof doc?.slug === "string" ? doc.slug : null);
  return doc;
};

const touchPublicContent = ({ doc }: { doc: unknown }) => {
  refresh();
  return doc;
};

export const revalidatePublicContent: CollectionAfterChangeHook = touchPublicContent;
export const revalidatePublicDelete: CollectionAfterDeleteHook = touchPublicContent;
