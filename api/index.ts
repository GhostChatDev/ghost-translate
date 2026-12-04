import { createApp } from '../server/app.js';
import { readConfig } from '../server/config.js';

/**
 * Vercel Serverless Function entrypoint for the Express server.
 * Reads DEEPL_API_KEY, TRANSLATION_PROVIDER, DEEPL_API_URL,
 * MAX_TEXT_LENGTH, and TRANSLATION_TIMEOUT_MS on the server only.
 */
const app = createApp({
  config: readConfig(process.env),
});

export default app;
