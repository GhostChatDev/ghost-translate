import type { HealthInfo, Language } from '../api';
import type { HistoryEntry } from '../history';
import { Notice } from '../components/Notice';
import { Orb } from '../components/Orb';
import { ArrowRightIcon } from '../components/icons';
import { HistoryList } from './HistoryList';

const RECENT_LIMIT = 5;

export function HomeScreen({
  languages,
  history,
  health,
  onStart,
  onOpen,
  onViewAll,
}: {
  languages: Language[];
  history: HistoryEntry[];
  health: HealthInfo | null;
  onStart: () => void;
  onOpen: (entry: HistoryEntry) => void;
  onViewAll: () => void;
}) {
  const recent = history.slice(0, RECENT_LIMIT);

  return (
    <>
      <section className="card card--hero">
        <Orb size="hero" state="idle" label="The Ghost Orb" />
        <h1 className="tagline">Speak freely. Understand everyone.</h1>
        <p className="lede">
          Turn a sentence in one language into another, then read it, copy it or listen to it. Your
          history is kept on this device.
        </p>
        <div className="hero-actions">
          <button type="button" className="btn btn--primary btn--wide" onClick={onStart}>
            Translate something
            <ArrowRightIcon width={18} height={18} />
          </button>
        </div>
      </section>

      <Notice title="Private by default.">
        History stays in this browser and does not sync. The text you translate is sent to the
        translation service and to no one else.
      </Notice>

      {health && !health.live ? (
        <Notice tone="warn" title="Test provider.">
          The server has no translation key yet, so results are marked <strong>[stub]</strong> and
          are not real translations. Add a key on the server to switch to live results.
        </Notice>
      ) : null}

      <section className="card" aria-labelledby="recent-heading">
        <div className="row between">
          <h2 id="recent-heading" className="eyebrow">
            Recent
          </h2>
          {history.length > RECENT_LIMIT ? (
            <button type="button" className="btn btn--ghost btn--sm" onClick={onViewAll}>
              See all
            </button>
          ) : null}
        </div>
        <HistoryList
          entries={recent}
          languages={languages}
          onOpen={onOpen}
          onStart={onStart}
          emptyHint="Nothing translated yet. Your last translations will show up here, on this device."
        />
      </section>
    </>
  );
}
