// src/utils/index.ts
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Linking, Platform } from 'react-native';
import XLSX from 'xlsx';
import { format } from 'date-fns';
import { Transaction } from '../store';

// ─── Currency Formatter ────────────────────────────────────────────────────────
export const formatINR = (amount: number): string => {
  if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)}L`;
  if (amount >= 1000) return `₹${(amount / 1000).toFixed(1)}K`;
  return `₹${amount.toLocaleString('en-IN')}`;
};

export const formatINRFull = (amount: number): string =>
  `₹${amount.toLocaleString('en-IN')}`;

// ─── Date Helpers ──────────────────────────────────────────────────────────────
export const formatDate = (iso: string): string => {
  try {
    return format(new Date(iso), 'dd MMM yyyy');
  } catch {
    return iso;
  }
};

export const todayISO = (): string => new Date().toISOString();

// ─── Category Icons ────────────────────────────────────────────────────────────
export const INCOME_TYPE_ICONS: Record<string, string> = {
  Salary: '💼',
  Freelance: '💻',
  Business: '🏪',
  Gift: '🎁',
  Investment: '📈',
  Other: '💰',
};

export const EXPENSE_TYPE_ICONS: Record<string, string> = {
  Food: '🍔',
  Travel: '🚌',
  Health: '💊',
  Shopping: '🛍️',
  Education: '📚',
  Entertainment: '🎮',
  Bills: '📄',
  Other: '💸',
};

export const CATEGORY_COLORS: Record<string, string> = {
  Needs: '#34d399',
  Wants: '#fbbf24',
  Waste: '#f87171',
};

// ─── UPI Deep Link ─────────────────────────────────────────────────────────────
export const openUPI = async (amount: number, note: string = '') => {
  // Generic UPI intent — opens user's default UPI app (GPay, PhonePe, Paytm, etc.)
  const upiUrl =
    Platform.OS === 'android'
      ? `upi://pay?am=${amount}&cu=INR&tn=${encodeURIComponent(note)}`
      : `gpay://upi/pay?am=${amount}&cu=INR&tn=${encodeURIComponent(note)}`;

  const canOpen = await Linking.canOpenURL(upiUrl).catch(() => false);

  if (canOpen) {
    await Linking.openURL(upiUrl);
  } else {
    // Fallback: try individual apps
    const fallbacks = [
      `phonepe://pay?am=${amount}&cu=INR`,
      `paytmmp://pay?am=${amount}`,
      `gpay://upi/pay?am=${amount}&cu=INR`,
    ];
    for (const url of fallbacks) {
      const ok = await Linking.canOpenURL(url).catch(() => false);
      if (ok) {
        await Linking.openURL(url);
        return;
      }
    }
    // Last resort: open BHIM web
    Linking.openURL('https://www.bhimupi.org.in');
  }
};

// ─── XLSX Export ───────────────────────────────────────────────────────────────
export const exportToXLSX = async (
  transactions: Transaction[],
  monthLabel: string = 'All'
): Promise<void> => {
  const wb = XLSX.utils.book_new();

  // Sheet 1: All Transactions
  const txRows = transactions.map((t) => ({
    Date: formatDate(t.date),
    Type: t.kind === 'income' ? 'Income' : 'Expense',
    Amount: t.amount,
    Category: t.kind === 'income' ? t.incomeType ?? '' : t.category ?? '',
    'Sub-type':
      t.kind === 'income' ? t.incomeType ?? '' : t.expenseType ?? '',
    'Payment Mode': t.paymentMode ?? (t.kind === 'income' ? 'Online' : ''),
    Note: t.note,
  }));

  const txSheet = XLSX.utils.json_to_sheet(txRows);
  txSheet['!cols'] = [
    { wch: 14 }, { wch: 10 }, { wch: 12 }, { wch: 14 },
    { wch: 14 }, { wch: 14 }, { wch: 30 },
  ];
  XLSX.utils.book_append_sheet(wb, txSheet, 'Transactions');

  // Sheet 2: Summary
  const income = transactions
    .filter((t) => t.kind === 'income')
    .reduce((s, t) => s + t.amount, 0);
  const expense = transactions
    .filter((t) => t.kind === 'expense')
    .reduce((s, t) => s + t.amount, 0);

  const summaryRows = [
    { Metric: 'Total Income', Amount: income },
    { Metric: 'Total Expense', Amount: expense },
    { Metric: 'Balance', Amount: income - expense },
    { Metric: 'Needs', Amount: transactions.filter(t => t.category === 'Needs').reduce((s, t) => s + t.amount, 0) },
    { Metric: 'Wants', Amount: transactions.filter(t => t.category === 'Wants').reduce((s, t) => s + t.amount, 0) },
    { Metric: 'Waste', Amount: transactions.filter(t => t.category === 'Waste').reduce((s, t) => s + t.amount, 0) },
  ];
  const summarySheet = XLSX.utils.json_to_sheet(summaryRows);
  summarySheet['!cols'] = [{ wch: 20 }, { wch: 14 }];
  XLSX.utils.book_append_sheet(wb, summarySheet, 'Summary');

  // Write & Share
  const wbOut = XLSX.write(wb, { type: 'base64', bookType: 'xlsx' });
  const filename = `FinTrack_${monthLabel.replace(/\s/g, '_')}.xlsx`;
  const fileUri = `${FileSystem.documentDirectory}${filename}`;

  await FileSystem.writeAsStringAsync(fileUri, wbOut, {
    encoding: FileSystem.EncodingType.Base64,
  });

  const canShare = await Sharing.isAvailableAsync();
  if (canShare) {
    await Sharing.shareAsync(fileUri, {
      mimeType:
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      dialogTitle: `FinTrack Report — ${monthLabel}`,
      UTI: 'com.microsoft.excel.xlsx',
    });
  }
};
