import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchHealth, fetchLanguages, translate, type HealthInfo, type Language, type TranslateResult } from './api';
import { addEntry, clearHistory, defaultStore, readHistory, removeEntry, type HistoryEntry } from './history';
import { readFavorites, toggleFavorite } from './favorites';
import type { Phrase } from './phrasebook';
import { GhostLogo } from './components/GhostLogo';
import { BookIcon, ClockIcon, TranslateIcon } from './components/icons';
import { TranslateScreen } from './screens/Translate';
import { PhrasebookScreen } from './screens/Phrasebook';
import { HistoryScreen } from './screens/History';

type Screen = 'translate' | 'phrasebook' | 'favorites' | 'history';
const STORE = defaultStore();

function currentScreen(): Screen {
  const page = window.location.hash.slice(1);
  return page === 'history' || page === 'phrasebook' || page === 'favorites' ? page : 'translate';
}

export function App() {
  const [screen, setScreen] = useState<Screen>(currentScreen);
  const [health, setHealth] = useState<HealthInfo | null>(null);
  const [languages, setLanguages] = useState<Language[]>([]);
  const [history, setHistory] = useState<HistoryEntry[]>(() => readHistory(STORE));
  const [favorites, setFavorites] = useState<string[]>(() => readFavorites(STORE));
  const [draft, setDraft] = useState({ text: '', sourceLang: 'EN', targetLang: 'FR' });
  const [result, setResult] = useState<TranslateResult | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const requestId = useRef(0);

  useEffect(() => {
    let active = true;
    void Promise.all([fetchHealth(), fetchLanguages()]).then(([healthInfo, languageInfo]) => {
      if (active) { setHealth(healthInfo); setLanguages(languageInfo.languages); }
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
      const translated = await translate({ text: clean, sourceLang: autoDetect ? 'AUTO' : source, targetLang: target });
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
    const next = { text: phrase.english, sourceLang: 'EN', targetLang: 'FR' };
    setDraft(next); setResult(null); navigate('translate');
    void runTranslation(next.text, next.sourceLang, next.targetLang);
  }

  function openHistory(entry: HistoryEntry) {
    setDraft({ text: entry.text, sourceLang: entry.sourceLang, targetLang: entry.targetLang });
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
        {screen === 'translate' ? <TranslateScreen languages={languages} health={health} draft={draft} result={result} error={error} loading={loading} favorites={favorites} onDraftChange={setDraft} onTranslate={runTranslation} onClear={() => { requestId.current += 1; setDraft({ ...draft, text: '' }); setResult(null); setError(''); setLoading(false); }} onShowFavorites={() => navigate('favorites')} /> : null}
        {screen === 'phrasebook' || screen === 'favorites' ? <PhrasebookScreen languages={languages} favorites={favorites} onlyFavorites={screen === 'favorites'} onToggleFavorite={(id) => setFavorites(toggleFavorite(STORE, id))} onUse={usePhrase} /> : null}
        {screen === 'history' ? <HistoryScreen languages={languages} history={history} onOpen={openHistory} onDelete={(id) => setHistory(removeEntry(STORE, id))} onClear={() => setHistory(clearHistory(STORE))} onStart={() => navigate('translate')} /> : null}
      </main>
      <footer className="privacy-footer"><span>Private by design</span><span>History stays on this device</span></footer>
      <nav className="bottom-nav" aria-label="Main navigation">
        <button type="button" className={screen === 'translate' ? 'is-active' : ''} onClick={() => navigate('translate')}><TranslateIcon /><span>Translate</span></button>
        <button type="button" className={screen === 'phrasebook' || screen === 'favorites' ? 'is-active' : ''} onClick={() => navigate('phrasebook')}><BookIcon /><span>Phrasebook</span></button>
        <button type="button" className={screen === 'history' ? 'is-active' : ''} onClick={() => navigate('history')}><ClockIcon /><span>History</span></button>
      </nav>
    </div>
  );
}
