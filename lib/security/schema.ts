import { sql } from "@payloadcms/db-postgres";
import type { Payload } from "payload";

type Db = { execute: (query: ReturnType<typeof sql>) => Promise<unknown> };

export type SecurityEvent = {
  id: number;
  ip: string;
  method: string;
  path: string;
  category: string;
  rule: string;
  score: number;
  created_at: string;
};

let tableReady: Promise<void> | null = null;

function dbOf(payload: Payload) {
  return (payload.db as { drizzle?: Db }).drizzle;
}

export async function ensureSecurityTable(payload: Payload) {
  const db = dbOf(payload);
  if (!db?.execute) return;
  tableReady ??= db
    .execute(sql`
      CREATE TABLE IF NOT EXISTS security_events (
        id bigserial PRIMARY KEY,
        ip varchar(64) NOT NULL,
        method varchar(8) NOT NULL,
        path varchar(300) NOT NULL,
        category varchar(24) NOT NULL,
        rule varchar(48) NOT NULL,
        score integer NOT NULL,
        created_at timestamptz NOT NULL DEFAULT now()
      )
    `)
    .then(() => db.execute(sql`CREATE INDEX IF NOT EXISTS security_events_created_idx ON security_events (created_at DESC)`))
    .then(() => undefined)
    .catch((error: unknown) => {
      tableReady = null;
      throw error;
    });
  await tableReady;
}

export async function recordSecurityEvent(payload: Payload, event: Omit<SecurityEvent, "id" | "created_at">) {
  const db = dbOf(payload);
  if (!db) return;
  await ensureSecurityTable(payload);
  await db.execute(sql`
    INSERT INTO security_events (ip, method, path, category, rule, score)
    VALUES (${event.ip.slice(0, 64)}, ${event.method.slice(0, 8)}, ${event.path.slice(0, 300)}, ${event.category.slice(0, 24)}, ${event.rule.slice(0, 48)}, ${event.score})
  `);
  if (Math.random() < 0.05) {
    await db.execute(sql`DELETE FROM security_events WHERE created_at < now() - interval '14 days'`);
  }
}

export async function loadSecurityFeed(payload: Payload) {
  await ensureSecurityTable(payload);
  const db = dbOf(payload);
  if (!db) return { day: 0, categories: [] as { category: string; count: number }[], events: [] as SecurityEvent[] };
  const [recent, grouped] = await Promise.all([
    db.execute(sql`
      SELECT id, ip, method, path, category, rule, score, created_at
      FROM security_events
      ORDER BY created_at DESC
      LIMIT 80
    `),
    db.execute(sql`
      SELECT category, count(*)::int AS count
      FROM security_events
      WHERE created_at > now() - interval '24 hours'
      GROUP BY category
      ORDER BY count DESC
    `),
  ]);
  const events = (Array.isArray(recent) ? recent : ((recent as { rows?: SecurityEvent[] }).rows ?? [])) as SecurityEvent[];
  const categories = (Array.isArray(grouped) ? grouped : ((grouped as { rows?: { category: string; count: number }[] }).rows ?? [])) as { category: string; count: number }[];
  return {
    day: categories.reduce((sum, item) => sum + Number(item.count), 0),
    categories: categories.map((item) => ({ category: item.category, count: Number(item.count) })),
    events: events.map((event) => ({ ...event, score: Number(event.score) })),
  };
}
