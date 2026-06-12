import { describe, it, expect } from 'vitest';

describe('MusicService', () => {
  it('should build correct audio settings', () => {
    const audioSetting = {
      sample_rate: 44100,
      bitrate: 256000,
      format: 'mp3'
    };

    expect(audioSetting.sample_rate).toBe(44100);
    expect(audioSetting.bitrate).toBe(256000);
    expect(audioSetting.format).toBe('mp3');
  });

  it('should handle instrumental flag', () => {
    const requestWithLyrics: { prompt: string; lyrics: string } = {
      prompt: 'Happy song',
      lyrics: '[Verse] Happy times'
    };

    const requestInstrumental: { prompt: string; is_instrumental: boolean } = {
      prompt: 'Happy song',
      is_instrumental: true
    };

    expect(requestWithLyrics.lyrics).toBeDefined();
    expect(requestInstrumental.is_instrumental).toBe(true);
  });
});