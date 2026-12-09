import { sql } from "@payloadcms/db-postgres";
import type { Payload } from "payload";

type Db = { execute: (query: ReturnType<typeof sql>) => Promise<unknown> };

export type LedgerRow = {
  media_id: string;
  variant: string;
  url: string;
  label: string;
  source_bytes: number;
  output_bytes: number;
  saved_bytes: number;
  status: string;
  note: string | null;
};

let tableReady: Promise<void> | null = null;

function dbOf(payload: Payload) {
  return (payload.db as { drizzle?: Db }).drizzle;
}

export async function ensureMediaOptimizationTable(payload: Payload) {
  const db = dbOf(payload);
  if (!db?.execute) return;
  tableReady ??= db
    .execute(sql`
      CREATE TABLE IF NOT EXISTS media_optimizations (
        id bigserial PRIMARY KEY,
        media_id varchar(64) NOT NULL,
        variant varchar(24) NOT NULL,
        url varchar(500) NOT NULL,
        label varchar(300) NOT NULL,
        source_bytes integer NOT NULL,
        output_bytes integer NOT NULL,
        saved_bytes integer NOT NULL,
        status varchar(16) NOT NULL,
        note varchar(300),
        updated_at timestamptz NOT NULL DEFAULT now()
      )
    `)
    .then(() => db.execute(sql`CREATE UNIQUE INDEX IF NOT EXISTS media_optimizations_media_variant_idx ON media_optimizations (media_id, variant)`))
    .then(() => undefined)
    .catch((error: unknown) => {
      tableReady = null;
      throw error;
    });
  await tableReady;
}

function rowsOf(result: unknown) {
  return (Array.isArray(result) ? result : ((result as { rows?: LedgerRow[] }).rows ?? [])) as LedgerRow[];
}

export async function readLedger(payload: Payload) {
  const db = dbOf(payload);
  if (!db) return [];
  const result = await db.execute(sql`
    SELECT media_id, variant, url, label, source_bytes, output_bytes, saved_bytes, status, note
    FROM media_optimizations
    ORDER BY updated_at DESC
    LIMIT 500
  `);
  return rowsOf(result).map((row) => ({
    ...row,
    source_bytes: Number(row.source_bytes),
    output_bytes: Number(row.output_bytes),
    saved_bytes: Number(row.saved_bytes),
  }));
}

export async function writeLedger(payload: Payload, row: LedgerRow) {
  const db = dbOf(payload);
  if (!db) return;
  await db.execute(sql`
    INSERT INTO media_optimizations (media_id, variant, url, label, source_bytes, output_bytes, saved_bytes, status, note, updated_at)
    VALUES (${row.media_id}, ${row.variant}, ${row.url}, ${row.label}, ${row.source_bytes}, ${row.output_bytes}, ${row.saved_bytes}, ${row.status}, ${row.note}, now())
    ON CONFLICT (media_id, variant) DO UPDATE SET
      label = excluded.label,
      source_bytes = excluded.source_bytes,
      output_bytes = excluded.output_bytes,
      saved_bytes = excluded.saved_bytes,
      status = excluded.status,
      note = excluded.note,
      updated_at = now()
  `);
}
