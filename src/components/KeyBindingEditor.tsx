import { useEffect, useMemo, useRef, useState } from 'react';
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

interface BindingSelectOption {
  label: string;
  value: string;
}

interface BindingSelectProps {
  label: string;
  onChange: (value: string) => void;
  options: BindingSelectOption[];
  value: string;
}

function BindingSelect({ label, onChange, options, value }: BindingSelectProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const selectedOption = options.find((option) => option.value === value) ?? options[0];

  useEffect(() => {
    if (!open) {
      return undefined;
    }

    const onPointerDown = (event: PointerEvent) => {
      if (rootRef.current?.contains(event.target as Node)) {
        return;
      }

      setOpen(false);
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };

    window.addEventListener('pointerdown', onPointerDown, true);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown, true);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return (
    <div className={styles.bindingSelectShell} ref={rootRef}>
      <button
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label={label}
        className={`${styles.bindingSelectTrigger} ${open ? styles.bindingSelectTriggerOpen : ''}`}
        onClick={() => setOpen((current) => !current)}
        type="button"
      >
        <span className={styles.bindingSelectValue}>{selectedOption.label}</span>
        <span className={styles.bindingSelectChevron} />
      </button>
      {open ? (
        <div aria-label={label} className={styles.bindingSelectMenu} role="listbox">
          {options.map((option) => {
            const active = option.value === value;

            return (
              <button
                aria-selected={active}
                className={`${styles.bindingSelectOption} ${active ? styles.bindingSelectOptionActive : ''}`}
                key={option.value}
                onClick={() => {
                  onChange(option.value);
                  setOpen(false);
                }}
                role="option"
                type="button"
              >
                {option.label}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

export function KeyBindingEditor() {
  const { t } = useTranslation();
  const keyBindings = useSettingsStore((state) => state.keyBindings);
  const setKeyBinding = useSettingsStore((state) => state.setKeyBinding);
  const resetBindings = useSettingsStore((state) => state.resetBindings);
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  const [keyCount, setKeyCount] = useState(4);
  const [recordingIndex, setRecordingIndex] = useState<number | null>(null);
  const [pendingCode, setPendingCode] = useState<string | null>(null);
  const activeChipRef = useRef<HTMLButtonElement | null>(null);
  const bindingKey = `${difficulty}_${keyCount}`;

  const bindings = useMemo(
    () => keyBindings[bindingKey] ?? DEFAULT_KEY_BINDINGS[bindingKey],
    [bindingKey, keyBindings],
  );

  useEffect(() => {
    setRecordingIndex(null);
    setPendingCode(null);
  }, [bindingKey]);

  useEffect(() => {
    if (recordingIndex === null) {
      return undefined;
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.repeat) {
        return;
      }

      if (event.key === 'Escape') {
        event.preventDefault();
        setRecordingIndex(null);
        setPendingCode(null);
        return;
      }

      event.preventDefault();
      const code = event.code === 'Space' ? 'Space' : event.code;
      if (bindings.some((binding, index) => index !== recordingIndex && binding === code)) {
        return;
      }
      setPendingCode(code);
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [bindings, recordingIndex]);

  useEffect(() => {
    if (recordingIndex === null) {
      return undefined;
    }

    const onPointerDown = (event: PointerEvent) => {
      if (activeChipRef.current?.contains(event.target as Node)) {
        return;
      }

      if (pendingCode) {
        setKeyBinding(bindingKey, recordingIndex, pendingCode);
      }

      setRecordingIndex(null);
      setPendingCode(null);
    };

    window.addEventListener('pointerdown', onPointerDown, true);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown, true);
    };
  }, [bindingKey, pendingCode, recordingIndex, setKeyBinding]);

  const formatBindingLabel = (code: string) =>
    code === 'Space' ? t('settings.spaceKey') : formatKeyCode(code);

  const beginRecording = (index: number) => {
    if (recordingIndex === index) {
      return;
    }

    if (recordingIndex !== null && pendingCode) {
      setKeyBinding(bindingKey, recordingIndex, pendingCode);
    }

    setRecordingIndex(index);
    setPendingCode(null);
  };
  const difficultyOptions: BindingSelectOption[] = [
    { value: 'easy', label: t('difficulty.easy') },
    { value: 'hard', label: t('difficulty.hard') },
    { value: 'expert', label: t('difficulty.expert') },
  ];
  const keyCountOptions: BindingSelectOption[] = KEY_COUNT_OPTIONS[difficulty].map((count) => ({
    value: String(count),
    label: String(count),
  }));

  return (
    <div className={styles.bindingEditor}>
      <div className={styles.bindingFilters}>
        <div className={styles.bindingFilterGroup}>
          <BindingSelect
            label={t('settings.bindings')}
            onChange={(value) => {
              const next = value as Difficulty;
              setDifficulty(next);
              setKeyCount(KEY_COUNT_OPTIONS[next][0]);
            }}
            options={difficultyOptions}
            value={difficulty}
          />
          <BindingSelect
            label={t('gameplay.keyHints')}
            onChange={(value) => setKeyCount(Number(value))}
            options={keyCountOptions}
            value={String(keyCount)}
          />
        </div>
        <button className={styles.secondaryButton} onClick={resetBindings} type="button">
          {t('settings.resetBindings')}
        </button>
      </div>
      <div className={styles.bindingGrid}>
        {bindings.map((code, index) => (
          <button
            className={`${styles.bindingChip} ${recordingIndex === index ? styles.bindingChipRecording : ''}`}
            key={`${bindingKey}_${index}`}
            onClick={() => beginRecording(index)}
            ref={(node) => {
              if (recordingIndex === index) {
                activeChipRef.current = node;
              }
            }}
            type="button"
          >
            <span>{t('settings.bindingLane', { index: index + 1 })}</span>
            <strong>{formatBindingLabel(recordingIndex === index && pendingCode ? pendingCode : code)}</strong>
            <em className={styles.bindingChipHint}>
              {recordingIndex === index
                ? pendingCode
                  ? t('settings.bindingPending')
                  : t('settings.bindingRecording')
                : '\u00A0'}
            </em>
          </button>
        ))}
      </div>
    </div>
  );
}
