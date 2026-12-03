import { languageLabel } from '../../shared/languages.js';
import { ProviderError, type TranslateInput, type TranslateOutput, type TranslationProvider } from './types.js';

/**
 * A controlled stub for automated tests and for looking at the interface with
 * no API key. It never pretends to be a real translation: every output is
 * clearly marked, and the API reports provider "stub" so the UI says so too.
 */
export function createStubProvider(
  options: { delayMs?: number; failWith?: 'auth' | 'quota' | 'timeout' | 'network' } = {},
): TranslationProvider {
  return {
    name: 'stub',
    live: false,
    async translate({ text, targetLang }: TranslateInput): Promise<TranslateOutput> {
      if (options.delayMs) {
        await new Promise((resolve) => setTimeout(resolve, options.delayMs));
      }
      if (options.failWith) {
        throw new ProviderError(options.failWith, `Stub provider failure: ${options.failWith}`);
      }
      const label = languageLabel(targetLang);
      return { translation: `[stub ${label}] ${text}` };
    },
  };
}
