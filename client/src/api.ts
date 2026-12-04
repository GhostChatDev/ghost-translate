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
  /** Alias used by the conversation card. */
  text: string;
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
  /** False when the server has no provider key: the UI explains it honestly. */
  configured: boolean;
}

/** Offline fallback limit; the server sends the real one. */
export const FALLBACK_MAX_TEXT_LENGTH = 1000;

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

async function readBody(response: Response): Promise<Record<string, unknown>> {
  try {
    const parsed: unknown = await response.json();
    return typeof parsed === 'object' && parsed !== null ? (parsed as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

function stringField(body: Record<string, unknown>, key: string): string | undefined {
  const value = body[key];
  return typeof value === 'string' && value.length > 0 ? value : undefined;
}

async function request(path: string, init?: RequestInit): Promise<Record<string, unknown>> {
  let response: Response;
  try {
    response = await fetch(path, init);
  } catch {
    throw new ApiError(0, 'offline', 'Could not reach the Ghost Translate server. Check your connection.');
  }
  const body = await readBody(response);
  if (!response.ok) {
    throw new ApiError(
      response.status,
      stringField(body, 'code') ?? 'error',
      stringField(body, 'message') ?? 'Something went wrong. Please try again.',
    );
  }
  return body;
}

export async function fetchLanguages(): Promise<{ languages: Language[]; maxTextLength: number }> {
  const body = await request('/api/languages');
  const raw = Array.isArray(body.languages) ? body.languages : [];
  const languages = raw.filter(
    (item): item is Language =>
      typeof item === 'object' &&
      item !== null &&
      typeof (item as Language).code === 'string' &&
      typeof (item as Language).label === 'string' &&
      typeof (item as Language).native === 'string',
  );
  const max = body.maxTextLength;
  return {
    languages,
    maxTextLength: typeof max === 'number' && max > 0 ? max : FALLBACK_MAX_TEXT_LENGTH,
  };
}

export async function fetchHealth(): Promise<HealthInfo> {
  const body = await request('/api/health');
  const max = body.maxTextLength;
  return {
    ok: body.ok === true,
    provider: stringField(body, 'provider') ?? 'unknown',
    live: body.live === true,
    maxTextLength: typeof max === 'number' && max > 0 ? max : FALLBACK_MAX_TEXT_LENGTH,
    languageCount: typeof body.languageCount === 'number' ? body.languageCount : 0,
    configured: typeof body.configured === 'boolean' ? body.configured : body.live === true,
  };
}

export async function translate(input: {
  text: string;
  sourceLang: string;
  targetLang: string;
  signal?: AbortSignal;
}): Promise<TranslateResult> {
  const body = await request('/api/translate', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    // signal: a second tap or "Stop listening" can cancel a slow request.
    signal: input.signal,
    body: JSON.stringify({
      text: input.text,
      sourceLang: input.sourceLang,
      targetLang: input.targetLang,
    }),
  });
  const translation = stringField(body, 'translation');
  if (!translation) {
    throw new ApiError(502, 'empty_response', 'The translation service returned nothing. Please try again.');
  }
  return {
    translation,
    text: translation,
    sourceLang: stringField(body, 'sourceLang') ?? input.sourceLang,
    targetLang: stringField(body, 'targetLang') ?? input.targetLang,
    detectedSourceLang: stringField(body, 'detectedSourceLang'),
    provider: stringField(body, 'provider') ?? 'unknown',
    live: body.live === true,
    characters: typeof body.characters === 'number' ? body.characters : input.text.length,
  };
}
