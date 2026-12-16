import React, { useState, useCallback, useEffect } from 'react';
import { Expense, Category, CustomCategory } from '../types';
import { CATEGORIES } from '../constants';
import { Plus, Sparkles, X } from 'lucide-react';
import DatePicker from './common/DatePicker';
import ExpenseCategoryDialog from './ExpenseCategoryDialog';
import ManageExpenseCategoriesDialog from './ManageExpenseCategoriesDialog';
import SelectMenu from './common/SelectMenu';
import { useViewportDialog, viewportDialogPosition } from './common/useViewportDialog';

interface ExpenseFormProps {
  customCategories: CustomCategory[];
  onSaveCategory: (category: Omit<CustomCategory, 'id'>, id?: string) => Promise<string | CustomCategory>;
  onDeleteCategory: (id: string) => Promise<string | undefined>;
  onClose: () => void;
  onSaveAdd: (expense: Omit<Expense, 'id'>) => void;
  onSaveEdit: (expense: Expense) => void;
  expenseToEdit: Expense | null;
  initialThirdParty?: boolean;
  initialDueDate?: string;
}

const formatToCurrency = (value: number): string => {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
};

const parseFromCurrency = (value: string): number => {
  const digitsOnly = value.replace(/\D/g, '');
  if (!digitsOnly) return 0;
  return parseFloat(digitsOnly) / 100;
};

const suggestCategoryLocal = (description: string): Category => {
    const lowerDesc = description.toLowerCase();
    if (/(aluguel|luz|água|internet|condomínio|gás)/.test(lowerDesc)) return Category.FIXED_COSTS;
    if (/(supermercado|feira|padaria|transporte|gasolina)/.test(lowerDesc)) return Category.COMFORT;
    if (/(restaurante|bar|cinema|show|festa|viagem curta|ifood)/.test(lowerDesc)) return Category.PLEASURES;
    if (/(curso|livro|workshop|palestra)/.test(lowerDesc)) return Category.KNOWLEDGE;
    if (/(aporte|investimento|tesouro|cdb|ações|fii)/.test(lowerDesc)) return Category.INVESTMENTS;
    if (/(viagem|carro|casa|reforma|meta)/.test(lowerDesc)) return Category.GOALS;
    return Category.UNCATEGORIZED;
};

const fieldStyle = 'mt-1.5 block h-11 w-full min-w-0 rounded-lg border border-gray-300 bg-white px-3 text-base text-gray-900 placeholder:text-gray-500 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 disabled:opacity-60 sm:text-sm dark:border-[#495568] dark:bg-[#293443] dark:text-gray-100 dark:placeholder:text-gray-400';
const labelStyle = 'block text-sm font-medium text-gray-700 dark:text-gray-200';
const budgetGroups = Object.entries(CATEGORIES).map(([value, info]) => ({
  value,
  label: value === Category.UNCATEGORIZED ? 'Sem grupo' : info.name,
}));

interface ExpenseSwitchProps {
  label: string;
  description?: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (checked: boolean) => void;
}

const ExpenseSwitch = ({ label, description, checked, disabled, onChange }: ExpenseSwitchProps) => (
  <label className="flex min-h-11 cursor-pointer items-center justify-between gap-3 px-3 py-2.5 text-sm font-medium text-gray-800 has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-60 dark:text-gray-100">
    <span>
      {label}
      {description && <span className="block text-xs font-normal text-gray-500 dark:text-gray-400">{description}</span>}
    </span>
    <input type="checkbox" role="switch" checked={checked} disabled={disabled} onChange={event => onChange(event.target.checked)} className="peer sr-only" />
    <span aria-hidden="true" className="relative h-[22px] w-[38px] shrink-0 rounded-full bg-gray-400 transition-colors after:absolute after:left-[3px] after:top-[3px] after:h-4 after:w-4 after:rounded-full after:bg-white after:transition-transform after:content-[''] peer-checked:bg-indigo-600 peer-checked:after:translate-x-4 peer-focus-visible:ring-2 peer-focus-visible:ring-indigo-500 peer-focus-visible:ring-offset-2 dark:bg-[#485568] dark:peer-checked:bg-[#5541d8] dark:peer-focus-visible:ring-offset-[#1a222e]" />
  </label>
);

const ExpenseForm: React.FC<ExpenseFormProps> = ({ onClose, onSaveAdd, onSaveEdit, expenseToEdit, initialThirdParty = false, initialDueDate, customCategories, onSaveCategory, onDeleteCategory }) => {
  const dialogRef = useViewportDialog();
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<Category>(Category.UNCATEGORIZED);
  const [customCategory, setCustomCategory] = useState('');
  const [categoryEditor, setCategoryEditor] = useState<{ category?: CustomCategory } | null>(null);
  const [managingCategories, setManagingCategories] = useState(false);
  const [dueDate, setDueDate] = useState(() => initialDueDate ?? new Date().toISOString().split('T')[0]);
  const [hasInstallments, setHasInstallments] = useState(false);
  const [installmentsTotal, setInstallmentsTotal] = useState('2');
  const [isRecurring, setIsRecurring] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isThirdParty, setIsThirdParty] = useState(initialThirdParty);
  const [payerName, setPayerName] = useState('');

  const isEditing = !!expenseToEdit;
  const selectedCategory = customCategories.find(item => item.id === customCategory);
  const sortedCategories = [...customCategories].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
  const categoryBusy = managingCategories || !!categoryEditor;

  const totalInstallmentsNum = hasInstallments ? Number(installmentsTotal) : 1;

  useEffect(() => {
    if (expenseToEdit) {
      setName(expenseToEdit.name);
      setAmount(formatToCurrency(expenseToEdit.amount));
      setCategory(expenseToEdit.category);
      setCustomCategory(expenseToEdit.customCategory ?? '');
      setDueDate(expenseToEdit.dueDate);
      setHasInstallments((expenseToEdit.installments?.total ?? 1) > 1);
      setInstallmentsTotal(expenseToEdit.installments?.total.toString() ?? '2');
      setIsRecurring(expenseToEdit.recurrence === 'monthly');
      if (expenseToEdit.payer) {
        setIsThirdParty(true);
        setPayerName(expenseToEdit.payer);
      } else {
        setIsThirdParty(false);
        setPayerName('');
      }
    }
  }, [expenseToEdit]);

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    const numericValue = parseFromCurrency(value);
    setAmount(formatToCurrency(numericValue));
  };

  const handleDescriptionBlur = useCallback(() => {
    // Não sugere categoria se for despesa de terceiro ou se já estiver editando
    if (name.trim().length > 3 && !isEditing && !isThirdParty) {
      const suggested = suggestCategoryLocal(name);
      setCategory(suggested);
    }
  }, [name, isEditing, isThirdParty]);



  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (categoryBusy) return;
    const numericAmount = parseFromCurrency(amount);
    if (!name || numericAmount <= 0 || !dueDate) {
      alert('Por favor, preencha todos os campos obrigatórios com valores válidos.');
      return;
    }

    if (isThirdParty && !payerName.trim()) {
        alert('Por favor, informe o nome do responsável pelo pagamento.');
        return;
    }

    setIsSubmitting(true);
    
    if (isEditing && expenseToEdit) {
      const updatedExpense: Expense = {
        ...expenseToEdit,
        name,
        amount: numericAmount,
        category: isThirdParty ? Category.UNCATEGORIZED : category,
        customCategory: isThirdParty ? undefined : selectedCategory?.id,
        dueDate,
        recurrence: isRecurring && totalInstallmentsNum <= 1 ? 'monthly' : undefined,
        payer: isThirdParty ? payerName.trim() : undefined,
        installments: totalInstallmentsNum > 1 ? {
          current: 1, // Placeholder, backend will handle it
          total: totalInstallmentsNum
        } : undefined,
      };
      onSaveEdit(updatedExpense);
    } else {
      const expenseData: Omit<Expense, 'id'> = {
        name,
        amount: numericAmount,
        category: isThirdParty ? Category.UNCATEGORIZED : category,
        customCategory: isThirdParty ? undefined : selectedCategory?.id,
        dueDate,
        recurrence: isRecurring && totalInstallmentsNum <= 1 ? 'monthly' : undefined,
        payer: isThirdParty ? payerName.trim() : undefined,
      };
      if (totalInstallmentsNum > 1) {
        expenseData.installments = {
          current: 1, // This is a placeholder, backend will set the correct current installment
          total: totalInstallmentsNum
        };
      }
      onSaveAdd(expenseData);
    }
    
    setIsSubmitting(false);
  };
  
  return (
    <>
      <dialog
        ref={dialogRef}
        aria-labelledby="expense-form-title"
        onCancel={event => {
          event.preventDefault();
          if (!isSubmitting && !categoryBusy) onClose();
        }}
        className={`${viewportDialogPosition} w-[calc(100%-1.5rem)] max-w-[508px] rounded-2xl border border-gray-200 bg-white p-[clamp(1.125rem,5vw,1.5rem)] shadow-xl backdrop:bg-black/50 dark:border-[#354156] dark:bg-[#1f2937]`}
      >
        <div className="mb-5 flex items-center justify-between gap-3">
          <h2 id="expense-form-title" className="text-xl font-bold tracking-tight text-gray-900 dark:text-gray-50 sm:text-2xl">
            {isEditing ? 'Editar despesa' : 'Adicionar despesa'}
          </h2>
          <button type="button" aria-label="Fechar formulário" onClick={onClose} disabled={categoryBusy} className="rounded-md p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-900 focus-visible:ring-2 focus-visible:ring-indigo-500 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-white">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label htmlFor="name" className={labelStyle}>Descrição <span className="text-rose-500 dark:text-rose-300">*</span></label>
            <input id="name" value={name} onChange={event => setName(event.target.value)} onBlur={handleDescriptionBlur} placeholder="Ex.: Compra no mercado" className={fieldStyle} required />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="min-w-0">
              <label htmlFor="amount" className={labelStyle}>Valor <span className="text-rose-500 dark:text-rose-300">*</span></label>
              <input id="amount" inputMode="decimal" value={amount} onChange={handleAmountChange} placeholder="R$ 0,00" className={fieldStyle} required />
            </div>
            <div className="min-w-0">
              <label htmlFor="dueDate" className={labelStyle} title={hasInstallments ? 'Vencimento da primeira parcela' : undefined}>Vencimento <span className="text-rose-500 dark:text-rose-300">*</span></label>
              <DatePicker id="dueDate" value={dueDate} onChange={setDueDate} />
            </div>
          </div>

          {!isThirdParty && <div className="grid grid-cols-2 items-end gap-3">
            <div className="min-w-0">
              <label htmlFor="category" className={labelStyle}>Grupo no orçamento</label>
              <SelectMenu id="category" label="Grupo no orçamento" value={category} options={budgetGroups} onChange={value => setCategory(value as Category)} />
            </div>
            <div className="min-w-0">
              <label htmlFor="customCategory" className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-sm font-medium text-gray-700 dark:text-gray-200">
                Categoria
                <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                  <Sparkles aria-hidden="true" size={10} /> Novo
                </span>
              </label>
              <SelectMenu
                id="customCategory" label="Categoria personalizada (opcional)" value={selectedCategory?.id ?? ''}
                options={[{ value: '', label: 'Sem categoria' }, ...sortedCategories.map(item => ({ value: item.id, label: item.name, color: item.color }))]}
                onChange={setCustomCategory} onManage={() => setManagingCategories(true)}
              />
            </div>
          </div>}

          {!isThirdParty && (
            <div className="!mt-2 flex justify-end">
              <button type="button" onClick={() => setCategoryEditor({})} className="inline-flex min-h-9 items-center gap-1 rounded-lg px-2 text-xs font-medium text-indigo-700 hover:bg-indigo-50 focus-visible:ring-2 focus-visible:ring-indigo-500 dark:text-indigo-300 dark:hover:bg-indigo-500/15">
                <Plus aria-hidden="true" size={14} /> Criar categoria
              </button>
            </div>
          )}

          <div className="!mt-5 divide-y divide-gray-200 rounded-xl border border-gray-200 bg-gray-50 dark:divide-[#354156] dark:border-[#354156] dark:bg-[#1a222e]">
            <div>
              <ExpenseSwitch label="Parcelar despesa" checked={hasInstallments} disabled={isRecurring} onChange={setHasInstallments} />
              {hasInstallments && (
                <div className="flex items-center justify-between gap-3 px-3 pb-2.5">
                  <label htmlFor="installments" className="text-sm text-gray-600 dark:text-gray-300">Número de parcelas</label>
                  <input id="installments" type="number" min={2} step={1} required value={installmentsTotal} onChange={event => setInstallmentsTotal(event.target.value)} className="h-9 w-16 rounded-lg border border-indigo-300 bg-white px-2 text-center text-base text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 sm:text-sm dark:border-indigo-500/60 dark:bg-[#293443] dark:text-gray-100" />
                </div>
              )}
            </div>
            <ExpenseSwitch label="Gasto mensal recorrente" checked={isRecurring} disabled={hasInstallments} onChange={setIsRecurring} />
            <div>
              <ExpenseSwitch label="Despesa de terceiros" description="Não afeta seu orçamento." checked={isThirdParty} disabled={categoryBusy} onChange={setIsThirdParty} />
              {isThirdParty && (
                <div className="px-3 pb-3">
                  <label htmlFor="payerName" className={labelStyle}>Responsável pelo pagamento <span className="text-rose-500 dark:text-rose-300">*</span></label>
                  <input id="payerName" value={payerName} onChange={event => setPayerName(event.target.value)} placeholder="Ex.: Pai, parceiro, amiga" required className={fieldStyle} />
                </div>
              )}
            </div>
          </div>

          <div className="flex justify-end gap-2.5 pt-1.5">
            <button type="button" onClick={onClose} disabled={isSubmitting || categoryBusy} className="h-11 rounded-lg border border-gray-300 bg-white px-4 text-sm font-medium text-gray-700 hover:bg-gray-50 focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:opacity-50 dark:border-[#495568] dark:bg-[#293443] dark:text-gray-200 dark:hover:bg-gray-700">
              Cancelar
            </button>
            <button type="submit" disabled={isSubmitting || categoryBusy} className="h-11 flex-1 rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white hover:bg-indigo-700 focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 disabled:opacity-50 dark:bg-[#5541d8] dark:hover:bg-indigo-600 sm:flex-none">
              {isSubmitting ? 'Salvando...' : isEditing ? 'Salvar alterações' : 'Salvar despesa'}
            </button>
          </div>
        </form>
      </dialog>
      {managingCategories && (
        <ManageExpenseCategoriesDialog
          categories={sortedCategories}
          onEdit={category => setCategoryEditor({ category })}
          onDelete={async id => {
            const error = await onDeleteCategory(id);
            if (!error) setCustomCategory(current => current === id ? '' : current);
            return error;
          }}
          onClose={() => setManagingCategories(false)}
        />
      )}
      {categoryEditor && (
        <ExpenseCategoryDialog
          category={categoryEditor.category}
          onSave={onSaveCategory}
          onSaved={saved => {
            if (!managingCategories) setCustomCategory(saved.id);
            setCategoryEditor(null);
          }}
          returnLabel={managingCategories ? 'Voltar à lista' : 'Voltar à despesa'}
          onClose={() => setCategoryEditor(null)}
        />
      )}
    </>
  );
};

export default ExpenseForm;
