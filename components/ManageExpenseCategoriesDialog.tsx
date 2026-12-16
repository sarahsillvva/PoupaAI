import React, { useEffect, useRef, useState } from 'react';
import { Pencil, Search, Trash2, X } from 'lucide-react';
import type { CustomCategory } from '../types';
import { categorySearchText } from '../utils/categorySearch';
import { useViewportDialog, viewportDialogPosition } from './common/useViewportDialog';

interface ManageExpenseCategoriesDialogProps {
  categories: CustomCategory[];
  onEdit: (category: CustomCategory) => void;
  onDelete: (id: string) => Promise<string | undefined>;
  onClose: () => void;
}

const ManageExpenseCategoriesDialog = ({ categories, onEdit, onDelete, onClose }: ManageExpenseCategoriesDialogProps) => {
  const dialog = useViewportDialog();
  const search = useRef<HTMLInputElement>(null);
  const cancelButton = useRef<HTMLButtonElement>(null);
  const [query, setQuery] = useState('');
  const [pendingDelete, setPendingDelete] = useState<CustomCategory | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');
  const matches = categories.filter(category => categorySearchText(category.name).includes(categorySearchText(query)));

  const cancelDeletion = () => {
    setPendingDelete(null);
  };

  useEffect(() => {
    (pendingDelete ? cancelButton.current : search.current)?.focus();
  }, [pendingDelete]);

  const confirmDeletion = async () => {
    if (!pendingDelete || deleting) return;
    setDeleting(true);
    setError('');
    try {
      const message = await onDelete(pendingDelete.id);
      if (message) {
        setError(message);
        return;
      }
      cancelDeletion();
    } catch {
      setError('Não foi possível excluir a categoria. Tente novamente.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <dialog
      ref={dialog}
      aria-labelledby="manage-categories-title"
      onCancel={event => {
        event.preventDefault();
        if (deleting) return;
        if (pendingDelete) cancelDeletion();
        else onClose();
      }}
      className={`${viewportDialogPosition} w-[calc(100%-1.5rem)] max-w-sm rounded-2xl border border-gray-200 bg-white p-4 text-gray-900 shadow-xl backdrop:bg-black/45 dark:border-[#354156] dark:bg-[#1f2937] dark:text-gray-100`}
    >
      <header className="flex items-center justify-between gap-2">
        <h2 id="manage-categories-title" className="text-lg font-bold">Gerenciar categorias</h2>
        <button type="button" aria-label="Fechar gerenciamento" disabled={deleting} onClick={onClose} className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:opacity-50 dark:text-gray-400 dark:hover:bg-gray-700">
          <X aria-hidden="true" size={18} />
        </button>
      </header>

      <div hidden={!!pendingDelete}>
        <label className="my-3 flex items-center gap-2 rounded-xl border border-gray-300 px-3 focus-within:ring-2 focus-within:ring-indigo-500 dark:border-[#495568] dark:bg-[#293443]">
          <Search aria-hidden="true" size={16} className="shrink-0 text-gray-500 dark:text-gray-400" />
          <input ref={search} autoFocus type="search" aria-label="Buscar categoria" placeholder="Buscar categoria" value={query} onChange={event => setQuery(event.target.value)} className="h-11 min-w-0 flex-1 bg-transparent text-base outline-none sm:text-sm" />
        </label>
        {matches.length ? (
          <ul className="max-h-[50dvh] space-y-1 overflow-y-auto overscroll-contain">
            {matches.map(category => (
              <li key={category.id} className="flex items-center gap-2 rounded-xl bg-gray-50 py-1 pl-3 pr-1 dark:bg-[#252f3e]">
                <span aria-hidden="true" className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: category.color }} />
                <span className="min-w-0 flex-1 break-words text-sm font-medium">{category.name}</span>
                <button type="button" aria-label={`Editar ${category.name}`} onClick={() => onEdit(category)} className="grid size-10 shrink-0 place-items-center rounded-lg text-gray-600 hover:bg-indigo-100 focus-visible:ring-2 focus-visible:ring-indigo-500 dark:text-gray-300 dark:hover:bg-indigo-500/20">
                  <Pencil aria-hidden="true" size={16} />
                </button>
                <button type="button" aria-label={`Excluir ${category.name}`} onClick={() => {
                  setError('');
                  setPendingDelete(category);
                }} className="grid size-10 shrink-0 place-items-center rounded-lg text-gray-600 hover:bg-red-100 hover:text-red-700 focus-visible:ring-2 focus-visible:ring-red-500 dark:text-gray-300 dark:hover:bg-red-500/20 dark:hover:text-red-300">
                  <Trash2 aria-hidden="true" size={16} />
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p role="status" className="py-3 text-center text-sm text-gray-500 dark:text-gray-400">
            {query.trim() ? 'Nenhuma categoria encontrada.' : 'Nenhuma categoria cadastrada.'}
          </p>
        )}
      </div>

      {pendingDelete && (
        <div className="mt-3 space-y-3">
          <p className="break-words text-sm text-gray-700 dark:text-gray-200">
            Excluir “{pendingDelete.name}”? As despesas serão mantidas nos grupos originais do orçamento.
          </p>
          {error && <p role="alert" className="text-sm text-red-700 dark:text-red-400">{error}</p>}
          <div className="flex flex-wrap justify-end gap-2">
            <button ref={cancelButton} type="button" disabled={deleting} onClick={cancelDeletion} className="min-h-10 rounded-xl border border-gray-300 px-3 text-sm font-medium hover:bg-gray-50 focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:opacity-50 dark:border-[#495568] dark:hover:bg-gray-700">
              Cancelar
            </button>
            <button type="button" disabled={deleting} onClick={confirmDeletion} className="min-h-10 rounded-xl bg-red-600 px-3 text-sm font-semibold text-white hover:bg-red-700 focus-visible:ring-2 focus-visible:ring-red-500 disabled:opacity-50">
              {deleting ? 'Excluindo...' : 'Confirmar exclusão'}
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
};

export default ManageExpenseCategoriesDialog;
