import { MigrateUpArgs, MigrateDownArgs, sql } from "@payloadcms/db-postgres";

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "posts" ADD COLUMN IF NOT EXISTS "audio_id" uuid;
    ALTER TABLE "posts" ADD COLUMN IF NOT EXISTS "audio_title" varchar;

    DO $$ BEGIN
      ALTER TABLE "posts" ADD CONSTRAINT "posts_audio_id_media_id_fk" FOREIGN KEY ("audio_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
    EXCEPTION
      WHEN duplicate_object THEN null;
    END $$;

    CREATE INDEX IF NOT EXISTS "posts_audio_idx" ON "posts" USING btree ("audio_id");

    -- A dev schema push also created an empty "audio" table and a second
    -- foreign key. That key rejects every media id, so saving a post fails.
    ALTER TABLE "posts" DROP CONSTRAINT IF EXISTS "posts_audio_id_audio_id_fk";
    DROP TABLE IF EXISTS "audio";
  `);
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "posts" DROP CONSTRAINT IF EXISTS "posts_audio_id_media_id_fk";
    DROP INDEX IF EXISTS "posts_audio_idx";
    ALTER TABLE "posts" DROP COLUMN IF EXISTS "audio_title";
    ALTER TABLE "posts" DROP COLUMN IF EXISTS "audio_id";
  `);
}
