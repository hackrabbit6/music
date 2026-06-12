import { Hono } from 'hono';
import { lyricsApi } from './api/lyrics';
import { generateApi } from './api/generate';
import { musicApi } from './api/music';
import { historyApi } from './api/history';

const routes = new Hono();

routes.route('/api/lyrics', lyricsApi);
routes.route('/api/generate', generateApi);
routes.route('/api/music', musicApi);
routes.route('/api/history', historyApi);

export { routes };