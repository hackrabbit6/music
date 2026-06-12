import { serve } from '@hono/node-server';
import { Hono } from 'hono';
import { routes } from './routes';
import { readFileSync } from 'fs';
import { join } from 'path';

const app = new Hono();
app.route('/', routes);

// Serve static audio files
app.get('/tracks/:filename', async (c) => {
  const filename = c.req.param('filename');
  const filePath = join('./data/tracks', filename);

  try {
    const file = readFileSync(filePath);
    return c.body(file, 200, {
      'Content-Type': 'audio/mpeg',
    });
  } catch {
    return c.json({ error: 'File not found' }, 404);
  }
});

const port = 3000;
console.log(`Server running on http://localhost:${port}`);

serve({
  fetch: app.fetch,
  port
});