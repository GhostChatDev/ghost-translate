import type { Language } from './api';

const REGIONS: Record<string, string> = {
  AR: '🇸🇦', BG: '🇧🇬', CS: '🇨🇿', DA: '🇩🇰', DE: '🇩🇪', EL: '🇬🇷',
  EN: '🇬🇧', 'EN-GB': '🇬🇧', 'EN-US': '🇺🇸', ES: '🇪🇸', ET: '🇪🇪', FI: '🇫🇮',
  FR: '🇫🇷', HE: '🇮🇱', HU: '🇭🇺', ID: '🇮🇩', IT: '🇮🇹', JA: '🇯🇵', KO: '🇰🇷',
  LT: '🇱🇹', LV: '🇱🇻', NB: '🇳🇴', NL: '🇳🇱', PL: '🇵🇱', PT: '🇵🇹', RO: '🇷🇴',
  RU: '🇷🇺', SK: '🇸🇰', SL: '🇸🇮', SV: '🇸🇪', TR: '🇹🇷', UK: '🇺🇦', ZH: '🇨🇳',
};

const REGION_NAMES: Record<string, string> = {
  EN: 'United Kingdom', 'EN-GB': 'United Kingdom', 'EN-US': 'United States',
  FR: 'France', ES: 'Spain', DE: 'Germany', PT: 'Portugal', ZH: 'China', AR: 'Arabic',
};

export function flagFor(code: string): string {
  return REGIONS[code] ?? '🌐';
}

export function regionFor(code: string): string {
  return REGION_NAMES[code] ?? 'Global';
}

export function speechLocale(code: string): string {
  const base = code.split('-')[0];
  const locales: Record<string, string> = { NB: 'nb-NO', ZH: 'zh-CN', HE: 'he-IL', EN: 'en-GB' };
  return locales[base] ?? `${base.toLowerCase()}-${base}`;
}

export function languageFor(languages: Language[], code: string): Language | undefined {
  return languages.find((language) => language.code === code || language.code === code.split('-')[0]);
}
