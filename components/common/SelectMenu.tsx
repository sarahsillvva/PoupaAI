import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Search, Settings2 } from 'lucide-react';
import { categorySearchText } from '../../utils/categorySearch';

interface SelectOption {
  value: string;
  label: string;
  color?: string;
}

interface SelectMenuProps {
  id: string;
  label: string;
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
  disabled?: boolean;
  onManage?: () => void;
}

const SelectMenu = ({ id, label, value, options, onChange, disabled, onManage }: SelectMenuProps) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [menuSpace, setMenuSpace] = useState<{ above: boolean; height: number; top?: number }>({ above: false, height: 300 });
  const container = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const selected = options.find(option => option.value === value);
  const pinned = onManage ? options.find(option => option.value === '') : undefined;
  const matches = options.filter(option => option !== pinned && categorySearchText(option.label).includes(categorySearchText(query)));

  useLayoutEffect(() => {
    const anchor = container.current as HTMLDivElement | null;
    if (!open || !anchor) return;
    const dialog = anchor.closest('dialog, [role="dialog"]');
    const viewport = window.visualViewport;
    const updateSpace = () => {
      const field = anchor.getBoundingClientRect();
      const bounds = dialog?.getBoundingClientRect();
      const top = Math.max(bounds?.top ?? 0, viewport?.offsetTop ?? 0);
      const bottom = Math.min(bounds?.bottom ?? window.innerHeight, viewport ? viewport.offsetTop + viewport.height : window.innerHeight);
      const below = Math.max(0, Math.floor(bottom - field.bottom - 12));
      const above = Math.max(0, Math.floor(field.top - top - 12));
      const opensAbove = below < (onManage ? 280 : 172) && above > below;
      const overlapsField = Math.max(above, below) < (onManage ? 176 : 56);
      const panelTop = overlapsField ? top - field.top + 6 : undefined;
      const height = overlapsField
        ? Math.max(0, Math.floor(bottom - field.top - panelTop - 6))
        : opensAbove ? above : below;
      setMenuSpace(current => current.above === opensAbove && current.height === height && current.top === panelTop
        ? current
        : { above: opensAbove, height, top: panelTop });
    };
    updateSpace();
    window.addEventListener('resize', updateSpace);
    dialog?.addEventListener('scroll', updateSpace, { passive: true });
    viewport?.addEventListener('resize', updateSpace);
    viewport?.addEventListener('scroll', updateSpace);
    return () => {
      window.removeEventListener('resize', updateSpace);
      dialog?.removeEventListener('scroll', updateSpace);
      viewport?.removeEventListener('resize', updateSpace);
      viewport?.removeEventListener('scroll', updateSpace);
    };
  }, [open, onManage]);

  useEffect(() => {
    if (!open) return;
    const optionsInList = list.current;
    const initial = optionsInList?.querySelector<HTMLButtonElement>('[aria-selected="true"]')
      ?? optionsInList?.querySelector<HTMLButtonElement>('button');
    (search.current ?? initial)?.focus({ preventScroll: true });

    const closeOnOutsidePress = (event: PointerEvent) => {
      if (!container.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', closeOnOutsidePress);
    return () => document.removeEventListener('pointerdown', closeOnOutsidePress);
  }, [open]);

  const close = () => {
    setOpen(false);
    trigger.current?.focus();
  };

  const renderOption = (option: SelectOption) => (
    <button
      key={option.value} type="button" role="option" tabIndex={-1} aria-selected={option.value === value}
      onClick={() => {
        onChange(option.value);
        close();
      }}
      className="flex min-h-10 w-full items-center gap-2 rounded-xl px-2.5 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 focus-visible:bg-gray-100 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-indigo-500 aria-selected:bg-indigo-50 aria-selected:text-indigo-700 dark:text-gray-100 dark:hover:bg-gray-700 dark:focus-visible:bg-gray-700 dark:aria-selected:bg-indigo-500/20 dark:aria-selected:text-indigo-200"
    >
      {option.color && <span aria-hidden="true" className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: option.color }} />}
      <span className="min-w-0 flex-1 break-words">{option.label}</span>
      {option.value === value && <Check aria-hidden="true" size={14} className="shrink-0" />}
    </button>
  );

  return (
    <div ref={container} className="relative mt-1.5" onBlur={event => {
      if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
    }}>
      <button
        ref={trigger} id={id} type="button" disabled={disabled}
        aria-label={label} aria-describedby={`${id}-value`} aria-haspopup="listbox" aria-expanded={open} aria-controls={open ? `${id}-options` : undefined}
        onClick={() => {
          setQuery('');
          setOpen(current => !current);
        }}
        onKeyDown={event => {
          if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            if (!open) setQuery('');
            setOpen(true);
          }
        }}
        className="flex h-11 w-full min-w-0 items-center gap-2 rounded-xl border border-gray-300 bg-white px-3 text-left text-sm text-gray-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:opacity-60 dark:border-[#495568] dark:bg-[#293443] dark:text-gray-100"
      >
        {selected?.color && <span aria-hidden="true" className="size-2.5 shrink-0 rounded-full ring-1 ring-inset ring-black/20 dark:ring-white/20" style={{ backgroundColor: selected.color }} />}
        <span id={`${id}-value`} className="min-w-0 flex-1 truncate">{selected?.label}</span>
        <ChevronDown aria-hidden="true" size={15} className={`shrink-0 text-gray-500 transition-transform dark:text-gray-400 ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && !disabled && (
        <div
          onKeyDown={event => {
            if (event.key === 'Escape') {
              event.preventDefault();
              close();
              return;
            }
            if (event.target === search.current) {
              if (event.key === 'Enter') event.preventDefault();
              if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
            } else if (!list.current?.contains(event.target as Node)) {
              return;
            }
            const optionElements = (list.current as HTMLDivElement | null)?.querySelectorAll<HTMLButtonElement>('[role="option"]');
            const buttons = Array.from(optionElements ?? []);
            const index = buttons.indexOf(document.activeElement as HTMLButtonElement);
            const next = { ArrowDown: index + 1, ArrowUp: index - 1, Home: 0, End: buttons.length - 1 }[event.key];
            if (next === undefined) return;
            event.preventDefault();
            buttons[Math.max(0, Math.min(next, buttons.length - 1))]?.focus();
          }}
          style={{ maxHeight: menuSpace.height, top: menuSpace.top }}
          className={`absolute right-0 z-20 flex min-w-full flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xl dark:border-[#495568] dark:bg-[#252f3e] ${menuSpace.top === undefined ? (menuSpace.above ? 'bottom-full mb-1.5' : 'top-full mt-1.5') : ''} ${onManage ? 'w-56' : 'left-0'}`}
        >
          {onManage && (
            <div className="shrink-0 p-2 pb-1">
              <label className="flex items-center gap-2 rounded-xl border border-gray-200 px-2.5 focus-within:ring-2 focus-within:ring-indigo-500 dark:border-[#495568] dark:bg-[#1f2937]">
                <Search aria-hidden="true" size={15} className="shrink-0 text-gray-500 dark:text-gray-400" />
                <input ref={search} type="search" aria-label="Buscar categoria" placeholder="Buscar categoria" value={query} onChange={event => setQuery(event.target.value)} className="h-9 min-w-0 flex-1 bg-transparent text-base text-gray-900 outline-none sm:text-sm dark:text-gray-100" />
              </label>
            </div>
          )}
          <div ref={list} id={`${id}-options`} role="listbox" aria-label={label} className="flex min-h-0 flex-col p-1.5">
            {pinned && renderOption(pinned)}
            <div role="presentation" className="select-menu-scroll min-h-0 max-h-40 overflow-y-auto overscroll-contain">
              {matches.map(renderOption)}
            </div>
          </div>
          {onManage && matches.length === 0 && (
            <p role="status" className="shrink-0 px-4 pb-3 text-xs text-gray-500 dark:text-gray-400">
              {query.trim() ? 'Nenhuma categoria encontrada.' : 'Nenhuma categoria cadastrada.'}
            </p>
          )}
          {onManage && (
            <div className="shrink-0 border-t border-gray-200 p-1.5 dark:border-[#495568]">
              <button type="button" onClick={() => {
                close();
                onManage();
              }} className="flex min-h-10 w-full items-center gap-2 rounded-xl px-2.5 text-left text-sm font-medium text-indigo-700 hover:bg-indigo-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-500 dark:text-indigo-300 dark:hover:bg-indigo-500/15">
                <Settings2 aria-hidden="true" size={16} /> Gerenciar categorias
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SelectMenu;
