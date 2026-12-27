const COURSE_SLUG_ALIASES: Record<string, string> = {
  bussines: "business",
};

/** Maps legacy/typo course slugs to their canonical public slug. */
export function canonicalCourseSlug(slug: string): string {
  const key = slug.trim();
  return COURSE_SLUG_ALIASES[key] ?? COURSE_SLUG_ALIASES[key.toLowerCase()] ?? key;
}

/** Returns all DB slug candidates that resolve to the given course slug. */
export function courseSlugCandidates(slug: string): string[] {
  const canonical = canonicalCourseSlug(slug);
  const aliases = Object.entries(COURSE_SLUG_ALIASES)
    .filter(([, target]) => target === canonical)
    .map(([alias]) => alias);
  return [...new Set([slug.trim(), canonical, ...aliases])];
}
