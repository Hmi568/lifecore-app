import { useState, useEffect, useCallback } from 'react';
import { AppState, IncomeEntry, ExpenseEntry, DebtEntry, Habit, Task, Goal, CurrencyCode, PrayerName, PrayerStatus, Note } from '../types';

const STORAGE_KEY = 'global_app_state';

const INITIAL_STATE: AppState = {
  currency: 'PKR',
  income: [],
  expenses: [],
  debts: [],
  habits: [
    {
      id: '5-waqt-namaz',
      name: '5 Waqt Namaz',
      phases: ['Fajr', 'Zuhr', 'Asr', 'Maghrib', 'Isha'],
      checkIns: {},
      createdAt: new Date().toISOString(),
    }
  ],
  tasks: [],
  goals: [],
  prayers: {},
  extraPrayers: {},
  tasbihLogs: {},
  notes: [],
  spiritual: {
    tasbihCount: 0,
    tasbihPhrase: 'SubhanAllah',
    quranLastSurah: '',
    quranLastAyah: '',
    quranPagesRead: 0,
  },
  obligations: {
    birthDate: '',
    pubertyAge: 14,
    prayerQaza: { Fajr: 0, Dhuhr: 0, Asr: 0, Maghrib: 0, Isha: 0 },
    fastingQaza: 0,
    zakatWealth: 0,
    isConfigured: false,
    lastCalculationDate: new Date().toISOString().split('T')[0],
    alreadyOfferedPrayer: 0,
    alreadyOfferedFasting: 0,
  }
};

export function useGlobal() {
  const [state, setState] = useState<AppState>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Merge with INITIAL_STATE to ensure all keys like 'prayers', 'spiritual', and 'obligations' exist
        return { 
          ...INITIAL_STATE, 
          ...parsed, 
          spiritual: { ...INITIAL_STATE.spiritual, ...(parsed.spiritual || {}) },
          obligations: { ...INITIAL_STATE.obligations, ...(parsed.obligations || {}) }
        };
      } catch (e) {
        console.error('Failed to parse saved state', e);
      }
    }
    return INITIAL_STATE;
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  // Auto-update obligations daily
  useEffect(() => {
    if (state.obligations?.isConfigured && state.obligations.lastCalculationDate) {
      const today = new Date().toISOString().split('T')[0];
      const lastCalcStr = state.obligations.lastCalculationDate;
      
      if (lastCalcStr < today) {
        const lastCalc = new Date(lastCalcStr);
        const current = new Date(today);
        const diffTime = current.getTime() - lastCalc.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        if (diffDays > 0) {
          setState(prev => {
            if (!prev.obligations) return prev;
            return {
              ...prev,
              obligations: {
                ...prev.obligations,
                lastCalculationDate: today,
                prayerQaza: {
                  Fajr: prev.obligations.prayerQaza.Fajr + diffDays,
                  Dhuhr: prev.obligations.prayerQaza.Dhuhr + diffDays,
                  Asr: prev.obligations.prayerQaza.Asr + diffDays,
                  Maghrib: prev.obligations.prayerQaza.Maghrib + diffDays,
                  Isha: prev.obligations.prayerQaza.Isha + diffDays,
                },
                fastingQaza: prev.obligations.fastingQaza + (today.split('-')[1] === '09' ? diffDays : 0) // Basic Ramadan logic
              }
            };
          });
        }
      }
    }
  }, [state.obligations?.isConfigured, state.obligations?.lastCalculationDate]);

  const addIncome = useCallback((entry: Omit<IncomeEntry, 'id'>) => {
    setState(prev => ({
      ...prev,
      income: [...prev.income, { ...entry, id: crypto.randomUUID() }]
    }));
  }, []);

  const updateIncome = useCallback((id: string, updates: Partial<IncomeEntry>) => {
    setState(prev => ({
      ...prev,
      income: prev.income.map(e => e.id === id ? { ...e, ...updates } : e)
    }));
  }, []);

  const addExpense = useCallback((entry: Omit<ExpenseEntry, 'id'>) => {
    setState(prev => ({
      ...prev,
      expenses: [...prev.expenses, { ...entry, id: crypto.randomUUID() }]
    }));
  }, []);

  const updateExpense = useCallback((id: string, updates: Partial<ExpenseEntry>) => {
    setState(prev => ({
      ...prev,
      expenses: prev.expenses.map(e => e.id === id ? { ...e, ...updates } : e)
    }));
  }, []);

  const addDebt = useCallback((entry: Omit<DebtEntry, 'id'>) => {
    setState(prev => ({
      ...prev,
      debts: [...prev.debts, { ...entry, id: crypto.randomUUID() }]
    }));
  }, []);

  const updateDebt = useCallback((id: string, updates: Partial<DebtEntry>) => {
    setState(prev => ({
      ...prev,
      debts: prev.debts.map(d => d.id === id ? { ...d, ...updates } : d)
    }));
  }, []);

  const addHabit = useCallback((habit: Omit<Habit, 'id' | 'createdAt' | 'checkIns'>) => {
    setState(prev => ({
      ...prev,
      habits: [...prev.habits, { ...habit, id: crypto.randomUUID(), createdAt: new Date().toISOString(), checkIns: {} }]
    }));
  }, []);

  const checkHabit = useCallback((habitId: string, date: string, value: boolean | string[]) => {
    setState(prev => ({
      ...prev,
      habits: prev.habits.map(h => {
        if (h.id === habitId) {
          return {
            ...h,
            checkIns: {
              ...h.checkIns,
              [date]: value
            }
          };
        }
        return h;
      })
    }));
  }, []);

  const addTask = useCallback((task: Omit<Task, 'id'>) => {
    setState(prev => ({
      ...prev,
      tasks: [...prev.tasks, { ...task, id: crypto.randomUUID() }]
    }));
  }, []);

  const toggleTask = useCallback((id: string) => {
    setState(prev => ({
      ...prev,
      tasks: prev.tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t)
    }));
  }, []);

  const addGoal = useCallback((goal: Omit<Goal, 'id' | 'createdAt'>) => {
    setState(prev => ({
      ...prev,
      goals: [...prev.goals, { ...goal, id: crypto.randomUUID(), createdAt: new Date().toISOString() }]
    }));
  }, []);

  const updateGoal = useCallback((id: string, updates: Partial<Goal>) => {
    setState(prev => ({
      ...prev,
      goals: prev.goals.map(g => g.id === id ? { ...g, ...updates } : g)
    }));
  }, []);

  const deleteItem = useCallback((type: keyof AppState, id: string) => {
    setState(prev => ({
      ...prev,
      [type]: (prev[type] as any[]).filter((item: any) => item.id !== id)
    }));
  }, []);

  const setAiInsight = useCallback((text: string) => {
    setState(prev => ({
      ...prev,
      lastAiInsight: { text, date: new Date().toISOString() }
    }));
  }, []);

  const setCurrency = useCallback((currency: CurrencyCode) => {
    setState(prev => ({ ...prev, currency }));
  }, []);

  const updatePrayer = useCallback((date: string, prayer: PrayerName, status: PrayerStatus) => {
    setState(prev => {
      const oldStatus = prev.prayers?.[date]?.[prayer] || 'None';
      let newState = { ...prev };

      // Increment Qaza if status changes TO 'Missed' from anything else
      if (status === 'Missed' && oldStatus !== 'Missed' && prev.obligations?.isConfigured) {
        newState = {
          ...newState,
          obligations: {
            ...newState.obligations!,
            prayerQaza: {
              ...newState.obligations!.prayerQaza,
              [prayer]: newState.obligations!.prayerQaza[prayer] + 1
            }
          }
        };
      }
      
      // Optional: Decrement Qaza if status changes FROM 'Missed' to something positive
      // (This is tricky because user might just be correcting a mistake)
      // Let's stick to explicit Qaza offering for now.

      return {
        ...newState,
        prayers: {
          ...newState.prayers,
          [date]: {
            ...(newState.prayers?.[date] || {}),
            [prayer]: status
          } as Record<PrayerName, PrayerStatus>
        }
      };
    });
  }, []);

  const updateSpiritual = useCallback((updates: Partial<AppState['spiritual']>) => {
    setState(prev => ({
      ...prev,
      spiritual: { ...prev.spiritual, ...updates }
    }));
  }, []);

  const updateObligations = useCallback((updates: Partial<AppState['obligations']>) => {
    setState(prev => ({
      ...prev,
      obligations: prev.obligations ? { ...prev.obligations, ...updates } : updates as any
    }));
  }, []);

  const offerQaza = useCallback((prayer: PrayerName) => {
    setState(prev => {
      if (!prev.obligations || prev.obligations.prayerQaza[prayer] <= 0) return prev;
      return {
        ...prev,
        obligations: {
          ...prev.obligations,
          prayerQaza: {
            ...prev.obligations.prayerQaza,
            [prayer]: Math.max(0, prev.obligations.prayerQaza[prayer] - 1)
          }
        }
      };
    });
  }, []);

  const updateExtraPrayers = useCallback((date: string, nawafil: string[]) => {
    setState(prev => ({
      ...prev,
      extraPrayers: {
        ...prev.extraPrayers,
        [date]: nawafil
      }
    }));
  }, []);

  const recordTasbih = useCallback((date: string, phrase: string, count: number) => {
    setState(prev => {
      const logs = prev.tasbihLogs || {};
      const dailyLogs = logs[date] || {};
      return {
        ...prev,
        tasbihLogs: {
          ...logs,
          [date]: {
            ...dailyLogs,
            [phrase]: (dailyLogs[phrase] || 0) + count
          }
        }
      };
    });
  }, []);

  const addNote = useCallback((note: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>) => {
    setState(prev => {
      const now = new Date().toISOString();
      return {
        ...prev,
        notes: [
          {
            ...note,
            id: crypto.randomUUID(),
            createdAt: now,
            updatedAt: now
          } as Note,
          ...prev.notes
        ]
      };
    });
  }, []);

  const updateNote = useCallback((id: string, updates: Partial<Note>) => {
    setState(prev => ({
      ...prev,
      notes: prev.notes.map(n => n.id === id ? { ...n, ...updates, updatedAt: new Date().toISOString() } : n)
    }));
  }, []);

  const exportData = useCallback(() => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `global-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [state]);

  const importData = useCallback((jsonString: string) => {
    try {
      const parsed = JSON.parse(jsonString);
      setState(parsed);
    } catch (e) {
      alert('Invalid backup file');
    }
  }, []);

  return {
    state,
    addIncome,
    updateIncome,
    addExpense,
    updateExpense,
    addDebt,
    updateDebt,
    addHabit,
    checkHabit,
    addTask,
    toggleTask,
    addGoal,
    updateGoal,
    deleteItem,
    setAiInsight,
    exportData,
    importData,
    setCurrency,
    updatePrayer,
    updateSpiritual,
    updateObligations,
    offerQaza,
    updateExtraPrayers,
    recordTasbih,
    addNote,
    updateNote,
  };
}
