/**
 * Everything the client knows about the server API lives here.
 * The provider key stays on the server: this file only ever sends text.
 */

export interface Language {
  code: string;
  label: string;
  native: string;
  targetCode?: string;
}

export interface TranslateResult {
  translation: string;
  sourceLang: string;
  targetLang: string;
  detectedSourceLang?: string;
  provider: string;
  live: boolean;
  characters: number;
}

export interface HealthInfo {
  ok: boolean;
  provider: string;
  live: boolean;
  maxTextLength: number;
  languageCount: number;
}

/** An error with a message that is safe to show to the person. */
export class ApiError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

async function readJson(response: Response): Promise<Record<string, unknown>> {
  try {
    return (await response.json()) as Record<string, unknown>;
  } catch {
    return {};
  }
}

function toApiError(response: Response, body: Record<string, unknown>): ApiError {
  const message =
    typeof body.message === 'string' && body.message.length > 0
      ? body.message
      : response.status === 429
        ? 'Too many translations. Wait a minute and try again.'
        : 'The translation service is not available right now.';
  const code = typeof body.code === 'string' ? body.code : `http_${response.status}`;
  return new ApiError(response.status, code, message);
}

export async function getLanguages(signal?: AbortSignal): Promise<{ languages: Language[]; maxTextLength: number }> {
  const response = await fetch('/api/languages', { signal });
  const body = await readJson(response);
  if (!response.ok) throw toApiError(response, body);
  return {
    languages: Array.isArray(body.languages) ? (body.languages as Language[]) : [],
    maxTextLength: typeof body.maxTextLength === 'number' ? body.maxTextLength : 1000,
  };
}

export async function getHealth(signal?: AbortSignal): Promise<HealthInfo> {
  const response = await fetch('/api/health', { signal });
  const body = await readJson(response);
  if (!response.ok) throw toApiError(response, body);
  return {
    ok: body.ok === true,
    provider: typeof body.provider === 'string' ? body.provider : 'unknown',
    live: body.live === true,
    maxTextLength: typeof body.maxTextLength === 'number' ? body.maxTextLength : 1000,
    languageCount: typeof body.languageCount === 'number' ? body.languageCount : 0,
  };
}

export async function translateRequest(
  input: { text: string; sourceLang: string; targetLang: string },
  signal?: AbortSignal,
): Promise<TranslateResult> {
  const response = await fetch('/api/translate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
    signal,
  });
  const body = await readJson(response);
  if (!response.ok) throw toApiError(response, body);
  if (typeof body.translation !== 'string') {
    throw new ApiError(502, 'provider_error', 'The translation service sent an empty answer. Nothing was saved.');
  }
  return {
    translation: body.translation,
    sourceLang: typeof body.sourceLang === 'string' ? body.sourceLang : input.sourceLang,
    targetLang: typeof body.targetLang === 'string' ? body.targetLang : input.targetLang,
    detectedSourceLang: typeof body.detectedSourceLang === 'string' ? body.detectedSourceLang : undefined,
    provider: typeof body.provider === 'string' ? body.provider : 'unknown',
    live: body.live === true,
    characters: typeof body.characters === 'number' ? body.characters : input.text.length,
  };
}
