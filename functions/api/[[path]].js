// Cloudflare Pages runs this for every /api/* address. The code lives in src/worker.js.
import worker from '../../src/worker.js';
export const onRequest = ({ request, env }) => worker.fetch(request, env);
