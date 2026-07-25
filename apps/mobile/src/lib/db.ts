import * as SQLite from 'expo-sqlite'

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null

// Singleton simple plutôt qu'un SQLiteProvider React : le cache et la file
// d'écriture doivent être accessibles depuis des fonctions utilitaires
// (repositories), pas seulement depuis des composants.
export function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (!dbPromise) dbPromise = openAndMigrate()
  return dbPromise
}

async function openAndMigrate(): Promise<SQLite.SQLiteDatabase> {
  const db = await SQLite.openDatabaseAsync('agridess.db')
  await db.execAsync(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS cache (
      key TEXT PRIMARY KEY NOT NULL,
      value TEXT NOT NULL,
      fetched_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS write_queue (
      id TEXT PRIMARY KEY NOT NULL,
      method TEXT NOT NULL,
      path TEXT NOT NULL,
      body TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      attempts INTEGER NOT NULL DEFAULT 0,
      created_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS upload_queue (
      id TEXT PRIMARY KEY NOT NULL,
      local_uri TEXT NOT NULL,
      target_kind TEXT NOT NULL,
      target_id TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      attempts INTEGER NOT NULL DEFAULT 0,
      created_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS price_queue (
      client_id TEXT PRIMARY KEY NOT NULL,
      region TEXT NOT NULL,
      market TEXT NOT NULL,
      product TEXT NOT NULL,
      price_fcfa INTEGER NOT NULL,
      unit TEXT NOT NULL,
      local_photo_uri TEXT,
      photo_url TEXT,
      lat REAL,
      lng REAL,
      recorded_at TEXT NOT NULL,
      created_at INTEGER NOT NULL
    );
  `)
  return db
}
