import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { useBodyScrollLock } from '../utils/scrollLock';

export interface CustomSelectOption<T extends string> {
  value: T;
  label: string;
  description?: string;
}

interface CustomSelectProps<T extends string> {
  value: T;
  options: CustomSelectOption<T>[];
  onChange: (value: T) => void;
  id?: string;
  ariaLabel?: string;
  className?: string;
  buttonClassName?: string;
  direction?: 'auto' | 'up' | 'down';
}

export function CustomSelect<T extends string>({
  value,
  options,
  onChange,
  id,
  ariaLabel,
  className = '',
  buttonClassName = '',
  direction = 'auto',
}: CustomSelectProps<T>) {
  const [open, setOpen] = useState(false);
  const [openUp, setOpenUp] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);

  useBodyScrollLock(open);

  const selected = options.find((o) => o.value === value) || options[0];

  useLayoutEffect(() => {
    if (!open || typeof window === 'undefined') return;
    if (direction === 'up') {
      setOpenUp(true);
      return;
    }
    if (direction === 'down') {
      setOpenUp(false);
      return;
    }
    const rect = rootRef.current?.getBoundingClientRect();
    if (!rect) return;
    const spaceBelow = window.innerHeight - rect.bottom;
    const spaceAbove = rect.top;
    setOpenUp(spaceBelow < 240 && spaceAbove > spaceBelow);
  }, [open, direction]);

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className={`relative ${className}`}>
      <button
        id={id}
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-2xl border border-slate-200 dark:border-slate-700/90 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-100 hover:border-indigo-500/70 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all cursor-pointer text-start shadow-xs ${buttonClassName}`}
      >
        <span className="font-semibold break-words text-start min-w-0 flex-1">{selected?.label}</span>
        <ChevronDown
          className={`w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0 transition-transform duration-200 ${open ? 'rotate-180 text-indigo-500' : ''}`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          style={{ overscrollBehavior: 'contain', touchAction: 'pan-y' }}
          className={`absolute z-[70] w-full min-w-[210px] rounded-2xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 shadow-2xl p-1.5 space-y-0.5 max-h-64 overflow-y-auto overscroll-contain touch-pan-y ${
            openUp ? 'bottom-full mb-1.5' : 'top-full mt-1.5'
          }`}
        >
          {options.map((opt) => {
            const active = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-start text-xs sm:text-sm transition-colors cursor-pointer ${
                  active
                    ? 'bg-indigo-500/12 text-indigo-600 dark:text-indigo-400 font-bold'
                    : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/80'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="break-words leading-snug">{opt.label}</div>
                  {opt.description && (
                    <div className="text-[11px] font-normal text-slate-500 dark:text-slate-400 break-words leading-snug mt-0.5">
                      {opt.description}
                    </div>
                  )}
                </div>
                {active && <Check className="w-4 h-4 shrink-0 text-indigo-600 dark:text-indigo-400" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
