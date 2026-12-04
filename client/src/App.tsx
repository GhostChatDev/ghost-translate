import { useCallback, useEffect, useState } from 'react';
import {
  FALLBACK_MAX_TEXT_LENGTH,
  fetchHealth,
  fetchLanguages,
  type HealthInfo,
  type Language,
  type TranslateResult,
} from './api';
import {
  addEntry,
  clearHistory,
  defaultStore,
  readHistory,
  removeEntry,
  type HistoryEntry,
} from './history';
import { Orb } from './components/Orb';
import { HomeScreen } from './screens/Home';
import { HistoryScreen } from './screens/History';
import { TranslateScreen } from './screens/Translate';
import { WelcomeScreen } from './screens/Welcome';

const WELCOME_KEY = 'ghost-translate.welcomed.v1';
const DEFAULT_SOURCE = 'EN';
const DEFAULT_TARGET = 'FR';

export interface Draft {
  text: string;
  sourceLang: string;
  targetLang: string;
}

type Screen = 'home' | 'translate' | 'history';

const NAV: Array<{ id: Screen; label: string }> = [
  { id: 'home', label: 'Home' },
  { id: 'translate', label: 'Translate' },
  { id: 'history', label: 'History' },
];

/** Used until the server's list arrives, and if it never does. */
const FALLBACK_LANGUAGES: Language[] = [
  { code: 'EN', label: 'English', native: 'English', targetCode: 'EN-US' },
  { code: 'FR', label: 'French', native: 'français' },
  { code: 'ES', label: 'Spanish', native: 'español' },
  { code: 'DE', label: 'German', native: 'Deutsch' },
];

/** English → French when both exist, otherwise the first two on the list. */
function pickPair(languages: Language[]): { sourceLang: string; targetLang: string } {
  const codes = new Set(languages.map((item) => item.code));
  const sourceLang = codes.has(DEFAULT_SOURCE) ? DEFAULT_SOURCE : languages[0]?.code ?? DEFAULT_SOURCE;
  const targetLang = codes.has(DEFAULT_TARGET)
    ? DEFAULT_TARGET
    : languages.find((item) => item.code !== sourceLang)?.code ?? DEFAULT_TARGET;
  return { sourceLang, targetLang };
}

export function App() {
  const [store] = useState(defaultStore);
  const [welcomed, setWelcomed] = useState(() => store.getItem(WELCOME_KEY) === '1');
  const [screen, setScreen] = useState<Screen>('home');
  const [languages, setLanguages] = useState<Language[]>(FALLBACK_LANGUAGES);
  const [maxTextLength, setMaxTextLength] = useState(FALLBACK_MAX_TEXT_LENGTH);
  const [health, setHealth] = useState<HealthInfo | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>(() => readHistory(store));
  const [draft, setDraft] = useState<Draft>({ text: '', ...pickPair(FALLBACK_LANGUAGES) });

  useEffect(() => {
    let cancelled = false;

    fetchLanguages()
      .then((data) => {
        if (cancelled || data.languages.length === 0) return;
        setLanguages(data.languages);
        setMaxTextLength(data.maxTextLength);
        setDraft((current) => {
          const codes = new Set(data.languages.map((item) => item.code));
          if (codes.has(current.sourceLang) && codes.has(current.targetLang)) return current;
          return { ...current, ...pickPair(data.languages) };
        });
      })
      .catch(() => {
        // Offline or server down: keep the short fallback list; Translate says why.
      });

    fetchHealth()
      .then((info) => {
        if (!cancelled) setHealth(info);
      })
      .catch(() => {
        // The health line is a nicety; the app works without it.
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const patchDraft = useCallback((patch: Partial<Draft>) => {
    setDraft((current) => ({ ...current, ...patch }));
  }, []);

  const openEntry = useCallback((entry: HistoryEntry) => {
    setDraft({ text: entry.text, sourceLang: entry.sourceLang, targetLang: entry.targetLang });
    setScreen('translate');
  }, []);

  const handleTranslated = useCallback(
    (result: TranslateResult, sentText: string) => {
      setHistory(
        addEntry(store, {
          text: sentText,
          translation: result.translation,
          sourceLang: result.sourceLang,
          targetLang: result.targetLang,
          provider: result.provider,
          live: result.live,
        }),
      );
    },
    [store],
  );

  const handleDelete = useCallback(
    (id: string) => {
      setHistory(removeEntry(store, id));
    },
    [store],
  );

  const handleClear = useCallback(() => {
    setHistory(clearHistory(store));
  }, [store]);

  if (!welcomed) {
    return (
      <WelcomeScreen
        onStart={() => {
          store.setItem(WELCOME_KEY, '1');
          setWelcomed(true);
        }}
      />
    );
  }

  return (
    <div className="app">
      <div className="shell">
        <header className="brandbar">
          <div className="brand">
            <Orb size="sm" />
            <span>
              Ghost Translate <small>Speak freely. Understand everyone.</small>
            </span>
          </div>
          <nav className="nav" aria-label="Main">
            {NAV.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setScreen(item.id)}
                aria-current={screen === item.id ? 'page' : undefined}
              >
                {item.label}
              </button>
            ))}
          </nav>
        </header>

        <main>
          {screen === 'home' ? (
            <HomeScreen
              languages={languages}
              history={history}
              health={health}
              onStart={() => setScreen('translate')}
              onOpen={openEntry}
              onViewAll={() => setScreen('history')}
            />
          ) : null}

          {screen === 'translate' ? (
            <TranslateScreen
              languages={languages}
              maxTextLength={maxTextLength}
              draft={draft}
              onDraftChange={patchDraft}
              onTranslated={handleTranslated}
            />
          ) : null}

          {screen === 'history' ? (
            <HistoryScreen
              languages={languages}
              history={history}
              onOpen={openEntry}
              onDelete={handleDelete}
              onClear={handleClear}
              onStart={() => setScreen('translate')}
            />
          ) : null}
        </main>
      </div>

      <footer className="app-footer">
        <p>
          History stays in this browser. Text is sent to the translation service only when you tap
          Translate.
        </p>
        {health ? (
          <p>
            {health.live ? `Live translations by ${health.provider}.` : 'Test provider: results are marked [stub] and are not real translations.'}
          </p>
        ) : null}
      </footer>
    </div>
  );
}
