import { MigrateUpArgs, sql } from "@payloadcms/db-postgres";

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TYPE "public"."enum_courses_custom_sections_layout" ADD VALUE IF NOT EXISTS 'banner';
  `);
}

export async function down(): Promise<void> {
  // PostgreSQL enums do not support dropping individual enum values safely in place.
}
