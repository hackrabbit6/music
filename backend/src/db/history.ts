import { db } from './index';

export interface History {
  id: string;
  model: string | null;
  description: string | null;
  lyrics: string | null;
  params: string | null;
  music_id: string | null;
  cover_feature_id: string | null;
  created_at: string;
}

export function createHistory(history: Omit<History, 'created_at'>): History {
  const stmt = db.prepare(`
    INSERT INTO history (id, model, description, lyrics, params, music_id, cover_feature_id)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  stmt.run(
    history.id,
    history.model,
    history.description,
    history.lyrics,
    history.params,
    history.music_id,
    history.cover_feature_id
  );
  return getHistoryById(history.id)!;
}

export function getHistoryById(id: string): History | undefined {
  const stmt = db.prepare('SELECT * FROM history WHERE id = ?');
  return stmt.get(id) as History | undefined;
}

export function getAllHistory(): History[] {
  const stmt = db.prepare('SELECT * FROM history ORDER BY created_at DESC');
  return stmt.all() as History[];
}
