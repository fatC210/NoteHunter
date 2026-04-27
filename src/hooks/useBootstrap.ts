import { useEffect, useState } from 'react';
import { validateElevenLabsApiKey } from '../api/elevenlabs';
import { ensureBuiltInSongs } from '../db/songDB';
import { useSettingsStore } from '../stores/useSettingsStore';

export function useBootstrap(): { ready: boolean; error?: string } {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string>();
  const apiKey = useSettingsStore((state) => state.apiKey);
  const apiKeyStatus = useSettingsStore((state) => state.apiKeyStatus);
  const setApiKeyStatus = useSettingsStore((state) => state.setApiKeyStatus);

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

  useEffect(() => {
    if (!apiKey.trim() || apiKeyStatus !== 'idle') {
      return;
    }

    let cancelled = false;
    setApiKeyStatus('validating');

    validateElevenLabsApiKey(apiKey).then((result) => {
      if (cancelled) {
        return;
      }

      setApiKeyStatus(result.valid ? 'valid' : 'invalid', result.message);
    });

    return () => {
      cancelled = true;
    };
  }, [apiKey, apiKeyStatus, setApiKeyStatus]);

  return { ready, error };
}
