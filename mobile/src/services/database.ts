import * as SQLite from 'expo-sqlite';
import { Campaign } from '../types';

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (!dbPromise) {
    dbPromise = (async () => {
      const db = await SQLite.openDatabaseAsync('alertwatch.db');
      await db.execAsync(`
        PRAGMA journal_mode = WAL;
        CREATE TABLE IF NOT EXISTS campaigns (
          id TEXT PRIMARY KEY NOT NULL,
          tenant_id TEXT NOT NULL,
          payload TEXT NOT NULL,
          cached_at TEXT NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_campaigns_tenant ON campaigns (tenant_id);
        CREATE TABLE IF NOT EXISTS settings (
          key TEXT PRIMARY KEY NOT NULL,
          value TEXT NOT NULL
        );
      `);
      return db;
    })();
  }
  return dbPromise;
}

export async function cacheCampaigns(tenantId: string, campaigns: Campaign[]): Promise<void> {
  const db = await getDb();
  const now = new Date().toISOString();
  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM campaigns WHERE tenant_id = ?', tenantId);
    for (const c of campaigns) {
      await db.runAsync(
        'INSERT INTO campaigns (id, tenant_id, payload, cached_at) VALUES (?, ?, ?, ?)',
        c.id,
        tenantId,
        JSON.stringify(c),
        now,
      );
    }
  });
}

export async function loadCachedCampaigns(
  tenantId: string,
): Promise<{ campaigns: Campaign[]; cachedAt: string | null }> {
  const db = await getDb();
  const rows = await db.getAllAsync<{ payload: string; cached_at: string }>(
    'SELECT payload, cached_at FROM campaigns WHERE tenant_id = ?',
    tenantId,
  );
  return {
    campaigns: rows.map((r) => JSON.parse(r.payload) as Campaign),
    cachedAt: rows.length > 0 ? rows[0].cached_at : null,
  };
}

export async function getSetting(key: string): Promise<string | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<{ value: string }>('SELECT value FROM settings WHERE key = ?', key);
  return row ? row.value : null;
}

export async function setSetting(key: string, value: string): Promise<void> {
  const db = await getDb();
  await db.runAsync('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', key, value);
}