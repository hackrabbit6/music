import { Hono } from 'hono';
import { LyricsService } from '../services/lyrics';

const lyricsApi = new Hono();

lyricsApi.post('/', async (c) => {
  const apiKey = c.req.header('X-API-Key') || process.env.MINIMAX_API_KEY;
  if (!apiKey) {
    return c.json({ error: 'API key required' }, 401);
  }

  const body = await c.req.json<{
    mode: 'write_full_song' | 'edit';
    prompt: string;
    title?: string;
  }>();

  const service = new LyricsService(apiKey);
  const result = await service.generateLyrics(body);

  return c.json(result);
});

export { lyricsApi };