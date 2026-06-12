const MINIMAX_API_BASE = 'https://api.minimaxi.com/v1';

export interface LyricsGenerationRequest {
  mode: 'write_full_song' | 'edit';
  prompt: string;
  title?: string;
}

export interface LyricsGenerationResponse {
  song_title: string;
  style_tags: string;
  lyrics: string;
}

export class LyricsService {
  private apiKey: string;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  async generateLyrics(request: LyricsGenerationRequest): Promise<LyricsGenerationResponse> {
    const response = await fetch(`${MINIMAX_API_BASE}/lyrics_generation`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`
      },
      body: JSON.stringify({
        model: 'lyrics-1.0',
        mode: request.mode,
        prompt: request.prompt,
        title: request.title
      })
    });

    if (!response.ok) {
      const error = await response.json() as { message?: string };
      throw new Error(`Lyrics generation failed: ${error.message || 'Unknown error'}`);
    }

    return response.json() as unknown as LyricsGenerationResponse;
  }
}
