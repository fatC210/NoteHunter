import { useEffect, useState } from 'react';
import { ensureBuiltInSongs } from '../db/songDB';

export function useBootstrap(): { ready: boolean; error?: string } {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string>();

  useEffect(() => {
    let cancelled = false;

    ensureBuiltInSongs()
      .then(() => {
        if (!cancelled) {
          setReady(true);
        }
      })
      .catch((reason) => {
        if (!cancelled) {
          setError(reason instanceof Error ? reason.message : 'Bootstrap failed');
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return { ready, error };
}
