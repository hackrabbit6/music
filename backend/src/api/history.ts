import { Hono } from 'hono';
import { getAllHistory } from '../db/history';

const historyApi = new Hono();

// GET /api/history
historyApi.get('/', (c) => {
  const history = getAllHistory();
  return c.json(history);
});

export { historyApi };