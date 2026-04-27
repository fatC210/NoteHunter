import { useEffect, useRef, useState } from 'react';
import styles from '../styles/Forms.module.css';

export interface SelectFieldOption {
  label: string;
  value: string;
}

interface SelectFieldProps {
  className?: string;
  label: string;
  onChange: (value: string) => void;
  options: SelectFieldOption[];
  value: string;
}

export function SelectField({ className, label, onChange, options, value }: SelectFieldProps) {
  const [open, setOpen] = useState(false);
  const [menuDirection, setMenuDirection] = useState<'down' | 'up'>('down');
  const [menuMaxHeight, setMenuMaxHeight] = useState<number>(240);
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

  useEffect(() => {
    if (!open) {
      return undefined;
    }

    const updateMenuPlacement = () => {
      const rect = rootRef.current?.getBoundingClientRect();
      if (!rect) {
        return;
      }

      const viewportPadding = 16;
      const gap = 10;
      const availableBelow = window.innerHeight - rect.bottom - viewportPadding - gap;
      const availableAbove = rect.top - viewportPadding - gap;
      const shouldOpenUp = availableBelow < 180 && availableAbove > availableBelow;
      const nextMaxHeight = Math.max(132, Math.min(280, shouldOpenUp ? availableAbove : availableBelow));

      setMenuDirection(shouldOpenUp ? 'up' : 'down');
      setMenuMaxHeight(nextMaxHeight);
    };

    updateMenuPlacement();
    window.addEventListener('resize', updateMenuPlacement);
    window.addEventListener('scroll', updateMenuPlacement, true);
    return () => {
      window.removeEventListener('resize', updateMenuPlacement);
      window.removeEventListener('scroll', updateMenuPlacement, true);
    };
  }, [open]);

  return (
    <div
      className={[styles.bindingSelectShell, className].filter(Boolean).join(' ')}
      ref={rootRef}
    >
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
        <div
          aria-label={label}
          className={`${styles.bindingSelectMenu} ${menuDirection === 'up' ? styles.bindingSelectMenuUp : ''}`}
          role="listbox"
          style={{ maxHeight: `${menuMaxHeight}px` }}
        >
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
