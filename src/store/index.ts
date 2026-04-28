// src/store/index.ts
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { MMKV } from 'react-native-mmkv';

const storage = new MMKV({ id: 'fintrack-storage' });

const mmkvStorage = {
  getItem: (name: string) => storage.getString(name) ?? null,
  setItem: (name: string, value: string) => storage.set(name, value),
  removeItem: (name: string) => storage.delete(name),
};

export type IncomeType =
  | 'Salary'
  | 'Freelance'
  | 'Business'
  | 'Gift'
  | 'Investment'
  | 'Other';

export type ExpenseCategory = 'Needs' | 'Wants' | 'Waste';
export type ExpenseType =
  | 'Food'
  | 'Travel'
  | 'Health'
  | 'Shopping'
  | 'Education'
  | 'Entertainment'
  | 'Bills'
  | 'Other';

export type PaymentMode = 'Online' | 'Cash';

export interface Transaction {
  id: string;
  kind: 'income' | 'expense';
  amount: number;
  date: string; // ISO string
  note: string;
  // income-specific
  incomeType?: IncomeType;
  // expense-specific
  category?: ExpenseCategory;
  expenseType?: ExpenseType;
  paymentMode?: PaymentMode;
}

export interface AssetItem {
  id: string;
  label: string;
  amount: number;
}

export interface LiabilityItem {
  id: string;
  label: string;
  amount: number;
}

export interface UserProfile {
  email: string;
  phone: string;
  name: string;
  isVerified: boolean;
}

interface FinTrackState {
  user: UserProfile | null;
  transactions: Transaction[];
  assets: AssetItem[];
  liabilities: LiabilityItem[];

  // Auth
  setUser: (user: UserProfile) => void;
  logout: () => void;

  // Transactions
  addTransaction: (tx: Omit<Transaction, 'id'>) => void;
  deleteTransaction: (id: string) => void;

  // Assets
  addAsset: (item: Omit<AssetItem, 'id'>) => void;
  updateAsset: (id: string, item: Partial<AssetItem>) => void;
  deleteAsset: (id: string) => void;

  // Liabilities
  addLiability: (item: Omit<LiabilityItem, 'id'>) => void;
  updateLiability: (id: string, item: Partial<LiabilityItem>) => void;
  deleteLiability: (id: string) => void;

  // Derived
  getTotalIncome: () => number;
  getTotalExpense: () => number;
  getBalance: () => number;
  getTotalAssets: () => number;
  getTotalLiabilities: () => number;
  getNetWorth: () => number;
  getTransactionsByMonth: (year: number, month: number) => Transaction[];
}

const uid = () => Math.random().toString(36).slice(2, 10);

export const useStore = create<FinTrackState>()(
  persist(
    (set, get) => ({
      user: null,
      transactions: [],
      assets: [
        { id: uid(), label: 'Savings A/C', amount: 80000 },
        { id: uid(), label: 'Investments', amount: 110000 },
        { id: uid(), label: 'Cash', amount: 20000 },
      ],
      liabilities: [
        { id: uid(), label: 'Credit Card', amount: 42000 },
        { id: uid(), label: 'Loan EMI', amount: 38000 },
        { id: uid(), label: 'Pending Bills', amount: 5650 },
      ],

      setUser: (user) => set({ user }),
      logout: () => set({ user: null }),

      addTransaction: (tx) =>
        set((s) => ({
          transactions: [{ ...tx, id: uid() }, ...s.transactions],
        })),

      deleteTransaction: (id) =>
        set((s) => ({
          transactions: s.transactions.filter((t) => t.id !== id),
        })),

      addAsset: (item) =>
        set((s) => ({ assets: [...s.assets, { ...item, id: uid() }] })),

      updateAsset: (id, item) =>
        set((s) => ({
          assets: s.assets.map((a) => (a.id === id ? { ...a, ...item } : a)),
        })),

      deleteAsset: (id) =>
        set((s) => ({ assets: s.assets.filter((a) => a.id !== id) })),

      addLiability: (item) =>
        set((s) => ({
          liabilities: [...s.liabilities, { ...item, id: uid() }],
        })),

      updateLiability: (id, item) =>
        set((s) => ({
          liabilities: s.liabilities.map((l) =>
            l.id === id ? { ...l, ...item } : l
          ),
        })),

      deleteLiability: (id) =>
        set((s) => ({
          liabilities: s.liabilities.filter((l) => l.id !== id),
        })),

      getTotalIncome: () =>
        get()
          .transactions.filter((t) => t.kind === 'income')
          .reduce((sum, t) => sum + t.amount, 0),

      getTotalExpense: () =>
        get()
          .transactions.filter((t) => t.kind === 'expense')
          .reduce((sum, t) => sum + t.amount, 0),

      getBalance: () => get().getTotalIncome() - get().getTotalExpense(),

      getTotalAssets: () =>
        get().assets.reduce((sum, a) => sum + a.amount, 0),

      getTotalLiabilities: () =>
        get().liabilities.reduce((sum, l) => sum + l.amount, 0),

      getNetWorth: () => get().getTotalAssets() - get().getTotalLiabilities(),

      getTransactionsByMonth: (year, month) =>
        get().transactions.filter((t) => {
          const d = new Date(t.date);
          return d.getFullYear() === year && d.getMonth() === month;
        }),
    }),
    {
      name: 'fintrack-store',
      storage: createJSONStorage(() => mmkvStorage),
    }
  )
);
