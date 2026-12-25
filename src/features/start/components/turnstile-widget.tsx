import { useEffect, useRef, useState } from 'react';

import { Button } from '@/components/ui/button';
import { FieldDescription } from '@/components/ui/field';
import { useStartCopy } from '@/features/start/components/start-copy';
import { type Locale } from '@/i18n/messages';

interface TurnstileRenderOptions {
  sitekey: string;
  language: string;
  theme: 'light' | 'dark';
  size: 'flexible';
  callback: (token: string) => void;
  'expired-callback': () => void;
  'error-callback': () => void;
}

interface TurnstileApi {
  render: (container: HTMLElement, options: TurnstileRenderOptions) => string | undefined;
  remove: (widgetId: string) => void;
}

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

export const TURNSTILE_SCRIPT_URL =
  'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

let scriptPromise: Promise<TurnstileApi> | null = null;

/** Loads Cloudflare's script once, and only on the page that renders the widget. */
function loadTurnstile(): Promise<TurnstileApi> {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  scriptPromise ??= new Promise<TurnstileApi>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = TURNSTILE_SCRIPT_URL;
    script.async = true;
    script.defer = true;
    script.addEventListener('load', () => {
      if (window.turnstile) resolve(window.turnstile);
      else reject(new Error('Turnstile did not load.'));
    });
    script.addEventListener('error', () => reject(new Error('Turnstile did not load.')));
    document.head.appendChild(script);
  }).catch((error: unknown) => {
    // Let a later mount try again.
    scriptPromise = null;
    throw error;
  });
  return scriptPromise;
}

interface TurnstileWidgetProps {
  siteKey: string;
  locale: Locale;
  /** Receives the token, or `''` when it expires or the check fails. */
  onToken: (token: string) => void;
}

type TurnstileStatus = 'loading' | 'ready' | 'error';

/**
 * Cloudflare Turnstile, rendered explicitly into its container, with a
 * loading line and, when the script or the widget fails, an error line and a
 * retry that renders it again. Remount it (change its `key`) to get a fresh
 * token after a failed submit.
 */
export function TurnstileWidget({ siteKey, locale, onToken }: TurnstileWidgetProps) {
  const copy = useStartCopy().contact.verification;
  const container = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<TurnstileStatus>('loading');
  const [attempt, setAttempt] = useState(0);

  // Syncs with an external widget: render it once the script is ready, remove it on unmount.
  useEffect(() => {
    const target = container.current;
    if (!target) return;
    let widgetId: string | undefined;
    let active = true;
    const fail = () => {
      onToken('');
      if (active) setStatus('error');
    };

    loadTurnstile()
      .then((turnstile) => {
        if (!active) return;
        widgetId = turnstile.render(target, {
          sitekey: siteKey,
          language: locale,
          theme: document.documentElement.classList.contains('dark') ? 'dark' : 'light',
          size: 'flexible',
          callback: onToken,
          'expired-callback': () => onToken(''),
          'error-callback': fail,
        });
        setStatus('ready');
      })
      .catch((error: unknown) => {
        console.error(error);
        fail();
      });

    return () => {
      active = false;
      if (widgetId) window.turnstile?.remove(widgetId);
    };
  }, [attempt, locale, onToken, siteKey]);

  return (
    <div className="grid gap-2">
      <div ref={container} data-turnstile data-status={status} className="min-h-16.5" />
      <div aria-live="polite" className="grid justify-items-start gap-2">
        {status === 'loading' ? <FieldDescription>{copy.loading}</FieldDescription> : null}
        {status === 'error' ? (
          <>
            <p className="text-sm text-destructive">{copy.error}</p>
            <Button
              type="button"
              variant="outline"
              size="touch"
              onClick={() => {
                setStatus('loading');
                setAttempt((value) => value + 1);
              }}
            >
              {copy.retry}
            </Button>
          </>
        ) : null}
      </div>
    </div>
  );
}
