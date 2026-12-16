export enum Category {
  INVESTMENTS = 'INVESTMENTS',
  FIXED_COSTS = 'FIXED_COSTS',
  COMFORT = 'COMFORT',
  GOALS = 'GOALS',
  PLEASURES = 'PLEASURES',
  KNOWLEDGE = 'KNOWLEDGE',
  UNCATEGORIZED = 'UNCATEGORIZED',
}

export interface Expense {
  id: string;
  groupId?: string;
  name: string;
  amount: number;
  category: Category;
  customCategory?: string;
  dueDate: string; // YYYY-MM-DD
  installments?: {
    current: number;
    total: number;
  };
  recurrence?: 'monthly';
  recurrenceEndDate?: string; 

  payer?: string;
}

export interface CategoryInfo {
  name: string;
  target: number;
  color: string;
}

export interface CustomCategory {
  id: string;
  name: string;
  color: string;
  archived?: boolean;
}
