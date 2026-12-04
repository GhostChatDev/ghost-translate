/**
 * One small message block, used for privacy notes, warnings and errors.
 * Errors are announced by screen readers; the rest are read in place.
 */
import type { ReactNode } from 'react';
import { AlertIcon, InfoIcon } from './icons';

export type NoticeTone = 'info' | 'warn' | 'error' | 'success';

const CLASS: Record<NoticeTone, string> = {
  info: 'notice',
  warn: 'notice notice--warn',
  error: 'notice notice--error',
  success: 'notice notice--success',
};

export function Notice({
  tone = 'info',
  title,
  children,
}: {
  tone?: NoticeTone;
  title?: string;
  children?: ReactNode;
}) {
  const alert = tone === 'error';
  return (
    <div className={CLASS[tone]} role={alert ? 'alert' : undefined}>
      <span aria-hidden="true" style={{ flex: '0 0 auto', marginTop: 1 }}>
        {alert ? <AlertIcon width={18} height={18} /> : <InfoIcon width={18} height={18} />}
      </span>
      <div>
        {title ? <strong>{title} </strong> : null}
        {children}
      </div>
    </div>
  );
}
