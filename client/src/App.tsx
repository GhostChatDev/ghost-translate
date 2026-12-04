import { useCallback, useEffect, useRef, useState } from 'react';
import { LANGUAGES } from '../../shared/languages';
import { fetchHealth, fetchLanguages, translate, type HealthInfo, type Language, type TranslateResult } from './api';
import { addEntry, clearHistory, defaultStore, readHistory, removeEntry, type HistoryEntry } from './history';
import { readFavorites, toggleFavorite } from './favorites';
import type { Phrase } from './phrasebook';
import { GhostLogo } from './components/GhostLogo';
import { CameraIcon, TranslateIcon, UserIcon } from './components/icons';
import { TranslateScreen } from './screens/Translate';
import { PhrasebookScreen } from './screens/Phrasebook';
import { HistoryScreen } from './screens/History';
import { CameraScreen } from './screens/Camera';
import { ProfileScreen } from './screens/Profile';

type Screen = 'translate' | 'phrasebook' | 'favorites' | 'history' | 'camera' | 'profile';
type Draft = { text: string; sourceLang: string; targetLang: string };
const STORE = defaultStore();
const DRAFT_KEY = 'ghost-translate.draft.v1';
const DEFAULT_DRAFT: Draft = { text: '', sourceLang: 'EN', targetLang: 'ES' };

function readDraft(): Draft {
  try {
    const raw = STORE.getItem(DRAFT_KEY);
    if (!raw) return DEFAULT_DRAFT;
    const parsed = JSON.parse(raw) as Partial<Draft>;
    return {
      text: typeof parsed.text === 'string' ? parsed.text : '',
      sourceLang: typeof parsed.sourceLang === 'string' && parsed.sourceLang ? parsed.sourceLang : 'EN',
      targetLang: typeof parsed.targetLang === 'string' && parsed.targetLang ? parsed.targetLang : 'ES',
    };
  } catch {
    return DEFAULT_DRAFT;
  }
}

function saveDraft(draft: Draft): void {
  try {
    STORE.setItem(DRAFT_KEY, JSON.stringify(draft));
  } catch {
    // Storage full or blocked: keep the app usable.
  }
}

function currentScreen(): Screen {
  const page = window.location.hash.slice(1);
  return page === 'history' || page === 'phrasebook' || page === 'favorites' || page === 'camera' || page === 'profile' ? page : 'translate';
}

export function App() {
  const [screen, setScreen] = useState<Screen>(currentScreen);
  const [health, setHealth] = useState<HealthInfo | null>(null);
  const [languages, setLanguages] = useState<Language[]>(LANGUAGES);
  const [history, setHistory] = useState<HistoryEntry[]>(() => readHistory(STORE));
  const [favorites, setFavorites] = useState<string[]>(() => readFavorites(STORE));
  const [draft, setDraft] = useState<Draft>(readDraft);
  const [result, setResult] = useState<TranslateResult | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const requestId = useRef(0);

  const updateDraft = useCallback((next: Draft) => {
    setDraft(next);
    saveDraft(next);
  }, []);

  useEffect(() => {
    let active = true;
    void Promise.all([fetchHealth(), fetchLanguages()]).then(([healthInfo, languageInfo]) => {
      if (active) {
        setHealth(healthInfo);
        if (languageInfo.languages.length > 0) setLanguages(languageInfo.languages);
      }
    }).catch(() => { if (active) setError('The translation service could not be reached. Try again shortly.'); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const navigate = () => setScreen(currentScreen());
    window.addEventListener('hashchange', navigate);
    return () => window.removeEventListener('hashchange', navigate);
  }, []);

  function navigate(next: Screen) {
    window.location.hash = next;
    setScreen(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  const runTranslation = useCallback(async (text: string, source: string, target: string, autoDetect = false) => {
    const clean = text.trim();
    if (!clean) { setError('Type or speak something to translate.'); return; }
    if (!health?.configured) { setError('Translation is unavailable until a provider is configured on the server.'); return; }
    const id = ++requestId.current;
    setLoading(true); setError('');
    try {
      const translated = await translate({ text: clean, sourceLang: source, targetLang: target, autoDetect });
      if (id !== requestId.current) return;
      setResult(translated);
      setHistory(addEntry(STORE, { text: clean, translation: translated.text, sourceLang: translated.detectedSourceLang ?? source, targetLang: target, provider: translated.provider, live: translated.live }));
    } catch (reason) {
      if (id === requestId.current) { setResult(null); setError(reason instanceof Error ? reason.message : 'Translation failed. Please try again.'); }
    } finally {
      if (id === requestId.current) setLoading(false);
    }
  }, [health]);

  function usePhrase(phrase: Phrase) {
    const next = { text: phrase.english, sourceLang: 'EN', targetLang: 'ES' };
    updateDraft(next); setResult(null); navigate('translate');
    void runTranslation(next.text, next.sourceLang, next.targetLang);
  }

  function openHistory(entry: HistoryEntry) {
    updateDraft({ text: entry.text, sourceLang: entry.sourceLang, targetLang: entry.targetLang });
    setResult({ translation: entry.translation, text: entry.translation, sourceLang: entry.sourceLang, targetLang: entry.targetLang, detectedSourceLang: entry.sourceLang, provider: entry.provider, live: entry.live, characters: entry.text.length });
    navigate('translate');
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <a className="brand" href="#translate" onClick={(event) => { event.preventDefault(); navigate('translate'); }}><GhostLogo small /><span>Ghost Translate</span></a>
        <span className={health?.configured ? 'service-status is-online' : 'service-status'}><i />{health?.configured ? 'Ready' : 'Offline'}</span>
      </header>
      <main className="app-main">
        {screen === 'translate' ? <TranslateScreen languages={languages} health={health} draft={draft} result={result} error={error} loading={loading} onDraftChange={updateDraft} onTranslate={runTranslation} onClear={() => { requestId.current += 1; updateDraft({ ...draft, text: '' }); setResult(null); setError(''); setLoading(false); }} onOpenHistory={() => navigate('history')} onOpenPhrasebook={() => navigate('phrasebook')} onOpenCamera={() => navigate('camera')} /> : null}
        {screen === 'phrasebook' || screen === 'favorites' ? <PhrasebookScreen languages={languages} favorites={favorites} onlyFavorites={screen === 'favorites'} onToggleFavorite={(id) => setFavorites(toggleFavorite(STORE, id))} onUse={usePhrase} /> : null}
        {screen === 'history' ? <HistoryScreen languages={languages} history={history} onOpen={openHistory} onDelete={(id) => setHistory(removeEntry(STORE, id))} onClear={() => setHistory(clearHistory(STORE))} onStart={() => navigate('translate')} /> : null}
        {screen === 'camera' ? <CameraScreen onBack={() => navigate('translate')} /> : null}
        {screen === 'profile' ? <ProfileScreen health={health} entryCount={history.length} favoriteCount={favorites.length} onOpenHistory={() => navigate('history')} onOpenPhrasebook={() => navigate('phrasebook')} /> : null}
      </main>
      <nav className="bottom-nav" aria-label="Main navigation">
        <button type="button" className={screen === 'translate' ? 'is-active' : ''} onClick={() => navigate('translate')} aria-current={screen === 'translate' ? 'page' : undefined}><TranslateIcon /><span>Translate</span></button>
        <button type="button" className={screen === 'camera' ? 'is-active' : ''} onClick={() => navigate('camera')} aria-current={screen === 'camera' ? 'page' : undefined}><CameraIcon /><span>Camera</span></button>
        <button type="button" className={screen === 'profile' ? 'is-active' : ''} onClick={() => navigate('profile')} aria-current={screen === 'profile' ? 'page' : undefined}><UserIcon /><span>Profile</span></button>
      </nav>
    </div>
  );
}
