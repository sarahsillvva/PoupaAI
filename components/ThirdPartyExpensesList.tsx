import React from 'react';
import { Expense } from '../types';
import { Edit, Trash2, Users, LoaderCircle, Plus } from 'lucide-react';
import Card from './common/Card';

interface ThirdPartyExpensesListProps {
  expenses: Expense[];
  onAdd: () => void;
  onEdit: (expense: Expense) => void;
  onDelete: (expense: Expense) => void;
  isLoading?: boolean;
}

const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const headingClass = 'px-3 py-3 text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-300 xl:px-6';
const addButtonClass = 'rounded-md p-2 text-indigo-600 hover:bg-indigo-50 focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:opacity-40 dark:text-indigo-400 dark:hover:bg-indigo-500/15';

const ThirdPartyExpensesList: React.FC<ThirdPartyExpensesListProps> = ({ expenses, onAdd, onEdit, onDelete, isLoading = false }) => {
  const groupedExpenses = new Map<string, { expenses: Expense[]; total: number }>();
  for (const expense of expenses) {
    const payer = expense.payer || 'Desconhecido';
    const group = groupedExpenses.get(payer) ?? { expenses: [], total: 0 };
    group.expenses.push(expense);
    group.total += expense.amount;
    groupedExpenses.set(payer, group);
  }
  const sortedPayers = [...groupedExpenses].sort(([a], [b]) => a.localeCompare(b));

  return (
    <Card>
      <div className="relative p-4 sm:p-6" aria-busy={isLoading}>
        {isLoading && (
          <div className="absolute inset-0 z-10 flex items-center justify-center rounded-lg bg-white/80 backdrop-blur-[1px] dark:bg-gray-800/80">
            <div className="flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-md dark:bg-gray-700 dark:text-gray-200">
              <LoaderCircle size={19} className="animate-spin text-purple-600" />
              Excluindo despesa...
            </div>
          </div>
        )}
        <div className="mb-4 flex items-center justify-between gap-2">
          <h3 className="flex items-center text-lg font-semibold text-gray-700 dark:text-gray-300">
            <Users className="mr-2 text-purple-500" aria-hidden="true" />
            Contas de Terceiros
          </h3>
          <button type="button" onClick={onAdd} disabled={isLoading} aria-label="Adicionar despesa de terceiro" title="Adicionar despesa de terceiro" className={addButtonClass}>
            <Plus size={20} aria-hidden="true" />
          </button>
        </div>
        {sortedPayers.length > 0 ? (
          <div className="space-y-4">
            {sortedPayers.map(([payer, data]) => (
              <section key={payer} className="min-w-0 overflow-hidden rounded-lg border border-gray-200 dark:border-gray-700">
                <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-3 py-3 sm:px-6">
                  <h4 className="min-w-0 break-words font-semibold text-gray-900 dark:text-gray-100">{payer}</h4>
                  <dl className="ml-auto text-right">
                    <dt className="text-xs text-gray-500 dark:text-gray-400">Total a pagar</dt>
                    <dd className="whitespace-nowrap text-sm font-semibold text-purple-700 dark:text-purple-300">{currency.format(data.total)}</dd>
                  </dl>
                </div>
                <table className="w-full divide-y divide-gray-200 dark:divide-gray-700">
                  <caption className="sr-only">Despesas de {payer}</caption>
                  <thead className="bg-gray-50 dark:bg-gray-700">
                    <tr>
                      <th scope="col" className={`${headingClass} text-left`}>Descrição</th>
                      <th scope="col" className={`${headingClass} hidden text-left sm:table-cell`}>Parcelas</th>
                      <th scope="col" className={`${headingClass} hidden text-left sm:table-cell`}>Vencimento</th>
                      <th scope="col" className={`${headingClass} text-right`}>Valor</th>
                      <th scope="col" className={headingClass}><span className="sr-only">Ações</span></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 bg-white dark:divide-gray-700 dark:bg-gray-800">
                    {data.expenses.sort((a, b) => a.dueDate.localeCompare(b.dueDate)).map(expense => {
                      const installments = expense.installments ? `${expense.installments.current}/${expense.installments.total}` : '1/1';
                      const dueDate = new Date(expense.dueDate).toLocaleDateString('pt-BR', { timeZone: 'UTC' });
                      return (
                        <tr key={expense.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                          <td className="px-3 py-3 text-sm text-gray-900 [overflow-wrap:anywhere] dark:text-white xl:px-6">
                            <div className="font-medium">{expense.name}</div>
                            <div className="mt-1 flex flex-wrap items-center gap-x-2 text-xs text-gray-500 dark:text-gray-400 sm:hidden">
                              <span><span className="sr-only">Parcela </span>{installments}</span>
                              <span><span className="sr-only">Vencimento </span>{dueDate}</span>
                            </div>
                          </td>
                          <td className="hidden w-px whitespace-nowrap px-3 py-4 text-sm tabular-nums text-gray-500 dark:text-gray-400 sm:table-cell xl:px-6">
                            {installments}
                          </td>
                          <td className="hidden w-px whitespace-nowrap px-3 py-4 text-sm text-gray-500 dark:text-gray-400 sm:table-cell xl:px-6">
                            {dueDate}
                          </td>
                          <td className="w-px whitespace-nowrap px-2 py-3 text-right text-sm font-medium text-gray-900 dark:text-gray-200 sm:px-3 xl:px-6">
                            {currency.format(expense.amount)}
                          </td>
                          <td className="w-px py-3 pr-1 sm:px-3 xl:px-6">
                            <div className="flex items-center justify-end sm:gap-2">
                              <button type="button" disabled={isLoading} onClick={() => onEdit(expense)} className="p-2 text-indigo-600 hover:text-indigo-900 disabled:opacity-40 dark:text-indigo-400 dark:hover:text-indigo-200" title="Editar Despesa" aria-label="Editar Despesa">
                                <Edit size={18} aria-hidden="true" />
                              </button>
                              <button type="button" disabled={isLoading} onClick={() => onDelete(expense)} className="p-2 text-red-600 hover:text-red-900 disabled:opacity-40 dark:text-red-400 dark:hover:text-red-200" title="Excluir Despesa" aria-label="Excluir Despesa">
                                <Trash2 size={18} aria-hidden="true" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </section>
            ))}
          </div>
        ) : (
          <p className="py-10 text-center text-gray-500 dark:text-gray-400">Nenhuma despesa de terceiro registrada para este mês.</p>
        )}
      </div>
    </Card>
  );
};

export default ThirdPartyExpensesList;
