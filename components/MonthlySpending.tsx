import React, { useMemo, useState } from 'react';
import { Expense, CustomCategory } from '../types';
import { CATEGORIES } from '../constants';
import Card from './common/Card';

const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const percent = new Intl.NumberFormat('pt-BR', { style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 1 });
const views = [
  { value: 'category', label: 'Por categoria' },
  { value: 'group', label: 'Por grupo do orçamento' },
] as const;

interface MonthlySpendingProps {
  expenses: Expense[];
  totalExpenses: number;
  customCategories: CustomCategory[];
}

const MonthlySpending: React.FC<MonthlySpendingProps> = ({ expenses, totalExpenses, customCategories }) => {
  const [view, setView] = useState<'category' | 'group'>('category');
  const data = useMemo(() => {
    const customById = new Map<string, CustomCategory>(customCategories.map(category => [category.id, category]));
    const totals = new Map<string, { id: string; name: string; color: string; value: number }>();

    for (const expense of expenses) {
      const custom = view === 'category' && expense.customCategory
        ? customById.get(expense.customCategory)
        : undefined;
      const id = view === 'category' ? (custom ? `custom:${custom.id}` : 'no-custom-category') : expense.category;
      const info = view === 'category'
        ? custom ?? { name: 'Sem categoria', color: CATEGORIES.UNCATEGORIZED.color }
        : CATEGORIES[expense.category] ?? CATEGORIES.UNCATEGORIZED;
      const total = totals.get(id);
      if (total) {
        total.value += expense.amount;
      } else {
        totals.set(id, { id, name: info.name, color: info.color, value: expense.amount });
      }
    }

    return [...totals.values()].sort((a, b) => b.value - a.value);
  }, [expenses, customCategories, view]);

  return (
    <Card>
      <section className="min-w-0 p-4 sm:p-6">
        <h3 className="text-sm font-medium text-gray-600 dark:text-gray-300">Gastos do mês</h3>
        <p className="mb-4 mt-1 text-2xl font-semibold tabular-nums tracking-tight text-gray-900 dark:text-gray-100 sm:text-3xl">
          {currency.format(totalExpenses)}
        </p>
        <div role="group" aria-label="Agrupar gastos" className="grid grid-cols-2 gap-1 rounded-lg bg-gray-100 p-1 dark:bg-gray-900">
          {views.map(option => (
            <button
              key={option.value}
              type="button"
              aria-pressed={view === option.value}
              onClick={() => setView(option.value)}
              className={`min-h-11 rounded-md px-2 text-xs font-medium leading-tight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 sm:text-sm ${
                view === option.value
                  ? 'bg-white text-indigo-700 shadow-sm dark:bg-gray-700 dark:text-indigo-200'
                  : 'text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
        {data.length > 0 ? (
          <ul aria-label="Participação nos gastos do mês" className="mt-5 space-y-4">
            {data.map(entry => {
              const share = totalExpenses > 0 ? entry.value / totalExpenses : 0;

              return (
                <li key={entry.id} className="space-y-1.5">
                  <div className="flex items-baseline justify-between gap-2 text-xs sm:text-sm">
                    <span className="min-w-0 font-medium text-gray-800 [overflow-wrap:anywhere] dark:text-gray-100">{entry.name}</span>
                    <span className="flex shrink-0 items-baseline gap-2 whitespace-nowrap tabular-nums">
                      <span className="font-medium text-gray-900 dark:text-gray-100">{currency.format(entry.value)}</span>
                      <span className="w-12 text-right text-gray-600 dark:text-gray-300">{percent.format(share)}</span>
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-700" aria-hidden="true">
                    <div className="h-full rounded-full opacity-80" style={{ width: `${share * 100}%`, backgroundColor: entry.color }} />
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="py-8 text-center text-sm text-gray-500 dark:text-gray-400">Nenhuma despesa registrada para este mês.</p>
        )}
      </section>
    </Card>
  );
};

export default MonthlySpending;
