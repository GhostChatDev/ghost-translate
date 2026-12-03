import { targetCodeFor } from '../../shared/languages.js';
import {
  ProviderError,
  type TranslateInput,
  type TranslateOutput,
  type TranslationProvider,
} from './types.js';

export interface DeepLProviderOptions {
  apiKey: string;
  /** Base URL, e.g. https://api-free.deepl.com */
  apiUrl: string;
  timeoutMs: number;
}

interface DeepLResponse {
  translations?: Array<{ detected_source_language?: string; text?: string }>;
}

/**
 * DeepL text API adapter (https://developers.deepl.com/docs).
 * The key stays on the server: this module is never bundled into the browser.
 */
export function createDeepLProvider(options: DeepLProviderOptions): TranslationProvider {
  return {
    name: 'deepl',
    live: true,

    async translate({ text, sourceLang, targetLang, signal }: TranslateInput): Promise<TranslateOutput> {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), options.timeoutMs);
      // Caller cancellation (client hung up) also stops the provider request.
      const onCallerAbort = () => controller.abort();
      signal?.addEventListener('abort', onCallerAbort, { once: true });

      try {
        const response = await fetch(`${options.apiUrl}/v2/translate`, {
          method: 'POST',
          headers: {
            Authorization: `DeepL-Auth-Key ${options.apiKey}`,
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            text: [text],
            source_lang: sourceLang,
            target_lang: targetCodeFor(targetLang),
          }),
          signal: controller.signal,
        });

        if (response.status === 401 || response.status === 403) {
          throw new ProviderError('auth', 'The translation service rejected the API key.');
        }
        if (response.status === 456) {
          throw new ProviderError('quota', 'The translation service quota is used up.');
        }
        if (response.status === 429) {
          throw new ProviderError('rate-limit', 'The translation service is receiving too many requests.');
        }
        if (!response.ok) {
          throw new ProviderError('bad-response', 'The translation service could not translate this text.');
        }

        const data = (await response.json()) as DeepLResponse;
        const first = data.translations?.[0];
        if (!first?.text) {
          throw new ProviderError('bad-response', 'The translation service returned nothing.');
        }
        return {
          translation: first.text,
          detectedSourceLang: first.detected_source_language,
        };
      } catch (error) {
        if (error instanceof ProviderError) throw error;
        const aborted =
          error instanceof Error && (error.name === 'AbortError' || (error as { code?: string }).code === 'ABORT_ERR');
        if (aborted) {
          throw new ProviderError('timeout', 'The translation service took too long to answer.');
        }
        throw new ProviderError('network', 'Could not reach the translation service.');
      } finally {
        clearTimeout(timer);
        signal?.removeEventListener('abort', onCallerAbort);
      }
    },
  };
}
