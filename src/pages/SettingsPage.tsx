import type { CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import { validateElevenLabsApiKey } from '../api/elevenlabs';
import { KeyBindingEditor } from '../components/KeyBindingEditor';
import { clearSongs, ensureBuiltInSongs } from '../db/songDB';
import { useProgressStore } from '../stores/useProgressStore';
import { useSettingsStore } from '../stores/useSettingsStore';
import { useUiStore } from '../stores/useUiStore';
import styles from '../styles/App.module.css';

export function SettingsPage() {
  const { t } = useTranslation();
  const {
    apiKey,
    apiKeyStatus,
    apiKeyMessage,
    masterVolume,
    musicVolume,
    sfxVolume,
  } = useSettingsStore();
  const setApiKey = useSettingsStore((state) => state.setApiKey);
  const setApiKeyStatus = useSettingsStore((state) => state.setApiKeyStatus);
  const setVolume = useSettingsStore((state) => state.setVolume);
  const resetAllSettings = useSettingsStore((state) => state.resetAll);
  const resetProgress = useProgressStore((state) => state.resetProgress);
  const pushToast = useUiStore((state) => state.pushToast);
  const sliderStyle = (value: number): CSSProperties =>
    ({
      '--slider-percent': `${Math.round(value * 100)}%`,
    }) as CSSProperties;
  const apiStatusText =
    apiKeyStatus === 'valid'
      ? t('settings.apiValid')
      : apiKeyStatus === 'invalid'
        ? `${t('settings.apiInvalid')}: ${apiKeyMessage ?? ''}`
        : apiKeyStatus === 'validating'
          ? t('settings.apiValidating')
          : '';

  return (
    <section className={`${styles.pageSection} ${styles.settingsSection}`}>
      <div className={styles.pageHeader}>
        <h2>{t('settings.title')}</h2>
        <button
          className={styles.secondaryButton}
          onClick={async () => {
            resetAllSettings();
            resetProgress();
            await clearSongs();
            await ensureBuiltInSongs();
            pushToast(t('toast.resetDone'));
          }}
          type="button"
        >
          {t('settings.resetAll')}
        </button>
      </div>
      <div className={styles.settingsDashboard}>
        <div className={`${styles.panelCard} ${styles.settingsCard} ${styles.settingsApiCard}`}>
          <div className={styles.settingsCardHeader}>
            <h3>{t('settings.apiKey')}</h3>
          </div>
          <div className={styles.settingsApiStack}>
            <input
              className={styles.searchInput}
              onBlur={async () => {
                if (!apiKey.trim()) {
                  setApiKeyStatus('idle');
                  return;
                }

                setApiKeyStatus('validating');
                const result = await validateElevenLabsApiKey(apiKey);
                setApiKeyStatus(result.valid ? 'valid' : 'invalid', result.message);
              }}
              onChange={(event) => setApiKey(event.target.value)}
              placeholder={t('settings.apiPlaceholder')}
              type="password"
              value={apiKey}
            />
            {apiStatusText ? <p className={styles.settingsHintText}>{apiStatusText}</p> : null}
          </div>
        </div>
        <div className={`${styles.panelCard} ${styles.settingsCard} ${styles.settingsVolumeCard}`}>
          <div className={styles.settingsCardHeader}>
            <h3>{t('settings.volumes')}</h3>
          </div>
          <div className={styles.settingsVolumeStack}>
            <label className={styles.settingsSliderCompact}>
              <span>{t('settings.master')}</span>
              <input
                className={styles.settingsSliderTrack}
                max={1}
                min={0}
                onChange={(event) => setVolume('masterVolume', Number(event.target.value))}
                step={0.05}
                style={sliderStyle(masterVolume)}
                type="range"
                value={masterVolume}
              />
              <strong>{Math.round(masterVolume * 100)}</strong>
            </label>
            <label className={styles.settingsSliderCompact}>
              <span>{t('settings.music')}</span>
              <input
                className={styles.settingsSliderTrack}
                max={1}
                min={0}
                onChange={(event) => setVolume('musicVolume', Number(event.target.value))}
                step={0.05}
                style={sliderStyle(musicVolume)}
                type="range"
                value={musicVolume}
              />
              <strong>{Math.round(musicVolume * 100)}</strong>
            </label>
            <label className={styles.settingsSliderCompact}>
              <span>{t('settings.sfx')}</span>
              <input
                className={styles.settingsSliderTrack}
                max={1}
                min={0}
                onChange={(event) => setVolume('sfxVolume', Number(event.target.value))}
                step={0.05}
                style={sliderStyle(sfxVolume)}
                type="range"
                value={sfxVolume}
              />
              <strong>{Math.round(sfxVolume * 100)}</strong>
            </label>
          </div>
        </div>
        <div className={`${styles.panelCard} ${styles.settingsCard} ${styles.settingsBindingCard}`}>
          <div className={styles.settingsCardHeader}>
            <h3>{t('settings.bindings')}</h3>
          </div>
          <KeyBindingEditor />
        </div>
      </div>
    </section>
  );
}
