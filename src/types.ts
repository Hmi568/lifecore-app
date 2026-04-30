/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type PaymentMethod = 'Cash' | 'Bank' | 'Wallet' | 'Pending';

export interface IncomeEntry {
  id: string;
  date: string;
  amount: number;
  source: string;
  paymentMethod: PaymentMethod;
  notes?: string;
}

export interface ExpenseEntry {
  id: string;
  date: string;
  amount: number;
  category: string;
  paymentMethod: PaymentMethod;
  notes?: string;
}

export type DebtType = 'Given' | 'Taken';
export type DebtStatus = 'Pending' | 'Returned' | 'Partial';

export interface DebtEntry {
  id: string;
  personName: string;
  type: DebtType;
  amount: number;
  date: string;
  dueDate?: string;
  amountReturned: number;
  notes?: string;
  status: DebtStatus;
  paymentPlan?: 'Full' | 'Installment';
  installmentDetails?: {
    amount: number;
    frequency: 'Weekly' | 'Monthly' | 'Quarterly';
    totalInstallments: number;
  };
}

export interface Habit {
  id: string;
  name: string;
  phases?: string[]; // e.g., ['Fajr', 'Zuhr', 'Asr', 'Maghrib', 'Isha']
  checkIns: Record<string, boolean | string[]>; // date string -> boolean (simple) or string[] (phases)
  createdAt: string;
}

export type TaskPriority = 'High' | 'Medium' | 'Low';
export type TaskRepeat = 'None' | 'Daily' | 'Weekly' | 'Monthly';

export interface Task {
  id: string;
  title: string;
  category: string;
  priority: TaskPriority;
  deadline?: string;
  repeat: TaskRepeat;
  completed: boolean;
  notes?: string;
}

export interface Milestone {
  id: string;
  title: string;
  completed: boolean;
}

export interface Goal {
  id: string;
  title: string;
  targetAmount?: number;
  currentAmount?: number;
  targetResult?: string;
  deadline: string;
  priority: TaskPriority;
  why: string;
  milestones: Milestone[];
  notes?: string;
  createdAt: string;
}

export type NoteCategory = 'Idea' | 'Experience' | 'Observation' | 'General';

export interface Note {
  id: string;
  title: string;
  content: string;
  category: NoteCategory;
  createdAt: string;
  updatedAt: string;
}

export type PrayerName = 'Fajr' | 'Dhuhr' | 'Asr' | 'Maghrib' | 'Isha';
export type PrayerStatus = 'On Time' | 'Jamaat' | 'Qadha' | 'Missed' | 'None';

export type CurrencyCode = 'PKR' | 'AED' | 'USD' | 'INR' | 'EUR' | 'GBP';

export interface AppState {
  currency: CurrencyCode;
  income: IncomeEntry[];
  expenses: ExpenseEntry[];
  debts: DebtEntry[];
  habits: Habit[];
  tasks: Task[];
  goals: Goal[];
  prayers: Record<string, Record<PrayerName, PrayerStatus>>; // date -> prayerName -> status
  extraPrayers: Record<string, string[]>; // date -> array of nawafil names
  notes: Note[];
  spiritual: {
    tasbihCount: number;
    tasbihPhrase: string;
    quranLastSurah: string;
    quranLastAyah: string;
    quranPagesRead: number;
  };
  tasbihLogs?: Record<string, Record<string, number>>; // date -> { phrase: count }
  obligations?: {
    birthDate: string;
    pubertyAge: number;
    prayerQaza: Record<PrayerName, number>;
    fastingQaza: number;
    zakatWealth: number;
    isConfigured: boolean;
    lastCalculationDate?: string;
    alreadyOfferedPrayer?: number;
    alreadyOfferedFasting?: number;
  };
  lastAiInsight?: {
    text: string;
    date: string;
  };
}
