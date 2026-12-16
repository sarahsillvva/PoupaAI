import React, { useState } from 'react';
import { Category, CustomCategory, Expense } from '../types';
import { CATEGORIES } from '../constants';
import { Edit, Trash2, Repeat, LoaderCircle, Plus } from 'lucide-react';
import Card from './common/Card';

interface ExpenseListProps {
  expenses: Expense[];
  customCategories: CustomCategory[];
  onAdd: () => void;
  onEdit: (expense: Expense) => void;
  onDelete: (expense: Expense) => void;
  isLoading?: boolean;
}

const groupColors: Record<Category, string> = {
  [Category.INVESTMENTS]: 'text-emerald-700 dark:text-emerald-300',
  [Category.FIXED_COSTS]: 'text-blue-700 dark:text-blue-300',
  [Category.COMFORT]: 'text-indigo-700 dark:text-indigo-300',
  [Category.GOALS]: 'text-orange-700 dark:text-orange-300',
  [Category.PLEASURES]: 'text-pink-700 dark:text-pink-300',
  [Category.KNOWLEDGE]: 'text-violet-700 dark:text-violet-300',
  [Category.UNCATEGORIZED]: 'text-gray-600 dark:text-gray-300',
};

const expensesPerPage = 10;

const ExpenseList: React.FC<ExpenseListProps> = ({ expenses, customCategories, onAdd, onEdit, onDelete, isLoading = false }) => {
  const [visibleCount, setVisibleCount] = useState(expensesPerPage);
  const sortedExpenses = [...expenses].sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
  const categoryNames = new Map(customCategories.map(category => [category.id, category.name]));

  return (
    <Card>
      <div className="relative p-4 sm:p-6" aria-busy={isLoading}>
        {isLoading && (
          <div className="absolute inset-0 z-10 flex items-center justify-center rounded-lg bg-white/80 backdrop-blur-[1px] dark:bg-gray-800/80">
            <div className="flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-md dark:bg-gray-700 dark:text-gray-200">
              <LoaderCircle size={19} className="animate-spin text-indigo-600" />
              Excluindo despesa...
            </div>
          </div>
        )}
        <div className="mb-4 flex items-center justify-between gap-2">
          <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300">Despesas do Mês</h3>
          <button type="button" onClick={onAdd} disabled={isLoading} aria-label="Adicionar despesa pessoal" title="Adicionar despesa pessoal" className="rounded-md p-2 text-indigo-600 hover:bg-indigo-50 focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:opacity-40 dark:text-indigo-400 dark:hover:bg-indigo-500/15">
            <Plus size={20} aria-hidden="true" />
          </button>
        </div>
        {sortedExpenses.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className="bg-gray-50 dark:bg-gray-700">
                <tr>
                  <th scope="col" className="px-3 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider sm:px-6">Descrição</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider hidden md:table-cell">Grupo</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider hidden sm:table-cell">Vencimento</th>
                  <th scope="col" className="px-2 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider sm:px-6">Valor</th>
                  <th scope="col" className="relative py-3 sm:px-6">
                    <span className="sr-only">Ações</span>
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                {sortedExpenses.slice(0, visibleCount).map((expense) => (
                  <tr key={expense.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                    <td className="px-3 py-4 [overflow-wrap:anywhere] sm:px-6">
                      <div className="text-sm font-medium text-gray-900 dark:text-white">{expense.name}</div>
                      {categoryNames.has(expense.customCategory) && <div className="text-xs text-gray-500 dark:text-gray-400">{categoryNames.get(expense.customCategory)}</div>}
                      <div className={`text-xs font-semibold md:hidden ${groupColors[expense.category]}`}>{CATEGORIES[expense.category].name}</div>
                      {expense.installments && (
                        <span className="text-xs bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-200 font-medium px-2 py-0.5 rounded-full">
                          {expense.installments.current}/{expense.installments.total}
                        </span>
                      )}
                      {expense.recurrence === 'monthly' && (
                        <span title="Despesa Recorrente">
                          <Repeat size={14} className="inline ml-2 text-blue-500" />
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap hidden md:table-cell">
                        <span className={`text-xs font-semibold ${groupColors[expense.category]}`}>
                            {CATEGORIES[expense.category].name}
                        </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400 hidden sm:table-cell">
                      {new Date(expense.dueDate).toLocaleDateString('pt-BR', {timeZone: 'UTC'})}
                    </td>
                    <td className="px-2 py-4 whitespace-nowrap text-right text-sm font-medium text-red-600 dark:text-red-400 sm:px-6">
                      {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(expense.amount)}
                    </td>
                    <td className="py-4 pr-1 whitespace-nowrap text-right text-sm font-medium sm:px-6">
                      <div className="flex items-center justify-end sm:gap-1">
                        <button disabled={isLoading} onClick={() => onEdit(expense)} className="p-2 text-indigo-600 hover:text-indigo-900 disabled:opacity-40 dark:text-indigo-400 dark:hover:text-indigo-200" title="Editar Despesa">
                          <Edit size={18} />
                        </button>
                        <button disabled={isLoading} onClick={() => onDelete(expense)} className="p-2 text-red-600 hover:text-red-900 disabled:opacity-40 dark:text-red-400 dark:hover:text-red-200" title="Excluir Despesa">
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-10">
            <p className="text-gray-500 dark:text-gray-400">Nenhuma despesa registrada para este mês.</p>
            <p className="text-sm text-gray-400 dark:text-gray-500 mt-2">Clique em "Adicionar Despesa" para começar.</p>
          </div>
        )}
        {expenses.length > visibleCount && (
          <button
            type="button"
            disabled={isLoading}
            onClick={() => setVisibleCount(count => count + expensesPerPage)}
            className="min-h-11 w-full rounded-b-lg border-t border-gray-200 px-3 py-2 text-sm font-semibold text-indigo-700 hover:bg-gray-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-500 disabled:opacity-40 dark:border-gray-700 dark:text-indigo-300 dark:hover:bg-gray-700/50"
          >
            Ver mais
          </button>
        )}
      </div>
    </Card>
  );
};

export default ExpenseList;
