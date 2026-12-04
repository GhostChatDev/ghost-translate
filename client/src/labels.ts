import type { Language } from './api';

/** English name for a language code, falling back to the code itself. */
export function labelFor(languages: Language[], code: string): string {
  return languages.find((item) => item.code === code)?.label ?? code;
}
