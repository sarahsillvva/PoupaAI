import React, { useState } from 'react';
import { Check, Info, Plus } from 'lucide-react';
import { CATEGORY_NAME_IN_USE } from '../constants';
import type { CustomCategory } from '../types';
import { useViewportDialog, viewportDialogPosition } from './common/useViewportDialog';

const palette = [
  { name: 'Lilás', color: '#A78BFA' },
  { name: 'Azul', color: '#60A5FA' },
  { name: 'Verde', color: '#4ADE80' },
  { name: 'Amarelo', color: '#FBBF24' },
  { name: 'Coral', color: '#FB7185' },
];

const channels = ['Vermelho', 'Verde', 'Azul'];

interface ExpenseCategoryDialogProps {
  category?: CustomCategory;
  onSave: (category: Omit<CustomCategory, 'id'>, id?: string) => Promise<string | CustomCategory>;
  onSaved: (category: CustomCategory) => void;
  onClose: () => void;
  returnLabel: string;
}

const ExpenseCategoryDialog = ({ category, onSave, onSaved, onClose, returnLabel }: ExpenseCategoryDialogProps) => {
  const dialog = useViewportDialog();
  const [name, setName] = useState(category?.name ?? '');
  const [color, setColor] = useState(category?.color.toUpperCase() ?? palette[0].color);
  const [showPicker, setShowPicker] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const nameInUse = error === CATEGORY_NAME_IN_USE;
  const title = category ? 'Editar categoria' : 'Criar categoria';
  const customColor = !palette.some(item => item.color === color);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedName = name.trim().replace(/\s+/g, ' ');
    if (!trimmedName || saving) return;
    setSaving(true);
    setError('');
    try {
      const saved = await onSave({ name: trimmedName, color }, category?.id);
      if (typeof saved === 'string') {
        setError(saved);
        return;
      }
      onSaved(saved);
    } catch {
      setError('Não foi possível salvar a categoria. Tente novamente.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <dialog
      ref={dialog}
      aria-labelledby="expense-category-title"
      onCancel={event => {
        event.preventDefault();
        if (!saving) onClose();
      }}
      className={`${viewportDialogPosition} w-[calc(100%-1.5rem)] max-w-[350px] rounded-[18px] border border-gray-200 bg-white p-[18px] text-gray-900 shadow-xl backdrop:bg-black/45 dark:border-[#354156] dark:bg-[#1f2937] dark:text-gray-100`}
    >
      <h2 id="expense-category-title" className="text-xl font-bold tracking-tight">{title}</h2>
      <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
        {category ? 'As despesas vinculadas continuam nesta categoria.' : 'Você volta à despesa com a categoria selecionada.'}
      </p>

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <div>
          <label htmlFor="expense-category-name" className="block text-sm font-medium">Nome da categoria</label>
          <input
            autoFocus id="expense-category-name" required maxLength={50} value={name} disabled={saving}
            aria-invalid={nameInUse}
            aria-describedby={nameInUse ? 'expense-category-name-error' : undefined}
            onChange={event => {
              setName(event.target.value);
              if (nameInUse) setError('');
            }}
            className={`mt-1.5 h-11 w-full rounded-lg border bg-white px-3 text-base focus:outline-none focus:ring-2 focus:ring-indigo-500/50 sm:text-sm dark:bg-[#293443] ${nameInUse ? 'border-amber-500 dark:border-amber-400' : 'border-gray-300 dark:border-[#495568]'}`}
          />
          {nameInUse && (
            <p id="expense-category-name-error" role="alert" className="mt-2 flex items-start gap-2 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
              <Info aria-hidden="true" size={15} className="shrink-0" />
              <span>{error}</span>
            </p>
          )}
        </div>

        <fieldset disabled={saving}>
          <legend className="text-sm font-medium">Cor da categoria</legend>
          <div className="mt-2 grid grid-cols-6 gap-2">
            {palette.map(item => (
              <button
                key={item.color} type="button" aria-label={item.name} aria-pressed={color === item.color}
                onClick={() => {
                  setColor(item.color);
                  setShowPicker(false);
                }}
                className="grid aspect-square min-w-0 place-items-center rounded-lg border border-gray-300 bg-gray-50 hover:border-indigo-500 focus-visible:ring-2 focus-visible:ring-indigo-500 aria-pressed:border-indigo-500 dark:border-[#354156] dark:bg-[#1a222e] dark:aria-pressed:border-indigo-400"
              >
                <span className="grid size-6 place-items-center rounded-full text-gray-900" style={{ backgroundColor: item.color }}>
                  {color === item.color && <Check aria-hidden="true" size={14} />}
                </span>
              </button>
            ))}
            <button
              type="button" aria-label="Escolher cor personalizada" aria-expanded={showPicker} aria-controls="expense-category-color-picker"
              onClick={() => setShowPicker(open => !open)}
              className={`grid aspect-square min-w-0 place-items-center rounded-lg border border-gray-300 text-indigo-700 hover:border-indigo-500 focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-[#354156] dark:text-indigo-200 ${customColor ? 'border-indigo-500 dark:border-indigo-400' : ''}`}
            >
              <span className="grid size-6 place-items-center rounded-full" style={{ backgroundColor: customColor ? color : undefined }}>
                <Plus aria-hidden="true" size={16} className={customColor ? 'rounded-full bg-gray-900/70 text-white' : ''} />
              </span>
            </button>
          </div>

          {showPicker && (
            <div id="expense-category-color-picker" className="mt-3 space-y-2 rounded-lg border border-gray-200 bg-gray-50 p-3 dark:border-[#354156] dark:bg-[#1a222e]">
              <p className="text-sm font-medium">Cor personalizada</p>
              {channels.map((channel, index) => {
                const offset = index * 2 + 1;
                const before = color.slice(0, offset);
                const after = color.slice(offset + 2);
                return (
                  <label key={channel} className="block text-xs text-gray-600 dark:text-gray-300">
                    {channel}
                    <input
                      type="range" min={0} max={255} value={parseInt(color.slice(offset, offset + 2), 16)}
                      onChange={event => setColor(before + Number(event.target.value).toString(16).padStart(2, '0').toUpperCase() + after)}
                      style={{ backgroundImage: `linear-gradient(to right, ${before}00${after}, ${before}FF${after})` }}
                      className="mt-1 block h-4 w-full cursor-pointer appearance-none rounded-full border border-gray-300 focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-[#495568] [&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-gray-800 [&::-webkit-slider-thumb]:bg-white [&::-moz-range-thumb]:size-3 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-gray-800 [&::-moz-range-thumb]:bg-white"
                    />
                  </label>
                );
              })}
              <button type="button" onClick={() => setShowPicker(false)} className="rounded text-xs font-semibold text-indigo-700 hover:underline focus-visible:ring-2 focus-visible:ring-indigo-500 dark:text-indigo-300">Concluir escolha</button>
            </div>
          )}
        </fieldset>

        <div className="flex items-center justify-between gap-3 rounded-lg border border-gray-200 bg-gray-50 px-3 py-3 text-sm dark:border-[#354156] dark:bg-[#1a222e]">
          <span className="text-gray-500 dark:text-gray-400">Prévia</span>
          <span className="flex min-w-0 items-center gap-2 font-medium">
            <span aria-hidden="true" className="size-2.5 shrink-0 rounded-full ring-1 ring-inset ring-black/20 dark:ring-white/20" style={{ backgroundColor: color }} />
            <span className="truncate">{name.trim() || 'Categoria'}</span>
          </span>
        </div>
        <p className="text-xs text-gray-500 dark:text-gray-400">A cor aparece no gráfico por categoria. A despesa continua contando no grupo do orçamento.</p>
        {error && !nameInUse && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/30 dark:text-red-300">{error}</p>}

        <div className="flex flex-wrap gap-2.5 text-sm font-semibold">
          <button type="button" disabled={saving} onClick={onClose} className="min-h-11 rounded-lg border border-gray-300 px-3 hover:bg-gray-50 focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:opacity-50 dark:border-[#495568] dark:bg-[#293443] dark:hover:bg-gray-700">
            {returnLabel}
          </button>
          <button type="submit" disabled={saving || !name.trim()} className="min-h-11 flex-1 rounded-lg bg-indigo-600 px-3 text-white hover:bg-indigo-700 focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:opacity-50 dark:bg-[#5541d8] dark:hover:bg-indigo-600">
            {saving ? 'Salvando...' : category ? 'Salvar categoria' : title}
          </button>
        </div>
      </form>
    </dialog>
  );
};

export default ExpenseCategoryDialog;
