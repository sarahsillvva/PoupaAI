import React, { useState, useMemo } from 'react';
import { Expense, Category, CategoryInfo } from '../types';
import { X, CheckCircle, XCircle } from 'lucide-react';
import SelectMenu from './common/SelectMenu';
import { useViewportDialog, viewportDialogPosition } from './common/useViewportDialog';

interface PurchaseAdvisorProps {
  onClose: () => void;
  totalAmount: number;
  currentExpenses: Expense[];
  categoryConfig: Record<Category, CategoryInfo>;
}

type Result = {
    status: 'yes' | 'no' | 'none';
    message: string;
}

const formatToCurrency = (value: number): string => {
  if (value === 0) return '';
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
};

const parseFromCurrency = (value: string): number => {
  const digitsOnly = value.replace(/\D/g, '');
  if (!digitsOnly) return 0;
  return parseFloat(digitsOnly) / 100;
};


const PurchaseAdvisor: React.FC<PurchaseAdvisorProps> = ({ onClose, totalAmount, currentExpenses, categoryConfig }) => {
  const dialog = useViewportDialog();
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<Category>(Category.UNCATEGORIZED);
  const [result, setResult] = useState<Result>({status: 'none', message: ''});
  const groups = (Object.entries(categoryConfig) as [Category, CategoryInfo][]).map(([value, info]) => ({
    value,
    label: value === Category.UNCATEGORIZED ? 'Selecione um grupo' : info.name,
  }));

  const categorySpending = useMemo(() => {
    // FIX: Explicitly type the initial value of the reduce function's accumulator to ensure correct type inference.
    return currentExpenses.reduce((acc, expense) => {
        acc[expense.category] = (acc[expense.category] || 0) + expense.amount;
        return acc;
    }, {} as Record<Category, number>);
  }, [currentExpenses]);
  
  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    const numericValue = parseFromCurrency(value);
    setAmount(formatToCurrency(numericValue));
  };

  const handleCheck = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const purchaseAmount = parseFromCurrency(amount);
    if (!name || purchaseAmount <= 0 || category === Category.UNCATEGORIZED) {
        setResult({status: 'no', message: "Por favor, preencha todos os campos com valores válidos."});
        return;
    }
    
    const categoryInfo = categoryConfig[category];
    const categoryTarget = categoryInfo.target;
    const categoryBudget = totalAmount * categoryTarget;
    const currentSpent = categorySpending[category] || 0;
    const availableBudget = categoryBudget - currentSpent;
    
    if (purchaseAmount <= availableBudget) {
        setResult({
            status: 'yes', 
            message: `Sim! Você tem ${new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(availableBudget)} de saldo para ${categoryInfo.name} este mês.`
        });
    } else {
        const needed = purchaseAmount - availableBudget;
        setResult({
            status: 'no',
            message: `Não. Esta compra excede seu orçamento para ${categoryInfo.name} em ${new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(needed)}. Considere esperar ou reajustar seus gastos.`
        });
    }
  };
  
  const ResultDisplay = () => {
    if (result.status === 'none') return null;
    const isYes = result.status === 'yes';
    const bgColor = isYes ? 'bg-green-100 dark:bg-green-900' : 'bg-red-100 dark:bg-red-900';
    const textColor = isYes ? 'text-green-800 dark:text-green-200' : 'text-red-800 dark:text-red-200';
    const Icon = isYes ? CheckCircle : XCircle;

    return (
        <div role="status" className={`flex items-center gap-3 rounded-xl p-4 ${bgColor} ${textColor}`}>
            <Icon aria-hidden="true" size={24} className="shrink-0" />
            <p>{result.message}</p>
        </div>
    )
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby="purchase-advisor-title"
      onCancel={event => {
        event.preventDefault();
        onClose();
      }}
      className={`${viewportDialogPosition} w-[calc(100%-1.5rem)] max-w-[508px] rounded-2xl border border-gray-200 bg-white p-[clamp(1.125rem,5vw,1.5rem)] shadow-xl backdrop:bg-black/50 dark:border-[#354156] dark:bg-[#1f2937]`}
    >
        <div className="mb-5 flex items-center justify-between gap-3">
          <h2 id="purchase-advisor-title" className="text-xl font-bold tracking-tight text-gray-900 dark:text-gray-50 sm:text-2xl">Posso Fazer Essa Compra?</h2>
          <button type="button" aria-label="Fechar formulário" onClick={onClose} className="rounded-md p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-900 focus-visible:ring-2 focus-visible:ring-indigo-500 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-white">
            <X size={18} />
          </button>
        </div>
        <form onSubmit={handleCheck} className="space-y-4">
          <div>
            <label htmlFor="purchase-name" className="block text-sm font-medium text-gray-700 dark:text-gray-300">O que você quer comprar?</label>
            <input
              type="text"
              id="purchase-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1.5 h-11 w-full rounded-xl border border-gray-300 bg-white px-3 text-base text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 sm:text-sm dark:border-[#495568] dark:bg-[#293443] dark:text-gray-100"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="min-w-0">
              <label htmlFor="purchase-amount" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Valor</label>
              <input
                type="text"
                inputMode="decimal"
                id="purchase-amount"
                value={amount}
                onChange={handleAmountChange}
                placeholder="R$ 0,00"
                className="mt-1.5 h-11 w-full rounded-xl border border-gray-300 bg-white px-3 text-base text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 sm:text-sm dark:border-[#495568] dark:bg-[#293443] dark:text-gray-100"
              />
            </div>
            <div className="min-w-0">
              <label htmlFor="purchase-group" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Grupo no orçamento</label>
              <SelectMenu id="purchase-group" label="Grupo no orçamento" value={category} options={groups} onChange={value => setCategory(value as Category)} />
            </div>
          </div>
          
          <ResultDisplay />

          <div className="pt-4 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="h-11 rounded-lg border border-gray-300 bg-white px-4 text-sm font-medium text-gray-700 hover:bg-gray-50 focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-[#495568] dark:bg-[#293443] dark:text-gray-200 dark:hover:bg-gray-700"
            >
              Fechar
            </button>
            <button
              type="submit"
              className="h-11 flex-1 rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white hover:bg-indigo-700 focus-visible:ring-2 focus-visible:ring-indigo-500 dark:bg-[#5541d8] dark:hover:bg-indigo-600 sm:flex-none"
            >
              Verificar
            </button>
          </div>
        </form>
    </dialog>
  );
};

export default PurchaseAdvisor;
