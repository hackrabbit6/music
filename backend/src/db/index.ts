import { Database } from 'bun:sqlite';

const db = new Database('./data/music.db');

db.exec(`
  CREATE TABLE IF NOT EXISTS music (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    lyrics TEXT,
    style_tags TEXT,
    file_path TEXT NOT NULL,
    duration INTEGER,
    model TEXT,
    params TEXT,
    cover_feature_id TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS history (
    id TEXT PRIMARY KEY,
    model TEXT,
    description TEXT,
    lyrics TEXT,
    params TEXT,
    music_id TEXT,
    cover_feature_id TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (music_id) REFERENCES music(id)
  );
`);

export { db };
