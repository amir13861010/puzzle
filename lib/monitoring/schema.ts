import { sql } from "@payloadcms/db-postgres";
import type { Payload } from "payload";

type Db = {
  execute: (query: ReturnType<typeof sql>) => Promise<unknown>;
};

let tableReady: Promise<void> | null = null;

export async function ensureMonitoringTable(payload: Payload) {
  const db = (payload.db as { drizzle?: Db }).drizzle;
  if (!db?.execute) return;
  tableReady ??= db
    .execute(sql`
      CREATE TABLE IF NOT EXISTS monitoring_samples (
        id bigserial PRIMARY KEY,
        kind varchar(16) NOT NULL,
        path varchar(300),
        duration_ms integer,
        metric varchar(16),
        value double precision,
        detail varchar(48),
        created_at timestamptz NOT NULL DEFAULT now()
      );
      CREATE INDEX IF NOT EXISTS monitoring_samples_created_idx ON monitoring_samples (created_at DESC);
      CREATE INDEX IF NOT EXISTS monitoring_samples_kind_idx ON monitoring_samples (kind, created_at DESC);
    `)
    .then(() => db.execute(sql`ALTER TABLE monitoring_samples ADD COLUMN IF NOT EXISTS detail varchar(48)`))
    .then(() => undefined)
    .catch((error: unknown) => {
      tableReady = null;
      throw error;
    });
  await tableReady;
}
