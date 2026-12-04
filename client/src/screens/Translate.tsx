import { useEffect, useRef, useState } from 'react';
import type { HealthInfo, Language, TranslateResult } from '../api';
import { flagFor, languageFor, regionFor, speechLocale } from '../language';
import { QUICK_STARTERS } from '../phrasebook';
import { startListening, speak, stopSpeaking, type ListeningHandles } from '../speech';
import {
  BookIcon,
  CameraIcon,
  CheckIcon,
  ChevronIcon,
  ClearIcon,
  ClipboardIcon,
  CopyIcon,
  GlobeIcon,
  HistoryIcon,
  MicIcon,
  SpeakerIcon,
  StopIcon,
  SwapIcon,
  TypeIcon,
} from '../components/icons';

type Draft = { text: string; sourceLang: string; targetLang: string };
type Mode = 'voice' | 'text' | 'photo';

export function TranslateScreen({
  languages,
  health,
  draft,
  result,
  error,
  loading,
  onDraftChange,
  onTranslate,
  onClear,
  onOpenHistory,
  onOpenPhrasebook,
  onOpenCamera,
}: {
  languages: Language[];
  health: HealthInfo | null;
  draft: Draft;
  result: TranslateResult | null;
  error: string;
  loading: boolean;
  onDraftChange: (draft: Draft) => void;
  onTranslate: (text: string, source: string, target: string, autoDetect?: boolean) => Promise<void>;
  onClear: () => void;
  onOpenHistory: () => void;
  onOpenPhrasebook: () => void;
  onOpenCamera: () => void;
}) {
  const [mode, setMode] = useState<Mode>('voice');
  const [autoDetect, setAutoDetect] = useState(false);
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState<'source' | 'target' | ''>('');
  const [slow, setSlow] = useState(false);
  const [copied, setCopied] = useState(false);
  const [speechError, setSpeechError] = useState('');
  const microphone = useRef<ListeningHandles | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const maxLen = health?.maxTextLength ?? 1000;
  const source = languageFor(languages, draft.sourceLang);
  const target = languageFor(languages, draft.targetLang);
  const sourceLabel = autoDetect ? 'Auto-Detect' : source?.label ?? draft.sourceLang;
  const targetLabel = target?.label ?? draft.targetLang;

  useEffect(() => () => { microphone.current?.stop(); stopSpeaking(); }, []);

  function toggleMicrophone() {
    if (listening) {
      microphone.current?.stop();
      microphone.current = null;
      setListening(false);
      return;
    }
    setSpeechError('');
    setListening(true);
    microphone.current = startListening({
      lang: speechLocale(draft.sourceLang),
      onTranscript: (text) => onDraftChange({ ...draft, text: text.slice(0, maxLen) }),
      onError: (message) => { setSpeechError(message); setListening(false); },
      onEnd: () => setListening(false),
    });
  }

  async function listen(text: string, code: string, side: 'source' | 'target') {
    if (speaking === side) {
      stopSpeaking();
      setSpeaking('');
      return;
    }
    stopSpeaking();
    setSpeechError('');
    setSpeaking(side);
    try {
      await speak(text, speechLocale(code), slow ? 0.75 : 1);
    } catch (reason) {
      setSpeechError(reason instanceof Error ? reason.message : 'Reading aloud is unavailable.');
    } finally {
      setSpeaking('');
    }
  }

  async function pasteFromClipboard() {
    setSpeechError('');
    try {
      if (!navigator.clipboard?.readText) {
        setSpeechError('Paste is not supported in this browser. Tap the box and paste directly.');
        textareaRef.current?.focus();
        return;
      }
      const clip = (await navigator.clipboard.readText()).trim();
      if (!clip) {
        setSpeechError('Your clipboard is empty.');
        return;
      }
      onDraftChange({ ...draft, text: clip.slice(0, maxLen) });
    } catch {
      setSpeechError('Clipboard access was blocked. Tap the text box and paste directly.');
      textareaRef.current?.focus();
    }
  }

  async function copyTranslation() {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result.text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setSpeechError('Copy was blocked. Select the translation and copy it manually.');
    }
  }

  function swapLanguages() {
    if (autoDetect) setAutoDetect(false);
    const detected = result?.detectedSourceLang ?? draft.sourceLang;
    onDraftChange({
      text: result?.text ?? draft.text,
      sourceLang: draft.targetLang,
      targetLang: languageFor(languages, detected)?.code ?? detected,
    });
  }

  function pickMode(item: Mode) {
    if (item === 'photo') {
      onOpenCamera();
      return;
    }
    setMode(item);
    if (item === 'text') {
      textareaRef.current?.focus();
    }
  }

  function useStarter(phrase: string) {
    const next = { ...draft, text: phrase };
    onDraftChange(next);
    if (health?.configured) {
      void onTranslate(phrase, next.sourceLang, next.targetLang, autoDetect);
    }
  }

  return (
    <div className="translate-page">
      <section className="language-bar" aria-label="Translation languages">
        <label className="language-select">
          <span className="flag" aria-hidden="true">{autoDetect ? '✦' : flagFor(draft.sourceLang)}</span>
          <span className="language-text">
            <strong>{sourceLabel}</strong>
            <small>{autoDetect ? 'Detect language' : regionFor(draft.sourceLang)}</small>
          </span>
          <select
            aria-label="Source language"
            disabled={autoDetect}
            value={languageFor(languages, draft.sourceLang)?.code ?? draft.sourceLang}
            onChange={(event) => onDraftChange({ ...draft, sourceLang: event.target.value })}
          >
            {languages.map((item) => <option key={item.code} value={item.code}>{item.label}</option>)}
          </select>
          <ChevronIcon className="select-chevron" />
        </label>

        <button type="button" className="swap-button" onClick={swapLanguages} aria-label="Swap languages">
          <SwapIcon />
        </button>

        <label className="language-select">
          <span className="flag" aria-hidden="true">{flagFor(draft.targetLang)}</span>
          <span className="language-text">
            <strong>{targetLabel}</strong>
            <small>{regionFor(draft.targetLang)}</small>
          </span>
          <select
            aria-label="Target language"
            value={languageFor(languages, draft.targetLang)?.code ?? draft.targetLang}
            onChange={(event) => onDraftChange({ ...draft, targetLang: event.target.value })}
          >
            {languages.map((item) => <option key={item.code} value={item.code}>{item.label}</option>)}
          </select>
          <ChevronIcon className="select-chevron" />
        </label>
      </section>

      <div className="conversation-stack">
        <section className="bubble source-bubble">
          <div className="card-label">
            <span className="card-lang">
              <i className="lang-dot" aria-hidden="true" />
              {sourceLabel}
            </span>
            <span className="card-actions">
              <button type="button" className="bubble-icon-btn" onClick={() => void pasteFromClipboard()} aria-label="Paste text" title="Paste">
                <ClipboardIcon width={17} height={17} />
              </button>
              {draft.text ? (
                <button type="button" className="bubble-icon-btn" onClick={onClear} aria-label="Clear text" title="Clear">
                  <ClearIcon width={17} height={17} />
                </button>
              ) : null}
              <button
                type="button"
                className={speaking === 'source' ? 'bubble-icon-btn is-speaking' : 'bubble-icon-btn'}
                disabled={!draft.text.trim()}
                onClick={() => void listen(draft.text, draft.sourceLang, 'source')}
                aria-label="Listen to source text"
                title="Listen"
              >
                {speaking === 'source' ? <StopIcon width={17} height={17} /> : <SpeakerIcon width={17} height={17} />}
              </button>
            </span>
          </div>

          <textarea
            ref={textareaRef}
            aria-label="Text to translate"
            maxLength={maxLen}
            value={draft.text}
            onChange={(event) => onDraftChange({ ...draft, text: event.target.value })}
            onKeyDown={(event) => {
              if ((event.metaKey || event.ctrlKey) && event.key === 'Enter' && draft.text.trim() && !loading) {
                event.preventDefault();
                void onTranslate(draft.text, draft.sourceLang, draft.targetLang, autoDetect);
              }
            }}
            placeholder={mode === 'voice' ? 'Tap the microphone below, or type here…' : 'Type or paste text to translate…'}
          />

          <div className="input-footer">
            <span className="char-count">{draft.text.length} / {maxLen}</span>
            <button
              type="button"
              className="translate-action"
              disabled={!draft.text.trim() || loading || !health?.configured}
              onClick={() => void onTranslate(draft.text, draft.sourceLang, draft.targetLang, autoDetect)}
            >
              {loading ? 'Translating…' : 'Translate'} <span aria-hidden="true">→</span>
            </button>
          </div>
        </section>

        <section className={result ? 'bubble target-bubble has-result' : 'bubble target-bubble'} aria-live="polite">
          <div className="card-label">
            <span className="card-lang">
              <i className="lang-dot lang-dot--target" aria-hidden="true" />
              {targetLabel}
            </span>
            <span className="card-actions">
              <button
                type="button"
                className={slow ? 'speed-chip is-active' : 'speed-chip'}
                onClick={() => setSlow(!slow)}
                aria-pressed={slow}
                title="Toggle slower playback speed"
              >
                0.75×
              </button>
              <button
                type="button"
                className={speaking === 'target' ? 'bubble-icon-btn is-speaking' : 'bubble-icon-btn'}
                disabled={!result}
                onClick={() => void listen(result?.text ?? '', draft.targetLang, 'target')}
                aria-label="Listen to translation"
                title="Listen"
              >
                {speaking === 'target' ? <StopIcon width={17} height={17} /> : <SpeakerIcon width={17} height={17} />}
              </button>
              <button
                type="button"
                className={copied ? 'bubble-icon-btn is-copied' : 'bubble-icon-btn'}
                disabled={!result}
                onClick={() => void copyTranslation()}
                aria-label="Copy translation"
                title="Copy"
              >
                {copied ? <CheckIcon width={17} height={17} /> : <CopyIcon width={17} height={17} />}
              </button>
            </span>
          </div>

          {loading ? (
            <div className="translation-loading"><i /><i /><i /><span>Finding the right words…</span></div>
          ) : (
            <p className={result ? 'translation-text' : 'translation-text is-empty'}>
              {result?.text ?? 'Your translation will appear here'}
            </p>
          )}

          <div className="result-footer">
            <span>
              {result
                ? (result.detectedSourceLang && autoDetect
                    ? `Detected: ${languageFor(languages, result.detectedSourceLang)?.label ?? result.detectedSourceLang}`
                    : copied
                      ? 'Copied to clipboard'
                      : `${result.characters} chars · ${result.provider}`)
                : 'Ready to translate'}
            </span>
            <button type="button" className="link-chip" onClick={onOpenPhrasebook}>
              <BookIcon width={14} height={14} />
              <span>Phrases</span>
            </button>
          </div>
        </section>
      </div>

      <div className="quick-phrases" aria-label="Quick phrases">
        {QUICK_STARTERS.map((phrase) => (
          <button
            key={phrase}
            type="button"
            className={draft.text.trim() === phrase ? 'quick-chip is-active' : 'quick-chip'}
            onClick={() => useStarter(phrase)}
          >
            {phrase}
          </button>
        ))}
      </div>

      <div className="mode-tabs" role="tablist" aria-label="Input mode">
        <button type="button" role="tab" aria-selected={mode === 'voice'} className={mode === 'voice' ? 'is-active' : ''} onClick={() => pickMode('voice')}>
          <MicIcon width={16} height={16} /><span>Voice</span>
        </button>
        <button type="button" role="tab" aria-selected={mode === 'text'} className={mode === 'text' ? 'is-active' : ''} onClick={() => pickMode('text')}>
          <TypeIcon width={16} height={16} /><span>Text</span>
        </button>
        <button type="button" role="tab" aria-selected={false} onClick={() => pickMode('photo')}>
          <CameraIcon width={16} height={16} /><span>Photo</span>
        </button>
      </div>

      {error || speechError ? <p className="translate-error" role="alert">{error || speechError}</p> : null}
      {health && !health.configured ? (
        <p className="provider-note">
          Translation needs a provider key on the server. Voice input, quick phrases, and listening still work locally.
        </p>
      ) : null}

      {mode === 'voice' ? (
        <section className="voice-dock" aria-label="Voice translation controls">
          <button
            type="button"
            className={autoDetect ? 'dock-action is-active' : 'dock-action'}
            onClick={() => setAutoDetect(!autoDetect)}
            aria-pressed={autoDetect}
          >
            <GlobeIcon width={20} height={20} />
            <span>Auto Detect</span>
            <small>{autoDetect ? 'On' : 'Off'}</small>
          </button>

          <div className={listening ? 'microphone-wrap is-listening' : 'microphone-wrap'}>
            <div className="sound-waves" aria-hidden="true">
              {Array.from({ length: 24 }, (_, index) => (
                <i key={index} style={{ '--wave': index } as React.CSSProperties} />
              ))}
            </div>
            <button
              type="button"
              className="microphone-button"
              onClick={toggleMicrophone}
              aria-label={listening ? 'Stop listening' : 'Start voice input'}
            >
              {listening ? <StopIcon width={30} height={30} /> : <MicIcon width={32} height={32} />}
            </button>
            <span className="mic-caption">{listening ? 'Listening… tap to stop' : 'Tap to speak'}</span>
          </div>

          <button type="button" className="dock-action" onClick={onOpenHistory}>
            <HistoryIcon width={20} height={20} />
            <span>History</span>
            <small>Saved here</small>
          </button>
        </section>
      ) : (
        <section className="text-mode-panel" aria-label="Text translation tools">
          <div className="text-mode-bar">
            <button
              type="button"
              className={autoDetect ? 'dock-action is-active' : 'dock-action'}
              onClick={() => setAutoDetect(!autoDetect)}
              aria-pressed={autoDetect}
            >
              <GlobeIcon width={18} height={18} />
              <span>Auto Detect</span>
              <small>{autoDetect ? 'On' : 'Off'}</small>
            </button>
            <button type="button" className="dock-action" onClick={() => void pasteFromClipboard()}>
              <ClipboardIcon width={18} height={18} />
              <span>Paste</span>
              <small>From clipboard</small>
            </button>
            <button type="button" className="dock-action" onClick={onOpenPhrasebook}>
              <BookIcon width={18} height={18} />
              <span>Phrasebook</span>
              <small>Travel phrases</small>
            </button>
          </div>
          <p className="text-mode-hint">Keyboard shortcut: Ctrl / ⌘ + Enter to translate.</p>
        </section>
      )}
    </div>
  );
}
