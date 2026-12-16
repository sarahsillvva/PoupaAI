import React, { useState } from 'react';
import { CalendarClock, ChevronDown } from 'lucide-react';
import { Expense } from '../types';
import Card from './common/Card';

interface InstallmentBalancesProps {
  expenses: Expense[];
  monthKey: string;
}

type InstallmentExpense = Expense & { installments: NonNullable<Expense['installments']> };

interface PurchaseBalance {
  nextInstallment: InstallmentExpense;
  total: number;
  count: number;
}

interface PayerBalance {
  total: number;
  count: number;
  purchases: Map<string, PurchaseBalance>;
}

const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const dateFormat = new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC' });
const monthFormat = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric', timeZone: 'UTC' });
const installmentCount = (count: number) => `${count} ${count === 1 ? 'parcela' : 'parcelas'}`;
const purchasesPerPage = 10;

const PurchaseList: React.FC<{ purchases: PayerBalance['purchases'] }> = ({ purchases }) => {
  const [visibleCount, setVisibleCount] = useState(purchasesPerPage);

  return (
    <>
      <ul className="divide-y divide-gray-200 border-t border-gray-200 dark:divide-gray-700 dark:border-gray-700">
        {[...purchases].slice(0, visibleCount).map(([key, { nextInstallment, total, count }]) => (
          <li key={key} className="px-3 py-3">
            <div className="flex items-baseline justify-between gap-2">
              <p className="min-w-0 break-words text-sm font-medium text-gray-900 dark:text-gray-100">{nextInstallment.name}</p>
              <p className="shrink-0 whitespace-nowrap text-sm font-semibold tabular-nums text-gray-900 dark:text-gray-100">{currency.format(total)}</p>
            </div>
            <p className="mt-1 text-xs text-gray-600 dark:text-gray-400">
              {installmentCount(count)} {count === 1 ? 'restante' : 'restantes'}
            </p>
            <p className="mt-0.5 text-xs text-gray-600 dark:text-gray-400">
              Parcela {nextInstallment.installments.current}/{nextInstallment.installments.total} · {currency.format(nextInstallment.amount)} · {dateFormat.format(new Date(nextInstallment.dueDate))}
            </p>
          </li>
        ))}
      </ul>
      {purchases.size > visibleCount && (
        <button
          type="button"
          onClick={() => setVisibleCount(count => count + purchasesPerPage)}
          className="min-h-11 w-full rounded-b-lg border-t border-gray-200 px-3 py-2 text-sm font-semibold text-indigo-700 hover:bg-gray-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-500 dark:border-gray-700 dark:text-indigo-300 dark:hover:bg-gray-700/50"
        >
          Ver mais
        </button>
      )}
    </>
  );
};

const InstallmentBalances: React.FC<InstallmentBalancesProps> = ({ expenses, monthKey }) => {
  const startDate = `${monthKey}-01`;
  const upcoming = expenses
    .filter((expense): expense is InstallmentExpense => Boolean(expense.installments && expense.installments.total > 1 && expense.dueDate >= startDate))
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const balances = new Map<string, PayerBalance>([['', { total: 0, count: 0, purchases: new Map() }]]);

  for (const expense of upcoming) {
    const payer = expense.payer ?? '';
    const balance = balances.get(payer) ?? { total: 0, count: 0, purchases: new Map<string, PurchaseBalance>() };
    const purchaseKey = expense.groupId ? `group:${expense.groupId}` : `expense:${expense.id}`;
    const purchase = balance.purchases.get(purchaseKey) ?? { nextInstallment: expense, total: 0, count: 0 };

    purchase.total += expense.amount;
    purchase.count += 1;
    balance.purchases.set(purchaseKey, purchase);
    balance.total += expense.amount;
    balance.count += 1;
    balances.set(payer, balance);
  }

  const sortedBalances = [...balances].sort(([a], [b]) => a.localeCompare(b, 'pt-BR'));

  return (
    <Card>
      <div className="p-4 sm:p-6">
        <h3 className="flex items-center gap-2 text-lg font-semibold text-gray-700 dark:text-gray-200">
          <CalendarClock size={22} className="shrink-0" aria-hidden="true" />
          Saldo de Parcelas
        </h3>
        <p className="mb-4 mt-1 text-sm text-gray-600 dark:text-gray-400">
          De {monthFormat.format(new Date(startDate))} em diante
        </p>

        <div className="space-y-3">
          {sortedBalances.map(([payer, balance]) => (
            <details key={payer} className="group rounded-lg border border-gray-200 dark:border-gray-700">
              <summary className="flex cursor-pointer list-none items-center gap-2 rounded-lg px-3 py-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-500 [&::-webkit-details-marker]:hidden">
                <span className="min-w-0 flex-1">
                  <span className="block break-words text-sm font-semibold text-gray-900 dark:text-gray-100">{payer || 'Minhas parcelas'}</span>
                  <span className="block text-xs text-gray-600 dark:text-gray-400">{installmentCount(balance.count)}</span>
                </span>
                <span className="text-right">
                  <span className="block text-xs text-gray-600 dark:text-gray-400">Total previsto</span>
                  <span className="block whitespace-nowrap text-sm font-semibold tabular-nums text-indigo-700 dark:text-indigo-300">{currency.format(balance.total)}</span>
                </span>
                <ChevronDown size={16} className="shrink-0 text-gray-500 group-open:rotate-180 dark:text-gray-400" aria-hidden="true" />
              </summary>
              {balance.purchases.size > 0 ? (
                <PurchaseList key={monthKey} purchases={balance.purchases} />
              ) : (
                <p className="border-t border-gray-200 px-3 py-3 text-sm text-gray-600 dark:border-gray-700 dark:text-gray-400">
                  Nenhuma parcela pessoal a partir deste mês.
                </p>
              )}
            </details>
          ))}
        </div>
      </div>
    </Card>
  );
};

export default InstallmentBalances;
