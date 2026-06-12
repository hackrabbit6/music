const MINIMAX_API_BASE = 'https://api.minimaxi.com/v1';

export interface CoverPreprocessRequest {
  audio_base64?: string;
  audio_url?: string;
}

export interface Segment {
  start: number;
  end: number;
  label: string;
}

export interface CoverPreprocessResponse {
  cover_feature_id: string;
  formatted_lyrics: string;
  structure_result: {
    segments: Segment[];
  };
  audio_duration: number;
}

export class CoverService {
  private apiKey: string;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  async preprocessCover(request: CoverPreprocessRequest): Promise<CoverPreprocessResponse> {
    const response = await fetch(`${MINIMAX_API_BASE}/music_cover_preprocess`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`
      },
      body: JSON.stringify(request)
    });

    if (!response.ok) {
      const error = await response.json() as { message?: string };
      throw new Error(`Cover preprocessing failed: ${error.message || 'Unknown error'}`);
    }

    return response.json() as unknown as CoverPreprocessResponse;
  }
}
