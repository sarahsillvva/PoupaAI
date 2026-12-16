import React, { useMemo, useState } from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { Expense, CustomCategory } from '../types';
import { CATEGORIES } from '../constants';
import Card from './common/Card';

const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const chartViews = [
  { value: 'category', label: 'Por categoria' },
  { value: 'group', label: 'Por grupo do orçamento' },
] as const;

interface CategoryPieChartProps {
  expenses: Expense[];
  totalIncome: number;
  customCategories: CustomCategory[];
}

const CategoryPieChart: React.FC<CategoryPieChartProps> = ({ expenses, totalIncome, customCategories }) => {
  const [view, setView] = useState<'category' | 'group'>('category');
  const title = view === 'category' ? 'Divisão de Gastos por Categoria' : 'Divisão de Gastos por Grupo do Orçamento';
  const data = useMemo(() => {
    const customById = new Map<string, CustomCategory>(customCategories.map(category => [category.id, category]));
    const categoryTotals = new Map<string, { id: string; name: string; color: string; value: number }>();
    for (const expense of expenses) {
      const custom = view === 'category' && expense.customCategory
        ? customById.get(expense.customCategory)
        : undefined;
      const id = view === 'category' ? (custom ? `custom:${custom.id}` : 'no-custom-category') : expense.category;
      const info = view === 'category'
        ? custom ?? { name: 'Sem categoria', color: CATEGORIES.UNCATEGORIZED.color }
        : CATEGORIES[expense.category] ?? CATEGORIES.UNCATEGORIZED;
      const total = categoryTotals.get(id);
      if (total) {
        total.value += expense.amount;
      } else {
        categoryTotals.set(id, { id, name: info.name, color: info.color, value: expense.amount });
      }
    }

    return [...categoryTotals.values()]
      .map(entry => ({
        ...entry,
        percentage: totalIncome > 0 ? (entry.value / totalIncome) * 100 : null,
      }))
      .sort((a, b) => b.value - a.value);
  }, [expenses, totalIncome, customCategories, view]);

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white dark:bg-gray-700 p-2 border border-gray-200 dark:border-gray-600 rounded shadow-lg text-gray-800 dark:text-gray-200">
          <p className="font-bold text-gray-900 dark:text-white">{`${data.name}`}</p>
          <p className="text-sm">{`Valor: ${currency.format(data.value)}`}</p>
          {data.percentage !== null && <p className="text-sm">{`${data.percentage.toFixed(2)}% do valor disponível`}</p>}
        </div>
      );
    }
    return null;
  };
  

  return (
    <Card>
      <div className="p-4 sm:p-6">
        <h3 className="mb-3 text-base font-semibold text-gray-700 dark:text-gray-300 sm:text-lg">{title}</h3>
        <div role="group" aria-label="Visualização do gráfico" className="flex flex-wrap gap-1 rounded-lg bg-gray-100 p-1 dark:bg-gray-900">
          {chartViews.map(option => (
            <button
              key={option.value}
              type="button"
              aria-pressed={view === option.value}
              onClick={() => setView(option.value)}
              className={`flex-1 rounded-md px-2 py-2 text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 sm:text-sm ${
                view === option.value
                  ? 'bg-white text-indigo-700 shadow-sm dark:bg-gray-700 dark:text-indigo-200'
                  : 'text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
        {data.length === 0 ? (
          <div className="flex h-48 items-center justify-center text-center text-gray-500 dark:text-gray-400 sm:h-64">
            Nenhuma despesa registrada para este mês.
          </div>
        ) : (
          <>
            <div className="mx-auto h-52 w-full max-w-md sm:h-64 lg:h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={data} cx="50%" cy="50%" labelLine={false} outerRadius="82%" fill="#8884d8" dataKey="value">
                    {data.map(entry => <Cell key={entry.id} fill={entry.color} />)}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-3 space-y-2">
              {data.map(entry => (
                <div key={entry.id} className="flex min-w-0 items-center gap-2 text-xs text-gray-600 dark:text-gray-300 sm:text-sm">
                  <span className="h-2.5 w-2.5 flex-none rounded-full" style={{ backgroundColor: entry.color }} />
                  <span className="min-w-0 break-words">{entry.name}</span>
                  <span className="ml-auto flex-none font-medium">{currency.format(entry.value)}</span>
                  {entry.percentage !== null && <span className="min-w-[3.5rem] flex-none text-right tabular-nums">{entry.percentage.toFixed(1)}%</span>}
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </Card>
  );
};

export default CategoryPieChart;
