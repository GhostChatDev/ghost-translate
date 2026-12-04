/**
 * The boundary every translation provider sits behind.
 * Swapping DeepL for another service means adding a file here that
 * returns this shape — no route or client code changes.
 */
export interface TranslateInput {
  text: string;
  sourceLang: string;
  targetLang: string;
  signal?: AbortSignal;
}

export interface TranslateOutput {
  translation: string;
  /** The language the provider actually detected/translated from, if it says. */
  detectedSourceLang?: string;
}

export type ProviderErrorKind =
  | 'unconfigured'
  | 'auth'
  | 'quota'
  | 'rate-limit'
  | 'timeout'
  | 'bad-response'
  | 'network';

/** An error we can show to a person without leaking provider internals. */
export class ProviderError extends Error {
  readonly kind: ProviderErrorKind;

  constructor(kind: ProviderErrorKind, message: string) {
    super(message);
    this.name = 'ProviderError';
    this.kind = kind;
  }
}

export interface TranslationProvider {
  /** Short identifier shown in health output and the UI notice. */
  readonly name: string;
  /** True when this provider really translates text. */
  readonly live: boolean;
  translate(input: TranslateInput): Promise<TranslateOutput>;
}
