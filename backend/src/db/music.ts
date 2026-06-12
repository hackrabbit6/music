import { db } from './index';

export interface Music {
  id: string;
  title: string;
  description: string | null;
  lyrics: string | null;
  style_tags: string | null;
  file_path: string;
  duration: number | null;
  model: string | null;
  params: string | null;
  cover_feature_id: string | null;
  created_at: string;
}

export function createMusic(music: Omit<Music, 'created_at'>): Music {
  const stmt = db.prepare(`
    INSERT INTO music (id, title, description, lyrics, style_tags, file_path, duration, model, params, cover_feature_id)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  stmt.run(
    music.id,
    music.title,
    music.description,
    music.lyrics,
    music.style_tags,
    music.file_path,
    music.duration,
    music.model,
    music.params,
    music.cover_feature_id
  );
  return getMusicById(music.id)!;
}

export function getMusicById(id: string): Music | undefined {
  const stmt = db.prepare('SELECT * FROM music WHERE id = ?');
  return stmt.get(id) as Music | undefined;
}

export function getAllMusic(): Music[] {
  const stmt = db.prepare('SELECT * FROM music ORDER BY created_at DESC');
  return stmt.all() as Music[];
}

export function deleteMusic(id: string): boolean {
  const stmt = db.prepare('DELETE FROM music WHERE id = ?');
  const result = stmt.run(id);
  return result.changes > 0;
}

export function updateMusic(id: string, updates: Partial<Pick<Music, 'title' | 'description' | 'lyrics' | 'style_tags'>>): Music | null {
  const existing = getMusicById(id);
  if (!existing) return null;

  const fields: string[] = [];
  const values: any[] = [];

  if (updates.title !== undefined) {
    fields.push('title = ?');
    values.push(updates.title);
  }
  if (updates.description !== undefined) {
    fields.push('description = ?');
    values.push(updates.description);
  }
  if (updates.lyrics !== undefined) {
    fields.push('lyrics = ?');
    values.push(updates.lyrics);
  }
  if (updates.style_tags !== undefined) {
    fields.push('style_tags = ?');
    values.push(updates.style_tags);
  }

  if (fields.length === 0) return existing;

  values.push(id);
  const stmt = db.prepare(`UPDATE music SET ${fields.join(', ')} WHERE id = ?`);
  stmt.run(...values);
  return getMusicById(id) ?? null;
}
