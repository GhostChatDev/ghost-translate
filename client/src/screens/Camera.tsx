import { CameraIcon } from '../components/icons';

/**
 * Camera view. Photo translation is not in version 1 (PRODUCT.md scope), so
 * this screen says so plainly instead of pretending a control works.
 */
export function CameraScreen({ onBack }: { onBack: () => void }) {
  return (
    <section className="panel camera-screen" aria-labelledby="camera-heading">
      <span className="camera-illustration" aria-hidden="true"><CameraIcon width={44} height={44} /></span>
      <h2 id="camera-heading">Photo translation</h2>
      <p className="empty-text">
        Translating text from a photo needs an image-recognition service, which
        isn’t part of this version. Nothing here pretends to read your pictures.
      </p>
      <p className="privacy-note">What works today: type or speak your text on the Translate screen, and it’s translated by the server’s language provider.</p>
      <button type="button" className="secondary-button" onClick={onBack}>Back to Translate</button>
    </section>
  );
}
