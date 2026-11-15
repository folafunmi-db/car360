'use client';
import {Text,useI18n} from '@/components/i18n';


import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { Check, ChevronDown, SlidersHorizontal } from 'lucide-react';

export default function SystemFilter({ value, options, onChange, label = 'Filter by car system', heading = 'BROWSE BY SYSTEM', listLabel = 'Car systems', disabled = false }: {
  value: string;
  options: string[];
  onChange: (value: string) => void;
  /** Optional overrides so the same picker can be reused outside the parts library. */
  label?: string;
  heading?: string;
  listLabel?: string;
  disabled?: boolean;
}) {
 const {t}=useI18n();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const id = useId();

  useEffect(() => {
    if (!open) return;
    const dismiss = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', dismiss);
    return () => document.removeEventListener('pointerdown', dismiss);
  }, [open]);

  useEffect(() => {
    if (open) document.getElementById(`${id}-${active}`)?.scrollIntoView({ block: 'nearest' });
  }, [active, id, open]);

  function reveal() {
    setActive(Math.max(0, options.indexOf(value)));
    setOpen(true);
  }

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === 'Tab') { setOpen(false); return; }
    if (event.key === 'Escape') {
      if (open) { event.preventDefault(); event.stopPropagation(); setOpen(false); }
      return;
    }
    if (['ArrowDown', 'ArrowUp', 'Home', 'End', 'Enter', ' '].includes(event.key)) {
      event.preventDefault();
      if (!open) { reveal(); return; }
      if (event.key === 'Enter' || event.key === ' ') {
        onChange(options[active]);
        setOpen(false);
      } else if (event.key === 'Home') setActive(0);
      else if (event.key === 'End') setActive(options.length - 1);
      else setActive(index => (index + (event.key === 'ArrowDown' ? 1 : -1) + options.length) % options.length);
    } else if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      const match = options.findIndex(option => t(option).toLowerCase().startsWith(event.key.toLowerCase()));
      if (match >= 0) { event.preventDefault(); setActive(match); setOpen(true); }
    }
  }

  return <div className="system-filter" ref={root} onBlur={event => {
    if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
  }}>
    <button type="button" className="system-filter-trigger" role="combobox"
      aria-label={t(label)} aria-haspopup="listbox" disabled={disabled} aria-expanded={open}
      aria-controls={id} aria-activedescendant={open ? `${id}-${active}` : undefined}
      onKeyDown={onKeyDown} onClick={() => open ? setOpen(false) : reveal()}>
      <SlidersHorizontal size={12} aria-hidden="true"/><span><Text value={value}/></span>
      <ChevronDown className="system-filter-chevron" size={13} aria-hidden="true"/>
    </button>
    <div className="system-filter-menu" data-open={open} aria-hidden={!open} inert={!open}>
      <span className="system-filter-heading" aria-hidden="true"><Text value={heading}/></span>
      <ul id={id} role="listbox" aria-label={t(listLabel)}>
        {options.map((option, index) => <li key={option} id={`${id}-${index}`}
          role="option" aria-selected={value === option}
          className={active === index ? 'is-active' : ''}
          onPointerMove={() => setActive(index)} onMouseDown={event => event.preventDefault()}
          onClick={() => { onChange(option); setOpen(false); }}>
          <span><Text value={option}/></span>{value === option && <Check size={13} aria-hidden="true"/>}
        </li>)}
      </ul>
    </div>
  </div>;
}
