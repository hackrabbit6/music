import { Hono } from 'hono';
import { MusicService } from '../services/music';
import { CoverService } from '../services/cover';
import { createMusic } from '../db/music';
import { createHistory } from '../db/history';
import { randomUUID } from 'crypto';

const generateApi = new Hono();

// POST /api/generate/text
generateApi.post('/text', async (c) => {
  const apiKey = c.req.header('X-API-Key') || process.env.MINIMAX_API_KEY;
  if (!apiKey) {
    return c.json({ error: 'API key required' }, 401);
  }

  const body = await c.req.json<{
    prompt: string;
    lyrics?: string;
    is_instrumental?: boolean;
    voice_gender?: 'female' | 'male' | 'instrumental';
    language?: 'chinese' | 'english' | 'instrumental';
    stream?: boolean;
    audio_setting?: {
      sample_rate?: number;
      bitrate?: number;
      format?: string;
    };
  }>();

  try {
    const service = new MusicService(apiKey);
    const musicId = randomUUID();
    const historyId = randomUUID();
    const result = await service.generateMusic({
      ...body,
      stream: false,
      output_format: 'hex'
    });

    if (!result.audioData) {
      throw new Error('Music generation failed: No decodable audio returned');
    }

    const fileExtension = result.format ?? body.audio_setting?.format ?? 'mp3';
    const filePath = `./data/tracks/${musicId}.${fileExtension}`;
    await Bun.write(filePath, result.audioData);

    createMusic({
      id: musicId,
      title: body.prompt.slice(0, 50),
      description: body.prompt,
      lyrics: body.lyrics || null,
      style_tags: null,
      file_path: filePath,
      duration: result.durationMs ?? null,
      model: 'music-2.6',
      params: JSON.stringify(body.audio_setting || {}),
      cover_feature_id: null
    });

    createHistory({
      id: historyId,
      model: 'music-2.6',
      description: body.prompt,
      lyrics: body.lyrics || null,
      params: JSON.stringify(body),
      music_id: musicId,
      cover_feature_id: null
    });

    return c.json({
      music_id: musicId,
      file_url: `/tracks/${musicId}.${fileExtension}`,
      title: body.prompt.slice(0, 50),
      trace_id: result.traceId
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Music generation failed';
    return c.json({ error: message }, 502);
  }
});

// POST /api/generate/cover-preprocess
generateApi.post('/cover-preprocess', async (c) => {
  const apiKey = c.req.header('X-API-Key') || process.env.MINIMAX_API_KEY;
  if (!apiKey) {
    return c.json({ error: 'API key required' }, 401);
  }

  const body = await c.req.json<{
    audio_base64?: string;
    audio_url?: string;
  }>();

  const service = new CoverService(apiKey);
  const result = await service.preprocessCover(body);

  return c.json(result);
});

// POST /api/generate/cover
generateApi.post('/cover', async (c) => {
  const apiKey = c.req.header('X-API-Key') || process.env.MINIMAX_API_KEY;
  if (!apiKey) {
    return c.json({ error: 'API key required' }, 401);
  }

  await c.req.json<{
    cover_feature_id: string;
    lyrics?: string;
    prompt?: string;
    stream?: boolean;
  }>();

  return c.json({ error: 'Cover generation not implemented yet' }, 501);
});

export { generateApi };
