import { isLanguageCode } from './languages.js';

/** Default per-request character limit (DeepL counts characters the same way). */
export const DEFAULT_MAX_TEXT_LENGTH = 1000;
export const MAX_TEXT_LENGTH_CEILING = 5000;

export type TranslateField = 'text' | 'sourceLang' | 'targetLang';

export interface ValidTranslateRequest {
  text: string;
  sourceLang: string;
  targetLang: string;
}

export type ValidationResult =
  | { ok: true; value: ValidTranslateRequest }
  | { ok: false; field: TranslateField; error: string };

/** Collapse runs of whitespace the way the provider would see them, and trim. */
export function normalizeText(raw: string): string {
  return raw.replace(/\r\n?/g, '\n').trim();
}

export function isSameLanguage(sourceLang: string, targetLang: string): boolean {
  return sourceLang.trim().toUpperCase() === targetLang.trim().toUpperCase();
}

/**
 * Validate a translation request against the language list and the limit.
 * Pure: no fetching, no environment, so it is easy to unit test.
 */
export function validateTranslateRequest(
  input: unknown,
  maxTextLength: number = DEFAULT_MAX_TEXT_LENGTH,
): ValidationResult {
  if (typeof input !== 'object' || input === null) {
    return { ok: false, field: 'text', error: 'Send a JSON body with text, sourceLang and targetLang.' };
  }
  const body = input as Record<string, unknown>;

  if (typeof body.text !== 'string') {
    return { ok: false, field: 'text', error: 'Text must be a string.' };
  }
  const text = normalizeText(body.text);
  if (text.length === 0) {
    return { ok: false, field: 'text', error: 'Enter some text to translate.' };
  }
  if (text.length > maxTextLength) {
    return {
      ok: false,
      field: 'text',
      error: `Text is ${text.length} characters. The limit is ${maxTextLength}.`,
    };
  }

  const sourceLang = typeof body.sourceLang === 'string' ? body.sourceLang.toUpperCase() : '';
  const targetLang = typeof body.targetLang === 'string' ? body.targetLang.toUpperCase() : '';

  if (!isLanguageCode(sourceLang)) {
    return { ok: false, field: 'sourceLang', error: 'Choose a supported source language.' };
  }
  if (!isLanguageCode(targetLang)) {
    return { ok: false, field: 'targetLang', error: 'Choose a supported target language.' };
  }
  if (isSameLanguage(sourceLang, targetLang)) {
    return {
      ok: false,
      field: 'targetLang',
      error: 'Source and target languages must be different.',
    };
  }

  // English is English whichever region: EN-GB as source for an EN-US target is
  // a real request (British spelling to American), so it is allowed on purpose.

  return { ok: true, value: { text, sourceLang, targetLang } };
}
