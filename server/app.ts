import express, { type Express, type Request, type Response, type NextFunction } from 'express';
import rateLimit from 'express-rate-limit';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { LANGUAGES } from '../shared/languages.js';
import { validateTranslateRequest } from '../shared/validation.js';
import { activeProvider, isConfiguredKey, type ServerConfig } from './config.js';
import { createDeepLProvider } from './providers/deepl.js';
import { ProviderError, type TranslationProvider } from './providers/types.js';

export interface AppOptions {
  config: ServerConfig;
  /** Inject a provider (tests use the stub and deliberate failures). */
  provider?: TranslationProvider;
  /** Serve the built client from this folder, if it exists. */
  staticDir?: string;
}

const defaultStaticDir = (() => {
  try {
    return path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist');
  } catch {
    return path.resolve(process.cwd(), 'dist');
  }
})();

function resolveProvider(config: ServerConfig, injected?: TranslationProvider): TranslationProvider | null {
  if (injected) return injected;
  const active = activeProvider(config);
  if (active === 'unconfigured') return null;
  if (active === 'stub') {
    return { name: 'stub', live: false, translate: async ({ text, targetLang }) => ({
      translation: `[stub ${targetLang}] ${text}`,
    }) };
  }
  return createDeepLProvider({
    apiKey: config.deeplApiKey,
    apiUrl: config.deeplApiUrl,
    timeoutMs: config.timeoutMs,
  });
}

/** Map a provider failure to a safe status and message. Never leak the key. */
function providerFailure(error: unknown): { status: number; code: string; message: string } {
  if (error instanceof ProviderError) {
    switch (error.kind) {
      case 'auth':
        return {
          status: 502,
          code: 'provider_auth',
          message: 'The translation service rejected the server key. Check DEEPL_API_KEY.',
        };
      case 'quota':
        return {
          status: 502,
          code: 'provider_quota',
          message: 'The translation service quota is used up. Check your DeepL plan.',
        };
      case 'rate-limit':
        return {
          status: 429,
          code: 'provider_rate_limit',
          message: 'The translation service is busy. Please try again in a moment.',
        };
      case 'timeout':
        return {
          status: 504,
          code: 'provider_timeout',
          message: 'The translation service took too long. Please try again.',
        };
      case 'bad-response':
        return {
          status: 502,
          code: 'provider_error',
          message: 'The translation service could not translate this text. Try shorter text.',
        };
      case 'network':
        return {
          status: 502,
          code: 'provider_unreachable',
          message: 'The server could not reach the translation service.',
        };
      default:
        return { status: 500, code: 'provider_error', message: 'Translation failed.' };
    }
  }
  return { status: 500, code: 'server_error', message: 'Translation failed.' };
}

export function createApp(options: AppOptions): Express {
  const { config } = options;
  const app = express();
  const provider = resolveProvider(config, options.provider);
  const staticDir = options.staticDir ?? defaultStaticDir;

  app.disable('x-powered-by');
  app.use(express.json({ limit: '32kb' }));

  // Basic rate limiting: 30 translations a minute per address is plenty for one
  // person and stops a runaway loop from spending the provider quota.
  const translateLimiter = rateLimit({
    windowMs: 60_000,
    limit: 30,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { code: 'rate_limited', message: 'Too many translations. Please wait a minute.' },
  });

  app.get('/api/health', (_req: Request, res: Response) => {
    const active = options.provider ? options.provider.name : activeProvider(config);
    res.json({
      ok: true,
      provider: active,
      live: active === 'deepl',
      maxTextLength: config.maxTextLength,
      languageCount: LANGUAGES.length,
    });
  });

  app.get('/api/languages', (_req: Request, res: Response) => {
    res.json({ languages: LANGUAGES, maxTextLength: config.maxTextLength });
  });

  app.post('/api/translate', translateLimiter, async (req: Request, res: Response) => {
    if (!provider) {
      res.status(503).json({
        code: 'provider_unconfigured',
        message:
          'Translation is not set up on the server yet. Add DEEPL_API_KEY to your .env file (see .env.example) and restart.',
      });
      return;
    }

    const validation = validateTranslateRequest(req.body, config.maxTextLength);
    if (!validation.ok) {
      res.status(400).json({ code: 'invalid_request', field: validation.field, message: validation.error });
      return;
    }

    const { text, sourceLang, targetLang } = validation.value;
    try {
      const output = await provider.translate({ text, sourceLang, targetLang });
      res.json({
        translation: output.translation,
        sourceLang,
        targetLang,
        detectedSourceLang: output.detectedSourceLang,
        provider: provider.name,
        live: provider.live,
        characters: text.length,
      });
    } catch (error) {
      const failure = providerFailure(error);
      // Log the kind only — never the text the person typed.
      console.error(`[ghost-translate] provider failure: ${failure.code}`);
      res.status(failure.status).json({ code: failure.code, message: failure.message });
    }
  });

  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ code: 'not_found', message: 'Unknown API route.' });
  });

  if (existsSync(staticDir)) {
    app.use(express.static(staticDir, { index: 'index.html' }));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(staticDir, 'index.html'));
    });
  } else {
    app.get('/', (_req: Request, res: Response) => {
      res
        .status(503)
        .type('text')
        .send('The app has not been built yet. Run "npm run build" and then "npm start".');
    });
  }

  app.use((error: unknown, _req: Request, res: Response, _next: NextFunction) => {
    const status = typeof error === 'object' && error !== null && 'status' in error ? Number((error as { status?: number }).status ?? 500) : 500;
    if (status === 413) {
      res.status(413).json({ code: 'too_large', message: 'That request was too large. Keep text under the limit.' });
      return;
    }
    if (status === 400) {
      res.status(400).json({ code: 'invalid_request', message: 'The request could not be read.' });
      return;
    }
    res.status(500).json({ code: 'server_error', message: 'Something went wrong on the server.' });
  });

  return app;
}

export { isConfiguredKey };
