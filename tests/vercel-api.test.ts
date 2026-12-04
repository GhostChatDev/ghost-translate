import request from 'supertest';
import { describe, expect, it } from 'vitest';

import healthApp from '../api/health.js';
import indexApp from '../api/index.js';
import languagesApp from '../api/languages.js';
import translateApp from '../api/translate.js';

describe('Vercel serverless API functions in api/', () => {
  it('exports the shared Express app from api/index, api/health, api/languages, and api/translate', () => {
    expect(typeof indexApp).toBe('function');
    expect(healthApp).toBe(indexApp);
    expect(languagesApp).toBe(indexApp);
    expect(translateApp).toBe(indexApp);
  });

  it('serves /api/health without leaking DEEPL_API_KEY', async () => {
    const res = await request(healthApp).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
    expect(res.body).not.toHaveProperty('deeplApiKey');
    expect(JSON.stringify(res.body)).not.toContain('DEEPL_API_KEY');
  });

  it('serves /api/languages with the supported language list', async () => {
    const res = await request(languagesApp).get('/api/languages');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.languages)).toBe(true);
    expect(res.body.languages.length).toBeGreaterThan(0);
  });

  it('handles /api/translate cleanly when DEEPL_API_KEY is missing or stubbed', async () => {
    const res = await request(translateApp)
      .post('/api/translate')
      .send({ text: 'Hello world', sourceLang: 'EN', targetLang: 'FR' });
    expect([200, 503]).toContain(res.status);
  });
});
