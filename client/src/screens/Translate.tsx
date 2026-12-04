import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ApiError,
  translate,
  type Language,
  type TranslateResult,
} from '../api';
import type { Draft } from '../App';
import { labelFor } from '../labels';
import { Orb, type OrbState } from '../components/Orb';
import { Notice } from '../components/Notice';
import {
  CheckIcon,
  ClearIcon,
  CopyIcon,
  MicIcon,
  SpeakerIcon,
  StopIcon,
  SwapIcon,
} from '../components/icons';
import {
  speak,
  speechInputSupported,
  speechOutputSupported,
  startListening,
  stopSpeaking,
  type ListeningHandles,
} from '../speech';

/** The language code the browser's voice and microphone understand. */
function voiceCode(languages: Language[], code: string): string {
  const match = languages.find((item) => item.code === code);
  return match?.targetCode ?? match?.code ?? code;
}

function copyText(text: string): Promise<void> {
  if (navigator.clipboard?.writeText) return navigator.clipboard.writeText(text);
  return Promise.reject(new Error('copy-unavailable'));
}

export function TranslateScreen({
  languages,
  maxTextLength,
  draft,
  onDraftChange,
  onTranslated,
}: {
  languages: Language[];
  maxTextLength: number;
  draft: Draft;
  onDraftChange: (patch: Partial<Draft>) => void;
  onTranslated: (result: TranslateResult, sentText: string) => void;
}) {
  const [result, setResult] = useState<TranslateResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [listening, setListening] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const listenRef = useRef<ListeningHandles | null>(null);
  const typedBeforeListening = useRef('');

  const canMic = speechInputSupported();
  const canSpeak = speechOutputSupported();
  const overLimit = draft.text.length > maxTextLength;
  const canTranslate = draft.text.trim().length > 0 && !overLimit && !busy;
  const sameLang = draft.sourceLang === draft.targetLang;

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      listenRef.current?.stop();
      stopSpeaking();
    };
  }, []);

  const runTranslate = useCallback(async () => {
    const text = draft.text.trim();
    if (!text || busy) return;
    if (draft.text.length > maxTextLength) {
      setError(`That is ${draft.text.length} characters. The limit is ${maxTextLength}.`);
      return;
    }
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setBusy(true);
    setError(null);
    setCopied(false);
    try {
      const next = await translate({
        text: draft.text,
        sourceLang: draft.sourceLang,
        targetLang: draft.targetLang,
        signal: controller.signal,
      });
      setResult(next);
      onTranslated(next, draft.text);
      stopSpeaking();
      setSpeaking(false);
      if (canSpeak) {
        // Read the result aloud straight away: the main journey is listen.
        setSpeaking(true);
        speak(next.translation, voiceCode(languages, next.targetLang))
          .catch(() => undefined)
          .finally(() => setSpeaking(false));
      }
    } catch (caught) {
      if (controller.signal.aborted) return;
      setError(
        caught instanceof ApiError
          ? caught.message
          : 'The translation did not come back. Please try again.',
      );
    } finally {
      if (abortRef.current === controller) abortRef.current = null;
      setBusy(false);
    }
  }, [busy, canSpeak, draft.sourceLang, draft.targetLang, draft.text, languages, maxTextLength, onTranslated]);

  const stopRequest = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setBusy(false);
  }, []);

  const handleSwap = useCallback(() => {
    setResult(null);
    setError(null);
    onDraftChange({
      sourceLang: draft.targetLang,
      targetLang: draft.sourceLang,
      text: result ? result.translation : draft.text,
    });
  }, [draft.sourceLang, draft.targetLang, draft.text, onDraftChange, result]);

  const handleMic = useCallback(() => {
    if (listening) {
      listenRef.current?.stop();
      listenRef.current = null;
      setListening(false);
      return;
    }
    typedBeforeListening.current = draft.text ? `${draft.text.trim()} ` : '';
    setError(null);
    setNotice(null);
    const handles = startListening({
      lang: voiceCode(languages, draft.sourceLang),
      onTranscript(transcript, isFinal) {
        onDraftChange({ text: `${typedBeforeListening.current}${transcript}`.trimStart() });
        if (isFinal) setNotice('Heard. Tap Translate when you are ready.');
      },
      onError(message) {
        setError(message);
        setListening(false);
      },
      onEnd() {
        setListening(false);
        listenRef.current = null;
      },
    });
    if (handles) {
      listenRef.current = handles;
      setListening(true);
    }
  }, [draft.sourceLang, draft.text, languages, listening, onDraftChange]);

  const handleCopy = useCallback(() => {
    if (!result) return;
    copyText(result.translation)
      .then(() => {
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2000);
      })
      .catch(() => setError('This browser would not let the app copy. Select the text and copy it yourself.'));
  }, [result]);

  const handleSpeak = useCallback(() => {
    if (!result) return;
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
      return;
    }
    setSpeaking(true);
    speak(result.translation, voiceCode(languages, result.targetLang))
      .catch((caught: unknown) => {
        setError(caught instanceof Error ? caught.message : 'The voice is not available on this device.');
      })
      .finally(() => setSpeaking(false));
  }, [languages, result, speaking]);

  const orbState: OrbState = busy ? 'thinking' : error ? 'error' : result ? 'success' : 'idle';

  return (
    <div className="stack">
      <section className="card" aria-labelledby="translate-heading">
        <div className="orb-row">
          <Orb state={orbState} size="md" />
          <div>
            <h1 id="translate-heading" className="tagline">
              Translate
            </h1>
            <p className="small muted" style={{ margin: 0 }}>
              Type or speak, then read or listen.
            </p>
          </div>
        </div>

        <div className="langbar" style={{ marginTop: 'var(--space-6)' }}>
          <div className="lang-field lang-src">
            <label className="field-label" htmlFor="source-lang">
              From
            </label>
            <select
              id="source-lang"
              className="select"
              value={draft.sourceLang}
              onChange={(event) => onDraftChange({ sourceLang: event.target.value })}
            >
              {languages.map((language) => (
                <option key={language.code} value={language.code}>
                  {language.label}
                  {language.native && language.native !== language.label ? ` · ${language.native}` : ''}
                </option>
              ))}
            </select>
          </div>

          <div className="lang-field lang-swap">
            <button
              type="button"
              className="icon-btn icon-btn--swap"
              onClick={handleSwap}
              aria-label="Swap the two languages"
              title="Swap languages"
            >
              <SwapIcon width={18} height={18} />
            </button>
          </div>

          <div className="lang-field lang-dst">
            <label className="field-label" htmlFor="target-lang">
              To
            </label>
            <select
              id="target-lang"
              className="select"
              value={draft.targetLang}
              onChange={(event) => onDraftChange({ targetLang: event.target.value })}
            >
              {languages.map((language) => (
                <option key={language.code} value={language.code}>
                  {language.label}
                  {language.native && language.native !== language.label ? ` · ${language.native}` : ''}
                </option>
              ))}
            </select>
          </div>
        </div>

        {sameLang ? (
          <div style={{ marginTop: 'var(--space-4)' }}>
            <Notice tone="warn" title="Both sides are the same language.">
              Pick two different languages, or swap one of them.
            </Notice>
          </div>
        ) : null}

        <div className="field" style={{ marginTop: 'var(--space-4)' }}>
          <label className="field-label" htmlFor="source-text">
            Your text
          </label>
          <div className="textarea-wrap">
            <textarea
              id="source-text"
              className="textarea"
              value={draft.text}
              maxLength={maxTextLength + 200}
              placeholder="Write a sentence you want to understand…"
              onChange={(event) => {
                onDraftChange({ text: event.target.value });
                setCopied(false);
              }}
              onKeyDown={(event) => {
                if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
                  event.preventDefault();
                  void runTranslate();
                }
              }}
            />
            {draft.text ? (
              <button
                type="button"
                className="icon-btn icon-btn--clear"
                onClick={() => {
                  onDraftChange({ text: '' });
                  setResult(null);
                  setError(null);
                  setNotice(null);
                }}
                aria-label="Clear the text"
                title="Clear"
              >
                <ClearIcon width={18} height={18} />
              </button>
            ) : null}
          </div>
          <div className="row between">
            <span className={overLimit ? 'counter counter--over' : 'counter'}>
              {draft.text.length} / {maxTextLength}
            </span>
            <span className="counter">
              {labelFor(languages, draft.sourceLang)} → {labelFor(languages, draft.targetLang)}
            </span>
          </div>
        </div>

        <div className="row" style={{ marginTop: 'var(--space-4)', flexWrap: 'wrap' }}>
          {busy ? (
            <button type="button" className="btn btn--ghost" onClick={stopRequest}>
              <StopIcon width={18} height={18} /> Stop
            </button>
          ) : (
            <button
              type="button"
              className="btn btn--primary btn--wide"
              onClick={() => void runTranslate()}
              disabled={!canTranslate}
            >
              Translate
            </button>
          )}
          <button
            type="button"
            className={listening ? 'icon-btn icon-btn--stop' : 'icon-btn icon-btn--rec'}
            onClick={handleMic}
            aria-pressed={listening}
            aria-label={listening ? 'Stop listening' : 'Speak instead of typing'}
            title={canMic ? 'Speak instead of typing' : 'Speech input is not available in this browser'}
            disabled={!canMic}
          >
            {listening ? <StopIcon width={18} height={18} /> : <MicIcon width={18} height={18} />}
          </button>
        </div>

        {listening ? (
          <p className="small muted" style={{ marginTop: 'var(--space-2)' }}>
            Listening in {labelFor(languages, draft.sourceLang)}. Tap the stop button when you are done.
          </p>
        ) : null}
        {!canMic ? (
          <p className="small muted" style={{ marginTop: 'var(--space-2)' }}>
            This browser has no speech input. Typing works everywhere.
          </p>
        ) : null}
        {notice ? (
          <div style={{ marginTop: 'var(--space-3)' }}>
            <Notice tone="success">{notice}</Notice>
          </div>
        ) : null}
        {error ? (
          <div style={{ marginTop: 'var(--space-3)' }}>
            <Notice tone="error">{error}</Notice>
          </div>
        ) : null}
      </section>

      <section className="card" aria-labelledby="result-heading">
        <div className="result-head">
          <span className="eyebrow" id="result-heading">
            {result ? `${labelFor(languages, result.targetLang)}` : 'Translation'}
          </span>
          {result ? (
            <div className="row">
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                onClick={handleCopy}
                aria-label="Copy the translation"
              >
                {copied ? <CheckIcon width={16} height={16} /> : <CopyIcon width={16} height={16} />}
                {copied ? 'Copied' : 'Copy'}
              </button>
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                onClick={handleSpeak}
                disabled={!canSpeak}
                title={canSpeak ? 'Read the translation aloud' : 'Reading aloud is not available in this browser'}
                aria-label="Listen to the translation"
              >
                <SpeakerIcon width={16} height={16} />
                {speaking ? 'Stop' : 'Listen'}
              </button>
            </div>
          ) : null}
        </div>

        {busy ? (
          <div className="result result--empty">
            <Orb size="empty" state="thinking" />
            <p style={{ margin: 0 }}>Translating…</p>
          </div>
        ) : result ? (
          <div className="result">
            <p style={{ margin: 0 }}>{result.translation}</p>
            <p className="small muted" style={{ marginBottom: 0, marginTop: 'var(--space-3)' }}>
              {result.live
                ? `Translation by ${result.provider}.`
                : `Test mode (${result.provider}): results are not real translations.`}
            </p>
          </div>
        ) : (
          <div className="result result--empty">
            <Orb size="empty" />
            <p style={{ margin: 0 }}>The translation will show here.</p>
          </div>
        )}
      </section>
    </div>
  );
}
