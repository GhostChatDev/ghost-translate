/**
 * The languages Ghost Translate offers.
 *
 * This list mirrors what the initial provider (DeepL) documents for its text
 * API. English is offered once as a source (EN) and as two targets
 * (EN-GB, EN-US), which is how DeepL names them. When you plug in another
 * provider, edit this file so the list matches that provider's capability.
 */
export interface Language {
  /** Code sent to the provider and stored in history. */
  code: string;
  /** English name shown in the selectors. */
  label: string;
  /** Native name, shown as secondary text. */
  native: string;
  /** Target code used instead of the source code (DeepL's EN-GB / EN-US). */
  targetCode?: string;
}

export const LANGUAGES: Language[] = [
  { code: 'AR', label: 'Arabic', native: 'العربية' },
  { code: 'BG', label: 'Bulgarian', native: 'български' },
  { code: 'CS', label: 'Czech', native: 'čeština' },
  { code: 'DA', label: 'Danish', native: 'dansk' },
  { code: 'DE', label: 'German', native: 'Deutsch' },
  { code: 'EL', label: 'Greek', native: 'ελληνικά' },
  { code: 'EN', label: 'English', native: 'English', targetCode: 'EN-US' },
  { code: 'ES', label: 'Spanish', native: 'español' },
  { code: 'ET', label: 'Estonian', native: 'eesti' },
  { code: 'FI', label: 'Finnish', native: 'suomi' },
  { code: 'FR', label: 'French', native: 'français' },
  { code: 'HE', label: 'Hebrew', native: 'עברית' },
  { code: 'HU', label: 'Hungarian', native: 'magyar' },
  { code: 'ID', label: 'Indonesian', native: 'Bahasa Indonesia' },
  { code: 'IT', label: 'Italian', native: 'italiano' },
  { code: 'JA', label: 'Japanese', native: '日本語' },
  { code: 'KO', label: 'Korean', native: '한국어' },
  { code: 'LT', label: 'Lithuanian', native: 'lietuvių' },
  { code: 'LV', label: 'Latvian', native: 'latviešu' },
  { code: 'NB', label: 'Norwegian', native: 'norsk bokmål' },
  { code: 'NL', label: 'Dutch', native: 'Nederlands' },
  { code: 'PL', label: 'Polish', native: 'polski' },
  { code: 'PT', label: 'Portuguese', native: 'português' },
  { code: 'RO', label: 'Romanian', native: 'română' },
  { code: 'RU', label: 'Russian', native: 'русский' },
  { code: 'SK', label: 'Slovak', native: 'slovenčina' },
  { code: 'SL', label: 'Slovenian', native: 'slovenščina' },
  { code: 'SV', label: 'Swedish', native: 'svenska' },
  { code: 'TR', label: 'Turkish', native: 'Türkçe' },
  { code: 'UK', label: 'Ukrainian', native: 'українська' },
  { code: 'ZH', label: 'Chinese', native: '中文' },
];

const BY_CODE = new Map(LANGUAGES.map((l) => [l.code, l]));

export function isLanguageCode(value: unknown): value is string {
  return typeof value === 'string' && BY_CODE.has(value);
}

export function languageByCode(code: string): Language | undefined {
  return BY_CODE.get(code);
}

export function languageLabel(code: string): string {
  return BY_CODE.get(code)?.label ?? code;
}

/** The code to send to a provider as the target language. */
export function targetCodeFor(code: string): string {
  return BY_CODE.get(code)?.targetCode ?? code;
}
