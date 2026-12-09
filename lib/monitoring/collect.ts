import { sql } from "@payloadcms/db-postgres";
import { after } from "next/server";
import type { Payload } from "payload";
import { ensureMonitoringTable } from "./schema";

type Db = {
  execute: (query: ReturnType<typeof sql>) => Promise<unknown>;
};

export type Sample = {
  kind: "request" | "query" | "vital";
  path?: string | null;
  durationMs?: number | null;
  metric?: string | null;
  value?: number | null;
  detail?: string | null;
};

const queue: Sample[] = [];
let writing = false;
let installed = false;
let flushQueued = false;
let workStarted = 0;

function getDb(payload: Payload): Db | null {
  const db = (payload.db as { drizzle?: Db }).drizzle;
  return db?.execute ? db : null;
}

export function noteQuery(durationMs: number) {
  if (writing || !Number.isFinite(durationMs)) return;
  if (!workStarted) workStarted = performance.now();
  if (queue.length > 800) queue.shift();
  queue.push({ kind: "query", durationMs: Math.round(durationMs) });
  scheduleFlush();
}

export function noteSample(sample: Sample) {
  if (writing) return;
  queue.push(sample);
  scheduleFlush();
}

export function instrumentDatabase(payload: Payload) {
  if (installed) return;
  const pool = (payload.db as { pool?: { query: (...args: unknown[]) => unknown } }).pool;
  if (!pool?.query) return;
  installed = true;
  const original = pool.query.bind(pool);
  pool.query = (...args: unknown[]) => {
    if (writing) return original(...args);
    const started = performance.now();
    const finish = () => noteQuery(performance.now() - started);
    try {
      const result = original(...args);
      if (result && typeof (result as Promise<unknown>).then === "function") {
        return (result as Promise<unknown>).then(
          (value) => {
            finish();
            return value;
          },
          (error) => {
            finish();
            throw error;
          },
        );
      }
      finish();
      return result;
    } catch (error) {
      finish();
      throw error;
    }
  };
}

function scheduleFlush() {
  if (flushQueued) return;
  flushQueued = true;
  const run = () => {
    flushQueued = false;
    void flushNow();
  };
  try {
    after(run);
  } catch {
    run();
  }
}

async function flushNow() {
  if (writing || queue.length === 0) return;
  writing = true;
  const batch = queue.splice(0, 200);
  if (workStarted) {
    batch.unshift({ kind: "request", path: "server", durationMs: Math.round(performance.now() - workStarted) });
    workStarted = 0;
  }
  try {
    const { getPayloadClient } = await import("@/lib/payload");
    const payload = await getPayloadClient();
    const db = getDb(payload);
    if (!db) return;
    await ensureMonitoringTable(payload);
    const values = batch.map(
      (row) =>
        sql`(${row.kind}, ${row.path ?? null}, ${row.durationMs ?? null}, ${row.metric ?? null}, ${row.value ?? null}, ${row.detail ?? null})`,
    );
    await db.execute(
      sql`INSERT INTO monitoring_samples (kind, path, duration_ms, metric, value, detail) VALUES ${sql.join(values, sql`, `)}`,
    );
    if (Math.random() < 0.08) {
      await db.execute(sql`DELETE FROM monitoring_samples WHERE created_at < now() - interval '7 days'`);
    }
  } catch (error) {
    console.error("monitoring flush failed", error);
  } finally {
    writing = false;
    if (queue.length > 0) scheduleFlush();
  }
}
