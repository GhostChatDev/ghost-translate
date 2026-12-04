import type { Language } from '../api';
import type { HistoryEntry } from '../history';
import { labelFor } from '../labels';
import { Orb } from '../components/Orb';
import { TrashIcon } from '../components/icons';

function when(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString(undefined, {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function HistoryList({
  entries,
  languages,
  onOpen,
  onStart,
  onDelete,
  emptyHint,
}: {
  entries: HistoryEntry[];
  languages: Language[];
  onOpen: (entry: HistoryEntry) => void;
  onStart: () => void;
  onDelete?: (id: string) => void;
  emptyHint: string;
}) {
  if (entries.length === 0) {
    return (
      <div className="result result--empty">
        <Orb size="empty" />
        <p style={{ margin: 0 }}>{emptyHint}</p>
        <button type="button" className="btn btn--ghost btn--sm" onClick={onStart}>
          Translate something
        </button>
      </div>
    );
  }

  return (
    <ul className="history-list">
      {entries.map((entry) => (
        <li key={entry.id} className="history-item">
          <button type="button" className="history-open" onClick={() => onOpen(entry)}>
            <span className="history-meta">
              {labelFor(languages, entry.sourceLang)} → {labelFor(languages, entry.targetLang)} ·{' '}
              {when(entry.createdAt)}
            </span>
            <span className="truncate">{entry.text}</span>
            <strong className="history-translation truncate">{entry.translation}</strong>
          </button>
          {onDelete ? (
            <button
              type="button"
              className="icon-btn"
              onClick={() => onDelete(entry.id)}
              aria-label={`Delete the translation of "${entry.text.slice(0, 40)}"`}
              title="Delete"
            >
              <TrashIcon width={18} height={18} />
            </button>
          ) : null}
        </li>
      ))}
    </ul>
  );
}
