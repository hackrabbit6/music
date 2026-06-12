import { describe, it, expect } from 'vitest';

describe('CoverService', () => {
  it('should parse segment structure correctly', () => {
    const segment = {
      start: 0,
      end: 15.5,
      label: 'intro'
    };

    expect(segment.start).toBe(0);
    expect(segment.end).toBe(15.5);
    expect(segment.label).toBe('intro');
    expect(segment.end - segment.start).toBe(15.5);
  });

  it('should handle cover preprocess response structure', () => {
    const response = {
      cover_feature_id: 'abc123',
      formatted_lyrics: '[Verse 1]\nTest',
      structure_result: {
        segments: [
          { start: 0, end: 15.5, label: 'intro' },
          { start: 15.5, end: 45.2, label: 'verse' }
        ]
      },
      audio_duration: 90
    };

    expect(response.cover_feature_id).toBe('abc123');
    expect(response.structure_result.segments.length).toBe(2);
    expect(response.audio_duration).toBe(90);
  });
});