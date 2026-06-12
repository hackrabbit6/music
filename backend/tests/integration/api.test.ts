import { describe, it, expect, beforeAll } from 'vitest';

describe('API Integration Tests', () => {
  const BASE_URL = 'http://localhost:3000';

  beforeAll(async () => {
    // Wait for server to be ready
    await new Promise(resolve => setTimeout(resolve, 1000));
  });

  describe('GET /api/music', () => {
    it('should return music list', async () => {
      const response = await fetch(`${BASE_URL}/api/music`);
      expect(response.status).toBe(200);
      const data = await response.json();
      expect(Array.isArray(data)).toBe(true);
    });
  });

  describe('GET /api/history', () => {
    it('should return history list', async () => {
      const response = await fetch(`${BASE_URL}/api/history`);
      expect(response.status).toBe(200);
      const data = await response.json();
      expect(Array.isArray(data)).toBe(true);
    });
  });

  describe('GET /api/music/:id', () => {
    it('should return 404 for non-existent music', async () => {
      const response = await fetch(`${BASE_URL}/api/music/non-existent-id`);
      expect(response.status).toBe(404);
    });
  });

  describe('DELETE /api/music/:id', () => {
    it('should return 404 for non-existent music', async () => {
      const response = await fetch(`${BASE_URL}/api/music/non-existent-id`, {
        method: 'DELETE'
      });
      expect(response.status).toBe(404);
    });
  });

  describe('POST /api/lyrics', () => {
    it('should return 401 without API key', async () => {
      const response = await fetch(`${BASE_URL}/api/lyrics`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'write_full_song',
          prompt: 'test'
        })
      });
      expect(response.status).toBe(401);
    });
  });
});