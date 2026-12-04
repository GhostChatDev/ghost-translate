import type { HealthInfo } from '../api';
import { GhostLogo } from '../components/GhostLogo';

/** Profile / about view. No accounts in v1: it explains the device-local setup. */
export function ProfileScreen({ health, entryCount, favoriteCount, onOpenHistory, onOpenPhrasebook }: {
  health: HealthInfo | null; entryCount: number; favoriteCount: number; onOpenHistory: () => void; onOpenPhrasebook: () => void;
}) {
  return (
    <section className="panel profile-screen" aria-labelledby="profile-heading">
      <span className="profile-orb"><GhostLogo /></span>
      <h2 id="profile-heading">Your Ghost Translate</h2>
      <p className="empty-text">No account, no sign-in. Everything you save stays in this browser, on this device.</p>
      <dl className="profile-stats">
        <div><dt>Saved translations</dt><dd>{entryCount}</dd></div>
        <div><dt>Favorites</dt><dd>{favoriteCount}</dd></div>
        <div><dt>Translation provider</dt><dd>{health?.configured ? health.provider : 'Not configured'}</dd></div>
        <div><dt>Languages</dt><dd>{health?.languageCount ?? '—'}</dd></div>
      </dl>
      <div className="profile-actions">
        <button type="button" className="secondary-button" onClick={onOpenHistory}>Open history</button>
        <button type="button" className="secondary-button" onClick={onOpenPhrasebook}>Open phrasebook</button>
      </div>
      <p className="privacy-note">Your text goes only to the configured translation provider. History and favorites never leave this device, and nothing is synced to a cloud account.</p>
    </section>
  );
}
