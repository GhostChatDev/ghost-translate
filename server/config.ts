import { DEFAULT_MAX_TEXT_LENGTH, MAX_TEXT_LENGTH_CEILING } from '../shared/validation.js';

export type ProviderName = 'deepl' | 'stub';

export interface ServerConfig {
  port: number;
  provider: ProviderName;
  deeplApiKey: string;
  deeplApiUrl: string;
  maxTextLength: number;
  timeoutMs: number;
}

function readProvider(raw: string | undefined): ProviderName {
  return raw?.trim().toLowerCase() === 'stub' ? 'stub' : 'deepl';
}

function readInt(raw: string | undefined, fallback: number, min: number, max: number): number {
  const parsed = Number.parseInt(raw ?? '', 10);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.min(Math.max(parsed, min), max);
}

/**
 * Read configuration from the environment. The DeepL endpoint follows the
 * key: Free-plan keys end in ":fx" and only work on api-free.deepl.com.
 */
export function readConfig(env: NodeJS.ProcessEnv = process.env): ServerConfig {
  const deeplApiKey = (env.DEEPL_API_KEY ?? '').trim();
  const explicitUrl = (env.DEEPL_API_URL ?? '').trim().replace(/\/+$/, '');
  const deeplApiUrl =
    explicitUrl || (deeplApiKey.endsWith(':fx') ? 'https://api-free.deepl.com' : 'https://api.deepl.com');

  return {
    port: readInt(env.PORT, 3000, 1, 65535),
    provider: readProvider(env.TRANSLATION_PROVIDER),
    deeplApiKey,
    deeplApiUrl,
    maxTextLength: readInt(env.MAX_TEXT_LENGTH, DEFAULT_MAX_TEXT_LENGTH, 50, MAX_TEXT_LENGTH_CEILING),
    timeoutMs: readInt(env.TRANSLATION_TIMEOUT_MS, 15000, 1000, 60000),
  };
}

/** A key that was left as the placeholder counts as missing. */
export function isConfiguredKey(key: string): boolean {
  return key.length > 0 && key !== 'YOUR_DEEPL_API_KEY';
}

/** Which provider will really run, after checking the key. */
export function activeProvider(config: ServerConfig): ProviderName | 'unconfigured' {
  if (config.provider === 'stub') return 'stub';
  return isConfiguredKey(config.deeplApiKey) ? 'deepl' : 'unconfigured';
}
