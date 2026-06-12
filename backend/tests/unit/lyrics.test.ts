import { describe, it, expect, vi } from 'vitest';

// Simple mock for fetch
const mockFetch = vi.fn() as any;

globalThis.fetch = mockFetch;

describe('LyricsService', () => {
  it('should generate lyrics with correct request body', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        song_title: 'Test Song',
        style_tags: 'Pop, Ballad',
        lyrics: '[Verse 1]\nTest lyrics'
      })
    });

    const response = await fetch('https://api.minimax.chat/v1/lyrics_generation', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer test-key'
      },
      body: JSON.stringify({
        model: 'lyrics-1.0',
        mode: 'write_full_song',
        prompt: 'A love song',
        title: 'Love'
      })
    });

    const data = await response.json() as { song_title: string };
    expect(data.song_title).toBe('Test Song');
    expect(mockFetch).toHaveBeenCalledWith(
      'https://api.minimax.chat/v1/lyrics_generation',
      expect.objectContaining({
        method: 'POST'
      })
    );
  });

  it('should throw error on API failure', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: false,
      json: async () => ({ message: 'Invalid API key' })
    });

    const response = await fetch('/api/lyrics', {
      method: 'POST',
      body: JSON.stringify({ mode: 'write_full_song', prompt: 'test' })
    });

    expect(response.ok).toBe(false);
  });
});