/**
 * The Ghost Orb: the app's own mark. Pure CSS, one soft light — it never
 * carries text and never sits behind body copy.
 */

export type OrbState = 'idle' | 'thinking' | 'success' | 'error';
export type OrbSize = 'sm' | 'md' | 'empty' | 'hero';

const SIZE_CLASS: Record<OrbSize, string> = {
  sm: 'orb orb--sm',
  md: 'orb',
  empty: 'orb orb--empty',
  hero: 'orb orb--hero',
};

export function Orb({
  size = 'md',
  state = 'idle',
  label,
}: {
  size?: OrbSize;
  state?: OrbState;
  label?: string;
}) {
  const decorative = label === undefined;
  return (
    <span
      className={SIZE_CLASS[size]}
      data-state={state}
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : label}
      aria-hidden={decorative ? true : undefined}
    />
  );
}
