import { useState } from 'react';
import { PHRASES, type Phrase } from '../phrasebook';
import { languageFor, speechLocale } from '../language';
import { speak } from '../speech';
import { BookIcon, SpeakerIcon, StarIcon } from '../components/icons';
import type { Language } from '../api';

export function PhrasebookScreen({
  languages,
  favorites,
  onlyFavorites = false,
  onToggleFavorite,
  onUse,
}: {
  languages: Language[];
  favorites: string[];
  onlyFavorites?: boolean;
  onToggleFavorite: (id: string) => void;
  onUse: (phrase: Phrase) => void;
}) {
  const [category, setCategory] = useState('Essentials');
  const [speaking, setSpeaking] = useState('');
  const [error, setError] = useState('');
  const phrases = PHRASES.filter((phrase) => (onlyFavorites || phrase.category === category) && (!onlyFavorites || favorites.includes(phrase.id)));

  async function listen(phrase: Phrase) {
    setError('');
    setSpeaking(phrase.id);
    try {
      await speak(phrase.french, speechLocale(languageFor(languages, 'FR')?.code ?? 'FR'));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'This phrase cannot be read aloud.');
    } finally {
      setSpeaking('');
    }
  }

  return (
    <section className="phrasebook-page" aria-labelledby="phrasebook-title">
      <div className="section-heading">
        <span className="section-icon"><BookIcon /></span>
        <div><p className="eyebrow">Speak with confidence</p><h1 id="phrasebook-title">{onlyFavorites ? 'Your favorites' : 'Travel Phrasebook'}</h1></div>
      </div>
      {!onlyFavorites ? <div className="category-tabs" aria-label="Phrase categories">
        {['Essentials', 'Directions', 'Food & drink'].map((item) => <button type="button" key={item} className={category === item ? 'category-tab is-active' : 'category-tab'} onClick={() => setCategory(item)}>{item}</button>)}
      </div> : null}
      {error ? <p className="phrase-error" role="alert">{error}</p> : null}
      <div className="phrase-list">
        {phrases.map((phrase) => (
          <article className="phrase-card" key={phrase.id}>
            <button type="button" className={favorites.includes(phrase.id) ? 'favorite-button is-favorite' : 'favorite-button'} aria-label={`${favorites.includes(phrase.id) ? 'Remove' : 'Add'} ${phrase.english} ${favorites.includes(phrase.id) ? 'from' : 'to'} favorites`} onClick={() => onToggleFavorite(phrase.id)}><StarIcon filled={favorites.includes(phrase.id)} /></button>
            <button type="button" className="phrase-copy" onClick={() => onUse(phrase)}><span>{phrase.english}</span><strong>{phrase.french}</strong><small>Use this phrase <span aria-hidden="true">→</span></small></button>
            <button type="button" className="phrase-listen" disabled={speaking === phrase.id} onClick={() => void listen(phrase)}><SpeakerIcon /><span>{speaking === phrase.id ? 'Playing…' : 'Listen'}</span></button>
          </article>
        ))}
        {phrases.length === 0 ? <div className="phrase-empty"><StarIcon width={32} height={32} /><h2>No favorites yet</h2><p>Tap the star on a phrase to keep it here.</p><button type="button" className="primary-button" onClick={() => { window.location.hash = 'phrasebook'; }}>Browse phrases</button></div> : null}
      </div>
    </section>
  );
}
