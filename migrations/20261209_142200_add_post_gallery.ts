import { MigrateUpArgs, MigrateDownArgs, sql } from "@payloadcms/db-postgres";

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    DO $$ BEGIN
      CREATE TYPE "public"."enum_posts_media_layout" AS ENUM('single', 'slider');
    EXCEPTION
      WHEN duplicate_object THEN null;
    END $$;

    ALTER TABLE "posts" ADD COLUMN IF NOT EXISTS "media_layout" "public"."enum_posts_media_layout" DEFAULT 'single';

    CREATE TABLE IF NOT EXISTS "posts_gallery" (
      "_order" integer NOT NULL,
      "_parent_id" uuid NOT NULL,
      "id" varchar PRIMARY KEY NOT NULL,
      "image_id" uuid,
      "caption" varchar
    );

    DO $$ BEGIN
      ALTER TABLE "posts_gallery" ADD CONSTRAINT "posts_gallery_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
    EXCEPTION
      WHEN duplicate_object THEN null;
    END $$;

    DO $$ BEGIN
      ALTER TABLE "posts_gallery" ADD CONSTRAINT "posts_gallery_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
    EXCEPTION
      WHEN duplicate_object THEN null;
    END $$;

    CREATE INDEX IF NOT EXISTS "posts_gallery_order_idx" ON "posts_gallery" USING btree ("_order");
    CREATE INDEX IF NOT EXISTS "posts_gallery_parent_id_idx" ON "posts_gallery" USING btree ("_parent_id");
    CREATE INDEX IF NOT EXISTS "posts_gallery_image_idx" ON "posts_gallery" USING btree ("image_id");
  `);
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    DROP TABLE IF EXISTS "posts_gallery" CASCADE;
    ALTER TABLE "posts" DROP COLUMN IF EXISTS "media_layout";
    DROP TYPE IF EXISTS "public"."enum_posts_media_layout";
  `);
}
