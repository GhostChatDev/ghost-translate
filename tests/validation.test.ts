import { describe, expect, it } from 'vitest';

import { LANGUAGES, isLanguageCode, languageByCode, languageLabel, targetCodeFor } from '../shared/languages.js';
import {
  isSameLanguage,
  normalizeText,
  validateTranslateRequest,
} from '../shared/validation.js';

describe('normalizeText', () => {
  it('trims the edges and turns Windows line endings into plain newlines', () => {
    expect(normalizeText('  Bonjour\r\nle monde \r\n')).toBe('Bonjour\nle monde');
  });
});

describe('isSameLanguage', () => {
  it('ignores case and surrounding spaces', () => {
    expect(isSameLanguage(' fr ', 'FR')).toBe(true);
  });

  it('keeps a regional target separate from its base language', () => {
    // EN as source and EN-US as target is a real request (British to American).
    expect(isSameLanguage('EN', 'EN-US')).toBe(false);
  });
});

describe('validateTranslateRequest', () => {
  it('accepts a plain English to French request and returns the cleaned text', () => {
    const result = validateTranslateRequest({ text: '  Hello there \n', sourceLang: 'en', targetLang: 'fr' });
    expect(result).toEqual({ ok: true, value: { text: 'Hello there', sourceLang: 'EN', targetLang: 'FR' } });
  });

  it('rejects a body that is not an object', () => {
    const result = validateTranslateRequest('hello');
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.field).toBe('text');
  });

  it('rejects empty or whitespace-only text', () => {
    const result = validateTranslateRequest({ text: '   \n ', sourceLang: 'EN', targetLang: 'FR' });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toBe('Enter some text to translate.');
  });

  it('rejects text over the limit and says how long it is', () => {
    const result = validateTranslateRequest({ text: 'a'.repeat(11), sourceLang: 'EN', targetLang: 'FR' }, 10);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.field).toBe('text');
      expect(result.error).toBe('Text is 11 characters. The limit is 10.');
    }
  });

  it('rejects a language the provider does not offer', () => {
    const result = validateTranslateRequest({ text: 'Hello', sourceLang: 'XX', targetLang: 'FR' });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.field).toBe('sourceLang');
  });

  it('rejects the same language twice and names the target field', () => {
    const result = validateTranslateRequest({ text: 'Hello', sourceLang: 'FR', targetLang: 'fr' });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.field).toBe('targetLang');
  });
});

describe('the language list', () => {
  it('has a unique code, an English name and a native name for every entry', () => {
    const codes = new Set<string>();
    for (const language of LANGUAGES) {
      expect(language.code).toMatch(/^[A-Z]{2}(-[A-Z]{2})?$/);
      expect(language.label.length).toBeGreaterThan(0);
      expect(language.native.length).toBeGreaterThan(0);
      expect(codes.has(language.code)).toBe(false);
      codes.add(language.code);
    }
  });

  it('offers English as a source with EN-US as its target code', () => {
    expect(targetCodeFor('EN')).toBe('EN-US');
    expect(targetCodeFor('FR')).toBe('FR');
  });

  it('knows its own codes and nothing else', () => {
    expect(isLanguageCode('FR')).toBe(true);
    expect(isLanguageCode('fr')).toBe(false);
    expect(isLanguageCode('XX')).toBe(false);
    expect(isLanguageCode(42)).toBe(false);
  });

  it('looks a language up by code and falls back to the code itself', () => {
    expect(languageByCode('JA')?.label).toBe('Japanese');
    expect(languageLabel('JA')).toBe('Japanese');
    expect(languageLabel('XX')).toBe('XX');
  });
});
