import { useState } from 'react';
import type { Language } from '../api';
import type { HistoryEntry } from '../history';
import { HistoryList } from './HistoryList';
import { Notice } from '../components/Notice';
import { TrashIcon } from '../components/icons';

/**
 * History lives in this browser only. Deleting one row asks first, and
 * "Clear all" asks once before it wipes everything.
 */
export function HistoryScreen({
  languages,
  history,
  onOpen,
  onDelete,
  onClear,
  onStart,
}: {
  languages: Language[];
  history: HistoryEntry[];
  onOpen: (entry: HistoryEntry) => void;
  onDelete: (id: string) => void;
  onClear: () => void;
  onStart: () => void;
}) {
  const [confirmClear, setConfirmClear] = useState(false);

  return (
    <div className="stack">
      <section className="card" aria-labelledby="history-heading">
        <div className="row between" style={{ alignItems: 'flex-start' }}>
          <div>
            <h1 id="history-heading" className="tagline">
              History
            </h1>
            <p className="small muted" style={{ margin: 0 }}>
              {history.length === 0
                ? 'Nothing saved yet.'
                : `${history.length} translation${history.length === 1 ? '' : 's'} on this device.`}
            </p>
          </div>
          {history.length > 0 ? (
            confirmClear ? (
              <div className="row">
                <button type="button" className="btn btn--ghost btn--sm" onClick={() => setConfirmClear(false)}>
                  Keep them
                </button>
                <button
                  type="button"
                  className="btn btn--danger btn--sm"
                  onClick={() => {
                    onClear();
                    setConfirmClear(false);
                  }}
                >
                  <TrashIcon width={16} height={16} /> Clear all
                </button>
              </div>
            ) : (
              <button type="button" className="btn btn--ghost btn--sm" onClick={() => setConfirmClear(true)}>
                <TrashIcon width={16} height={16} /> Clear all
              </button>
            )
          ) : null}
        </div>

        <div style={{ marginTop: 'var(--space-4)' }}>
          <Notice tone="info">
            This history stays in this browser and does not sync to any account. Clearing it cannot be
            undone.
          </Notice>
        </div>

        <div style={{ marginTop: 'var(--space-4)' }}>
          <HistoryList
            entries={history}
            languages={languages}
            onOpen={onOpen}
            onStart={onStart}
            onDelete={onDelete}
            emptyHint="Nothing translated yet. Tap Translate to start."
          />
        </div>
      </section>
    </div>
  );
}
