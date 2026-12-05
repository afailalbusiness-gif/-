import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

export interface SlidingSegmentOption<T extends string> {
  value: T;
  label: React.ReactNode;
  icon?: React.ReactNode;
  pillClassName?: string;
  pillStyle?: React.CSSProperties;
  activeTextClassName?: string;
  inactiveTextClassName?: string;
}

interface SlidingSegmentedControlProps<T extends string> {
  value: T;
  options: SlidingSegmentOption<T>[];
  onChange: (value: T) => void;
  className?: string;
  buttonClassName?: string;
  defaultPillClassName?: string;
  ariaLabel?: string;
  columns?: 2 | 3 | 4;
}

export function SlidingSegmentedControl<T extends string>({
  value,
  options,
  onChange,
  className = '',
  buttonClassName = '',
  defaultPillClassName = 'bg-indigo-600 shadow-[0_4px_14px_rgba(99,102,241,0.36)]',
  ariaLabel,
  columns,
}: SlidingSegmentedControlProps<T>) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const btnRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const hasMeasuredRef = useRef(false);
  const [animate, setAnimate] = useState(false);
  const [rect, setRect] = useState<{
    left: number;
    top: number;
    width: number;
    height: number;
    ready: boolean;
  }>({ left: 0, top: 0, width: 0, height: 0, ready: false });

  const measure = useCallback(() => {
    const wrap = wrapRef.current;
    const btn = btnRefs.current[value];
    if (!wrap || !btn) return;
    const wRect = wrap.getBoundingClientRect();
    const bRect = btn.getBoundingClientRect();
    const width = bRect.width;
    const height = bRect.height;
    if (width <= 0 || height <= 0) return;
    const left = bRect.left - wRect.left + wrap.scrollLeft;
    const top = bRect.top - wRect.top + wrap.scrollTop;
    setRect({ left, top, width, height, ready: true });
    if (!hasMeasuredRef.current) {
      hasMeasuredRef.current = true;
      requestAnimationFrame(() => setAnimate(true));
    }
  }, [value]);

  useLayoutEffect(() => {
    measure();
  }, [measure, options.length]);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap || typeof ResizeObserver === 'undefined') {
      const onResize = () => measure();
      window.addEventListener('resize', onResize);
      return () => window.removeEventListener('resize', onResize);
    }
    const ro = new ResizeObserver(() => measure());
    ro.observe(wrap);
    Object.values(btnRefs.current).forEach((el) => {
      if (el) ro.observe(el);
    });
    return () => ro.disconnect();
  }, [measure, options]);

  const activeOpt = options.find((o) => o.value === value);
  const colsClass =
    columns === 2
      ? 'grid-cols-2'
      : columns === 4
        ? 'grid-cols-2 sm:grid-cols-4'
        : columns === 3
          ? 'grid-cols-3'
          : options.length === 2
            ? 'grid-cols-2'
            : options.length === 4
              ? 'grid-cols-2 sm:grid-cols-4'
              : 'grid-cols-3';

  return (
    <div
      ref={wrapRef}
      role="tablist"
      aria-label={ariaLabel}
      className={`relative grid ${colsClass} gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 ${className}`}
    >
      {rect.ready && (
        <span
          aria-hidden="true"
          style={{
            left: 0,
            top: 0,
            width: `${rect.width}px`,
            height: `${rect.height}px`,
            transform: `translate3d(${rect.left}px, ${rect.top}px, 0)`,
            ...(activeOpt?.pillStyle || {}),
          }}
          className={`pointer-events-none absolute z-0 rounded-lg ${
            animate ? 'transition-all duration-300 ease-out' : ''
          } ${activeOpt?.pillClassName || defaultPillClassName}`}
        />
      )}

      {options.map((opt) => {
        const isActive = opt.value === value;
        const activeText = opt.activeTextClassName || 'text-white';
        const inactiveText =
          opt.inactiveTextClassName || 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white';

        return (
          <button
            key={opt.value}
            ref={(el) => {
              btnRefs.current[opt.value] = el;
            }}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(opt.value)}
            className={`relative z-10 py-2 px-2 sm:px-3 rounded-lg text-[11px] sm:text-xs font-extrabold flex items-center justify-center gap-1.5 text-center leading-tight transition-all duration-200 active:scale-95 cursor-pointer select-none ${
              isActive ? activeText : inactiveText
            } ${buttonClassName}`}
          >
            {opt.icon}
            <span className="whitespace-normal break-words leading-tight text-center">{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}
