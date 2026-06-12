import { Hono } from 'hono';
import { getMusicById, getAllMusic, deleteMusic, updateMusic } from '../db/music';

const musicApi = new Hono();

// GET /api/music
musicApi.get('/', (c) => {
  const music = getAllMusic();
  return c.json(music);
});

// GET /api/music/:id
musicApi.get('/:id', (c) => {
  const id = c.req.param('id');
  const music = getMusicById(id);
  if (!music) {
    return c.json({ error: 'Music not found' }, 404);
  }
  return c.json(music);
});

// PATCH /api/music/:id
musicApi.patch('/:id', async (c) => {
  const id = c.req.param('id');
  const body = await c.req.json<{
    title?: string;
    description?: string;
    lyrics?: string;
    style_tags?: string;
  }>();

  const updated = updateMusic(id, body);
  if (!updated) {
    return c.json({ error: 'Music not found' }, 404);
  }
  return c.json(updated);
});

// DELETE /api/music/:id
musicApi.delete('/:id', (c) => {
  const id = c.req.param('id');
  const deleted = deleteMusic(id);
  if (!deleted) {
    return c.json({ error: 'Music not found' }, 404);
  }
  return c.json({ success: true });
});

export { musicApi };