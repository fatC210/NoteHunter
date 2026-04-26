import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { DEFAULT_KEY_BINDINGS } from '../constants';
import { useSettingsStore } from '../stores/useSettingsStore';
import type { Difficulty } from '../types';
import { formatKeyCode } from '../utils/helpers';
import styles from '../styles/Forms.module.css';

const KEY_COUNT_OPTIONS: Record<Difficulty, number[]> = {
  easy: [4, 5, 6],
  hard: [6, 7, 8],
  expert: [7, 8, 9],
};

export function KeyBindingEditor() {
  const { t } = useTranslation();
  const keyBindings = useSettingsStore((state) => state.keyBindings);
  const setKeyBinding = useSettingsStore((state) => state.setKeyBinding);
  const resetBindings = useSettingsStore((state) => state.resetBindings);
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  const [keyCount, setKeyCount] = useState(4);
  const [recordingIndex, setRecordingIndex] = useState<number | null>(null);
  const bindingKey = `${difficulty}_${keyCount}`;

  const bindings = useMemo(
    () => keyBindings[bindingKey] ?? DEFAULT_KEY_BINDINGS[bindingKey],
    [bindingKey, keyBindings],
  );

  useEffect(() => {
    if (recordingIndex === null) {
      return undefined;
    }

    const onKeyDown = (event: KeyboardEvent) => {
      event.preventDefault();
      const code = event.code === 'Space' ? 'Space' : event.code;
      if (bindings.includes(code)) {
        return;
      }
      setKeyBinding(bindingKey, recordingIndex, code);
      setRecordingIndex(null);
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [bindingKey, bindings, recordingIndex, setKeyBinding]);

  return (
    <div className={styles.bindingEditor}>
      <div className={styles.bindingFilters}>
        <select onChange={(event) => {
          const next = event.target.value as Difficulty;
          setDifficulty(next);
          setKeyCount(KEY_COUNT_OPTIONS[next][0]);
        }} value={difficulty}>
          <option value="easy">{t('difficulty.easy')}</option>
          <option value="hard">{t('difficulty.hard')}</option>
          <option value="expert">{t('difficulty.expert')}</option>
        </select>
        <select onChange={(event) => setKeyCount(Number(event.target.value))} value={keyCount}>
          {KEY_COUNT_OPTIONS[difficulty].map((count) => (
            <option key={count} value={count}>
              {count}
            </option>
          ))}
        </select>
        <button className={styles.secondaryButton} onClick={resetBindings} type="button">
          {t('settings.resetBindings')}
        </button>
      </div>
      <div className={styles.bindingGrid}>
        {bindings.map((code, index) => (
          <button
            className={`${styles.bindingChip} ${recordingIndex === index ? styles.bindingChipRecording : ''}`}
            key={`${bindingKey}_${index}`}
            onClick={() => setRecordingIndex(index)}
            type="button"
          >
            <span>{t('settings.bindingLane', { index: index + 1 })}</span>
            <strong>
              {recordingIndex === index
                ? '...'
                : code === 'Space'
                  ? t('settings.spaceKey')
                  : formatKeyCode(code)}
            </strong>
          </button>
        ))}
      </div>
    </div>
  );
}
