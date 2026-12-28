import { postgresAdapter } from "@payloadcms/db-postgres";
import { EXPERIMENTAL_TableFeature, lexicalEditor } from "@payloadcms/richtext-lexical";
import { buildConfig, type Plugin } from "payload";
import os from "os";
import path from "path";
import { fileURLToPath } from "url";
import sharp from "sharp";
import { up as ensurePostGallery } from "./migrations/20261209_142200_add_post_gallery";
import { up as ensurePostAudio } from "./migrations/20261216_120000_add_post_audio";
import { up as ensureCourseBannerLayout } from "./migrations/20261228_154000_add_course_section_banner_layout";
import { ensureMonitoringTable } from "./lib/monitoring/schema";
import { ensureMediaOptimizationTable } from "./lib/tools/media-optimizer/schema";
import { ensureSecurityTable } from "./lib/security/schema";

import { Users } from "./collections/Users";
import { Media } from "./collections/Media";
import { Categories } from "./collections/Categories";
import { Products } from "./collections/Products";
import { Coaches } from "./collections/Coaches";
import { Courses } from "./collections/Courses";
import { Partners } from "./collections/Partners";
import { Gallery } from "./collections/Gallery";
import { Coaching } from "./collections/Coaching";
import { Tribute } from "./collections/Tribute";
import { HeadCoach } from "./collections/HeadCoach";
import { Testimonials } from "./collections/Testimonials";
import { Settings } from "./collections/Settings";
import { Menu } from "./collections/Menu";
import { Submenu } from "./collections/Submenu";
import { SectionLayout } from "./collections/SectionLayout";
import { Posts } from "./collections/Posts";
import { PostCategories } from "./collections/PostCategories";
import { seoPlugin } from "@payloadcms/plugin-seo";
import { vercelBlobStorage } from "@payloadcms/storage-vercel-blob";
import { withOriginalFallback } from "./lib/uploads/empty-original";
import { Comments } from "./collections/Comments";
import { CartShares } from "./collections/CartShares";
import { NewsletterSubscribers } from "./collections/NewsletterSubscribers";
import { SEOSettings } from "./globals/SEOSettings";

const filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);

sharp.simd(true);
sharp.concurrency(Math.max(1, Math.min(4, os.availableParallelism())));

const mediaUploadProgressPlugin: Plugin = (config) => {
  config.admin ??= {};
  config.admin.components ??= {};
  config.admin.components.providers ??= [];
  const providers = config.admin.components.providers;
  if (!providers.some((provider) => provider === "./components/admin/AdminDirection#default")) {
    providers.push("./components/admin/AdminDirection#default");
  }
  const blobProvider = providers?.find(
    (provider) =>
      typeof provider === "object" &&
      provider !== null &&
      "path" in provider &&
      typeof provider.path === "string" &&
      provider.path.includes(
        "@payloadcms/storage-vercel-blob/client#VercelBlobClientUploadHandler",
      ),
  );
  if (typeof blobProvider === "object" && blobProvider !== null && providers) {
    providers.push({
      ...blobProvider,
      path: "./components/admin/MediaUploadProgressProvider",
    });
  }
  return config;
};

const repairEmptyOriginalPlugin: Plugin = (config) => {
  config.collections = (config.collections || []).map((collection) => {
    if (collection.slug !== "media" || !collection.upload || typeof collection.upload !== "object") return collection;
    const handlers = collection.upload.handlers;
    if (!Array.isArray(handlers)) return collection;
    return {
      ...collection,
      upload: {
        ...collection.upload,
        handlers: handlers.map((handler) => withOriginalFallback(handler)),
      },
    };
  });
  return config;
};

export default buildConfig({
  admin: {
  user: "users",
  meta: {
    titleSuffix: "— پازل",
    icons: [{ url: "/og-image.svg" }],
  },
  components: {
    beforeDashboard: ["./components/admin/BeforeDashboard#default"],
    beforeNavLinks: [
      "./components/admin/MonitoringNavLink#default",
      "./components/admin/ToolsNavLink#default",
    ],
    views: {
      monitoring: {
        Component: "./components/admin/MonitoringView#default",
        path: "/monitoring",
        exact: true,
        meta: { title: "مانیتورینگ" },
      },
      tools: {
        Component: "./components/admin/tools/ToolsView#default",
        path: "/tools",
        exact: true,
        meta: { title: "ابزارها" },
      },
      speedTest: {
        Component: "./components/admin/tools/SpeedTestView#default",
        path: "/tools/speed-test",
        exact: true,
        meta: { title: "تست سرعت" },
      },
      mediaTool: {
        Component: "./components/admin/tools/MediaToolView#default",
        path: "/tools/media",
        exact: true,
        meta: { title: "مدیریت تصاویر" },
      },
      shield: {
        Component: "./components/admin/tools/ShieldView#default",
        path: "/tools/shield",
        exact: true,
        meta: { title: "سپر امنیتی" },
      },
    },
    graphics: {
      Logo: "./components/admin/Logo#default",
      Icon: "./components/admin/Icon#default",
    },
  },
  importMap: {
    baseDir: path.resolve(dirname),
  },
},
  collections: [
    Users,
    Media,
    Categories,
    Products,
    Coaches,
    Courses,
    Partners,
    Gallery,
    Coaching,
    Tribute,
    HeadCoach,
    Testimonials,
    Settings,
    Menu,
    Submenu,
    SectionLayout,
    Posts,
    PostCategories,
    Comments,
    CartShares,
    NewsletterSubscribers,
  ],
  globals: [SEOSettings],
plugins: [
  seoPlugin({
    collections: ["posts", "courses", "products"],
    uploadsCollection: "media",
    tabbedUI: true,
    generateTitle: ({ doc }) => `${doc?.title || doc?.title_fa || doc?.name || ""} | پازل`,
    generateDescription: ({ doc }) => doc?.excerpt || doc?.description || "",
  }),
  vercelBlobStorage({
    enabled: true,
    collections: {
      media: true,
    },
    token: process.env.BLOB_READ_WRITE_TOKEN || "",
    clientUploads: true,
  }),
  repairEmptyOriginalPlugin,
  mediaUploadProgressPlugin,
],
  editor: lexicalEditor({
    features: ({ defaultFeatures }) => [
      ...defaultFeatures,
      EXPERIMENTAL_TableFeature(),
    ],
  }),
  secret: process.env.PAYLOAD_SECRET || "",
  typescript: {
    outputFile: path.resolve(dirname, "payload-types.ts"),
  },
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URI || "",
      max: 10,
      idleTimeoutMillis: 20_000,
      ssl: {
        rejectUnauthorized: false,
      },
    },
    idType: "uuid",
  }),
  onInit: async (payload) => {
    const db = (payload.db as { drizzle?: Parameters<typeof ensurePostGallery>[0]["db"] }).drizzle;
    if (!db) return;
    await ensurePostGallery({ db, payload, req: {} as never });
    await ensurePostAudio({ db, payload, req: {} as never });
    try {
      await ensureCourseBannerLayout({ db, payload, req: {} as never });
    } catch (error) {
      payload.logger.warn({ err: error, msg: "Failed to ensure banner layout enum value" });
    }
    await ensureMonitoringTable(payload);
    await ensureMediaOptimizationTable(payload);
    await ensureSecurityTable(payload);
  },
  sharp,
});
