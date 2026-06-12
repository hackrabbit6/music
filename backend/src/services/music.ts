const MINIMAX_API_BASE = 'https://api.minimaxi.com/v1';

export interface MusicGenerationRequest {
  prompt: string;
  lyrics?: string;
  is_instrumental?: boolean;
  voice_gender?: 'female' | 'male' | 'instrumental';
  language?: 'chinese' | 'english' | 'instrumental';
  stream?: boolean;
  output_format?: 'hex' | 'url';
  audio_setting?: {
    sample_rate?: number;
    bitrate?: number;
    format?: string;
  };
}

export interface MusicGenerationResult {
  audioData?: Uint8Array;
  audioUrl?: string;
  traceId?: string;
  durationMs?: number;
  sampleRate?: number;
  bitrate?: number;
  format?: string;
}

export class MusicService {
  private apiKey: string;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  async generateMusic(request: MusicGenerationRequest): Promise<MusicGenerationResult> {
    const response = await fetch(`${MINIMAX_API_BASE}/music_generation`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`
      },
      body: JSON.stringify({
        ...request,
        model: 'music-2.6',
        output_format: request.stream ? 'hex' : (request.output_format ?? 'hex')
      })
    });

    if (!response.ok) {
      let message = 'Unknown error';

      try {
        const error = await response.json() as {
          message?: string;
          base_resp?: { status_msg?: string };
          trace_id?: string;
        };
        message = error.message || error.base_resp?.status_msg || message;
        if (error.trace_id) {
          message = `${message} (trace_id: ${error.trace_id})`;
        }
      } catch {
        const text = await response.text();
        if (text) {
          message = text;
        }
      }

      throw new Error(`Music generation failed: ${message}`);
    }

    const payload = await response.json() as {
      data?: {
        audio?: string;
        status?: number;
      };
      trace_id?: string;
      extra_info?: {
        music_duration?: number;
        music_sample_rate?: number;
        bitrate?: number;
      };
      base_resp?: {
        status_code?: number;
        status_msg?: string;
      };
    };

    if (payload.base_resp?.status_code && payload.base_resp.status_code !== 0) {
      const detail = payload.base_resp.status_msg || 'Unknown error';
      const suffix = payload.trace_id ? ` (trace_id: ${payload.trace_id})` : '';
      throw new Error(`Music generation failed: ${detail}${suffix}`);
    }

    const encodedAudio = payload.data?.audio;
    if (!encodedAudio) {
      const suffix = payload.trace_id ? ` (trace_id: ${payload.trace_id})` : '';
      throw new Error(`Music generation failed: Missing audio data${suffix}`);
    }

    const format = request.audio_setting?.format ?? 'mp3';
    const audioData = request.output_format === 'url'
      ? undefined
      : new Uint8Array(Buffer.from(encodedAudio, 'hex'));

    return {
      audioData,
      audioUrl: request.output_format === 'url' ? encodedAudio : undefined,
      traceId: payload.trace_id,
      durationMs: payload.extra_info?.music_duration,
      sampleRate: payload.extra_info?.music_sample_rate,
      bitrate: payload.extra_info?.bitrate,
      format
    };
  }
}
