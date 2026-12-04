import { Orb } from '../components/Orb';

/**
 * Shown once, on the first visit. One sentence about what the app does, the
 * privacy promise in plain words, and a single way in.
 */
export function WelcomeScreen({ onStart }: { onStart: () => void }) {
  return (
    <div className="app">
      <div className="shell">
        <section className="card card--hero" style={{ marginTop: 'var(--space-8)' }}>
          <Orb size="hero" state="idle" label="The Ghost Orb" />
          <h1 className="tagline">Ghost Translate</h1>
          <p className="eyebrow">Speak freely. Understand everyone.</p>
          <p className="lede">
            Type or speak a sentence, choose two languages, and read or hear the translation. No
            account, no sign-in.
          </p>
          <div className="hero-actions">
            <button type="button" className="btn btn--primary btn--wide" onClick={onStart}>
              Start translating
            </button>
          </div>
          <p className="small muted" style={{ marginTop: 'var(--space-4)' }}>
            Your history stays in this browser. Text goes to the translation service only when you
            tap Translate.
          </p>
        </section>
      </div>
    </div>
  );
}
