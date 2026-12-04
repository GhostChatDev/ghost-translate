import { useEffect, useRef, useState } from 'react';
import type { HealthInfo, Language, TranslateResult } from '../api';
import { flagFor, languageFor, regionFor, speechLocale } from '../language';
import { startListening, speak, stopSpeaking, type ListeningHandles } from '../speech';
import { CameraIcon, CheckIcon, ChevronIcon, ClearIcon, CopyIcon, GlobeIcon, HistoryIcon, MicIcon, SpeakerIcon, StopIcon, SwapIcon, TypeIcon } from '../components/icons';

type Draft = { text: string; sourceLang: string; targetLang: string };
type Mode = 'voice' | 'text' | 'photo';

export function TranslateScreen({ languages, health, draft, result, error, loading, onDraftChange, onTranslate, onClear, onOpenHistory, onOpenCamera }: {
  languages: Language[]; health: HealthInfo | null; draft: Draft; result: TranslateResult | null; error: string; loading: boolean;
  onDraftChange: (draft: Draft) => void; onTranslate: (text: string, source: string, target: string, autoDetect?: boolean) => Promise<void>; onClear: () => void; onOpenHistory: () => void; onOpenCamera: () => void;
}) {
  const [mode, setMode] = useState<Mode>('voice');
  const [autoDetect, setAutoDetect] = useState(false);
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState<'source' | 'target' | ''>('');
  const [slow, setSlow] = useState(false);
  const [copied, setCopied] = useState(false);
  const [speechError, setSpeechError] = useState('');
  const microphone = useRef<ListeningHandles | null>(null);
  const source = languageFor(languages, draft.sourceLang);
  const target = languageFor(languages, draft.targetLang);
  const sourceLabel = autoDetect ? 'Auto-Detect' : source?.label ?? draft.sourceLang;
  const targetLabel = target?.label ?? draft.targetLang;

  useEffect(() => () => { microphone.current?.stop(); stopSpeaking(); }, []);

  function toggleMicrophone() {
    if (listening) { microphone.current?.stop(); microphone.current = null; setListening(false); return; }
    setSpeechError(''); setListening(true);
    microphone.current = startListening({
      lang: speechLocale(draft.sourceLang),
      onTranscript: (text) => onDraftChange({ ...draft, text: text.slice(0, 1000) }),
      onError: (message) => { setSpeechError(message); setListening(false); },
      onEnd: () => setListening(false),
    });
  }

  async function listen(text: string, code: string, side: 'source' | 'target') {
    if (speaking) { stopSpeaking(); setSpeaking(''); return; }
    setSpeechError(''); setSpeaking(side);
    try { await speak(text, speechLocale(code), slow ? 0.75 : 1); }
    catch (reason) { setSpeechError(reason instanceof Error ? reason.message : 'Reading aloud is unavailable.'); }
    finally { setSpeaking(''); }
  }

  async function copyTranslation() {
    if (!result) return;
    try { await navigator.clipboard.writeText(result.text); setCopied(true); window.setTimeout(() => setCopied(false), 1800); }
    catch { setSpeechError('Copy was blocked. Select the translation and copy it manually.'); }
  }

  function swapLanguages() {
    if (autoDetect) setAutoDetect(false);
    const detected = result?.detectedSourceLang ?? draft.sourceLang;
    onDraftChange({ text: result?.text ?? draft.text, sourceLang: draft.targetLang, targetLang: languageFor(languages, detected)?.code ?? detected });
  }

  function pickMode(item: Mode) {
    if (item === 'photo') { onOpenCamera(); return; }
    setMode(item);
  }

  return (
    <div className="translate-page">
      <section className="language-bar" aria-label="Translation languages">
        <label className="language-select"><span className="flag" aria-hidden="true">{autoDetect ? '✦' : flagFor(draft.sourceLang)}</span><span className="language-text"><strong>{sourceLabel}</strong><small>{autoDetect ? 'Detect language' : regionFor(draft.sourceLang)}</small></span><select aria-label="Source language" disabled={autoDetect} value={languageFor(languages, draft.sourceLang)?.code ?? draft.sourceLang} onChange={(event) => onDraftChange({ ...draft, sourceLang: event.target.value })}>{languages.map((item) => <option key={item.code} value={item.code}>{item.label}</option>)}</select><ChevronIcon /></label>
        <button type="button" className="swap-button" onClick={swapLanguages} aria-label="Swap languages"><SwapIcon /></button>
        <label className="language-select"><span className="flag" aria-hidden="true">{flagFor(draft.targetLang)}</span><span className="language-text"><strong>{targetLabel}</strong><small>{regionFor(draft.targetLang)}</small></span><select aria-label="Target language" value={languageFor(languages, draft.targetLang)?.code ?? draft.targetLang} onChange={(event) => onDraftChange({ ...draft, targetLang: event.target.value })}>{languages.map((item) => <option key={item.code} value={item.code}>{item.label}</option>)}</select><ChevronIcon /></label>
      </section>

      <div className="conversation-stack">
        <section className="bubble source-bubble">
          <div className="card-label"><span>{sourceLabel}</span><span className="card-actions">{draft.text ? <button type="button" onClick={onClear} aria-label="Clear text"><ClearIcon /></button> : null}<button type="button" disabled={!draft.text.trim()} onClick={() => void listen(draft.text, draft.sourceLang, 'source')} aria-label="Listen to source text">{speaking === 'source' ? <StopIcon /> : <SpeakerIcon />}</button></span></div>
          <textarea aria-label="Text to translate" maxLength={1000} value={draft.text} onChange={(event) => onDraftChange({ ...draft, text: event.target.value })} placeholder={mode === 'voice' ? 'Tap the microphone below, or type here…' : 'Type something to translate…'} />
          <div className="input-footer"><span>{draft.text.length} / 1000</span>{draft.text.trim() ? <button type="button" className="translate-action" disabled={loading || !health?.configured} onClick={() => void onTranslate(draft.text, draft.sourceLang, draft.targetLang, autoDetect)}>{loading ? 'Translating…' : 'Translate'} <span aria-hidden="true">→</span></button> : <span>Type or speak to begin</span>}</div>
        </section>

        <section className={result ? 'bubble target-bubble has-result' : 'bubble target-bubble'} aria-live="polite">
          <div className="card-label"><span>{targetLabel}</span><span className="card-actions"><button type="button" disabled={!result} onClick={() => void listen(result?.text ?? '', draft.targetLang, 'target')} aria-label="Listen to translation">{speaking === 'target' ? <StopIcon /> : <SpeakerIcon />}</button><button type="button" disabled={!result} onClick={() => void copyTranslation()} aria-label="Copy translation">{copied ? <CheckIcon /> : <CopyIcon />}</button></span></div>
          {loading ? <div className="translation-loading"><i /><i /><i /><span>Finding the right words…</span></div> : <p className={result ? 'translation-text' : 'translation-text is-empty'}>{result?.text ?? 'Your translation will appear here'}</p>}
          {result ? <div className="result-footer"><span>{result.detectedSourceLang && autoDetect ? `Detected: ${languageFor(languages, result.detectedSourceLang)?.label ?? result.detectedSourceLang}` : copied ? 'Copied to clipboard' : 'Ready to share'}</span><button type="button" className={slow ? 'speed-button is-active' : 'speed-button'} onClick={() => setSlow(!slow)} aria-pressed={slow}>0.75× <span>Slow listen</span></button></div> : null}
        </section>
      </div>

      <div className="mode-tabs" aria-label="Input mode">
        <button type="button" className={mode === 'voice' ? 'is-active' : ''} onClick={() => pickMode('voice')}><MicIcon /><span>Voice</span></button>
        <button type="button" className={mode === 'text' ? 'is-active' : ''} onClick={() => pickMode('text')}><TypeIcon /><span>Text</span></button>
        <button type="button" className={mode === 'photo' ? 'is-active' : ''} onClick={() => pickMode('photo')}><CameraIcon /><span>Photo</span></button>
      </div>

      {error || speechError ? <p className="translate-error" role="alert">{error || speechError}</p> : null}
      {!health?.configured ? <p className="provider-note">Translation needs a provider key on the server. Voice input and listening still work where your browser supports them.</p> : null}

      <section className="voice-dock" aria-label="Voice translation controls">
        <button type="button" className={autoDetect ? 'dock-action is-active' : 'dock-action'} onClick={() => setAutoDetect(!autoDetect)} aria-pressed={autoDetect}><GlobeIcon /><span>Auto Detect</span><small>{autoDetect ? 'On' : 'Off'}</small></button>
        <div className={listening ? 'microphone-wrap is-listening' : 'microphone-wrap'}><div className="sound-waves" aria-hidden="true">{Array.from({ length: 24 }, (_, index) => <i key={index} style={{ '--wave': index } as React.CSSProperties} />)}</div><button type="button" className="microphone-button" onClick={toggleMicrophone} aria-label={listening ? 'Stop listening' : 'Start voice input'}>{listening ? <StopIcon width={30} height={30} /> : <MicIcon width={32} height={32} />}</button><span>{listening ? 'Listening… tap to stop' : 'Tap to speak'}</span></div>
        <button type="button" className="dock-action" onClick={onOpenHistory}><HistoryIcon /><span>History</span><small>Saved here</small></button>
      </section>
    </div>
  );
}
