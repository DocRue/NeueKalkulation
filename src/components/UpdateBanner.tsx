import { useRegisterSW } from 'virtual:pwa-register/react';
import { RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';

/**
 * Zeigt einen Banner wenn eine neue App-Version verfügbar ist.
 * Der Service Worker prüft im Hintergrund alle 60 s auf Updates.
 */
export function UpdateBanner() {
  const {
    needRefresh: [needRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(swUrl, r) {
      if (!r) return;
      // Alle 60 s auf neue Version prüfen
      setInterval(async () => {
        if (!r.installing && navigator?.onLine) {
          await r.update();
        }
      }, 60_000);
    },
  });

  if (!needRefresh) return null;

  return (
    <div className="sticky top-14 md:top-16 z-40 w-full bg-primary text-primary-foreground py-2 px-4">
      <div className="container mx-auto max-w-5xl flex items-center justify-between gap-3">
        <p className="text-sm font-medium">
          🎉 Neue Version verfügbar
        </p>
        <Button
          size="sm"
          variant="secondary"
          className="shrink-0 gap-2"
          onClick={() => updateServiceWorker(true)}
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Jetzt aktualisieren
        </Button>
      </div>
    </div>
  );
}
