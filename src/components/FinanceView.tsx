import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AppState, IncomeEntry, ExpenseEntry, PaymentMethod, DebtEntry, DebtType, DebtStatus } from '../types';
import { formatCurrency, cn } from '../lib/utils';
import { 
  Plus, 
  Minus, 
  History, 
  TrendingUp, 
  X, 
  Edit2,
  Trash2, 
  User, 
  ArrowUpRight, 
  ArrowDownRight, 
  Wallet, 
  AlertCircle,
  TrendingDown,
  DollarSign, 
  PieChart,
  CheckCircle2,
  Clock
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { FileText, ChevronDown } from 'lucide-react';

interface FinanceViewProps {
  state: AppState;
  onAddIncome: (entry: Omit<IncomeEntry, 'id'>) => void;
  onUpdateIncome: (id: string, updates: Partial<IncomeEntry>) => void;
  onAddExpense: (entry: Omit<ExpenseEntry, 'id'>) => void;
  onUpdateExpense: (id: string, updates: Partial<ExpenseEntry>) => void;
  onDeleteIncome: (id: string) => void;
  onDeleteExpense: (id: string) => void;
  onAddDebt: (debt: Omit<DebtEntry, 'id'>) => void;
  onUpdateDebt: (id: string, updates: Partial<DebtEntry>) => void;
  onDeleteDebt: (id: string) => void;
}

const EXPENSE_CATEGORIES = ['Food', 'Fuel', 'Rent', 'Bills', 'Shopping', 'Family', 'Mobile/Data', 'Maintenance', 'Other'];
const INCOME_SOURCES = ['Salary', 'Freelance', 'Delivery', 'Gift', 'Side Hustle', 'Refund', 'Other'];

export function FinanceView({ 
  state, 
  onAddIncome, 
  onUpdateIncome,
  onAddExpense, 
  onUpdateExpense,
  onDeleteIncome, 
  onDeleteExpense,
  onAddDebt,
  onUpdateDebt,
  onDeleteDebt
}: FinanceViewProps) {
  const [activeMode, setActiveMode] = useState<'analysis' | 'recent' | 'debts'>('analysis');
  const [showModal, setShowModal] = useState<'income' | 'expense' | 'debt' | null>(null);
  const [showPaymentModal, setShowPaymentModal] = useState<string | null>(null);
  const [editingItem, setEditingItem] = useState<IncomeEntry | ExpenseEntry | DebtEntry | null>(null);
  const [debtPaymentPlan, setDebtPaymentPlan] = useState<'Full' | 'Installment'>('Full');
  const [formAmount, setFormAmount] = useState<string>('');
  const [formInstAmount, setFormInstAmount] = useState<string>('');
  const [statsPeriod, setStatsPeriod] = useState<'Daily' | 'Weekly' | 'Monthly' | 'Yearly'>('Monthly');

  const filteredData = useMemo(() => {
    const now = new Date();
    const periodStart = new Date();
    
    if (statsPeriod === 'Daily') {
      periodStart.setHours(0, 0, 0, 0);
    } else if (statsPeriod === 'Weekly') {
      periodStart.setDate(now.getDate() - 7);
    } else if (statsPeriod === 'Monthly') {
      periodStart.setMonth(now.getMonth() - 1);
    } else if (statsPeriod === 'Yearly') {
      periodStart.setFullYear(now.getFullYear() - 1);
    }

    const filterFn = (item: { date: string }) => new Date(item.date) >= periodStart;

    const filteredIncome = state.income.filter(filterFn);
    const filteredExpenses = state.expenses.filter(filterFn);
    
    const incomeTotal = filteredIncome.reduce((sum, e) => sum + e.amount, 0);
    const expenseTotal = filteredExpenses.reduce((sum, e) => sum + e.amount, 0);
    
    return {
      income: filteredIncome,
      expenses: filteredExpenses,
      incomeTotal,
      expenseTotal,
      balance: incomeTotal - expenseTotal
    };
  }, [state.income, state.expenses, statsPeriod]);

  const calculatedInstallments = useMemo(() => {
    const total = parseFloat(formAmount);
    const inst = parseFloat(formInstAmount);
    if (total > 0 && inst > 0) {
      return Math.ceil(total / inst).toString();
    }
    return '';
  }, [formAmount, formInstAmount]);

  const chartData = useMemo(() => {
    // Generate last 7 days chart data
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      
      const dayIncome = state.income
        .filter(entry => entry.date === dateStr)
        .reduce((sum, e) => sum + e.amount, 0);
      
      const dayExpense = state.expenses
        .filter(entry => entry.date === dateStr)
        .reduce((sum, e) => sum + e.amount, 0);

      days.push({
        name: date.toLocaleDateString('en-US', { weekday: 'short' }),
        income: dayIncome,
        expense: dayExpense,
      });
    }
    return days;
  }, [state]);

  const categoryData = useMemo(() => {
    const counts: Record<string, number> = {};
    state.expenses.forEach(e => {
      counts[e.category] = (counts[e.category] || 0) + e.amount;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
  }, [state.expenses]);

  const totals = useMemo(() => {
    const totalIncome = state.income.reduce((sum, e) => sum + e.amount, 0);
    const totalExpense = state.expenses.reduce((sum, e) => sum + e.amount, 0);
    
    const totalCashIn = state.income.filter(e => e.paymentMethod !== 'Pending').reduce((sum, e) => sum + e.amount, 0);
    const pendingIncome = state.income.filter(e => e.paymentMethod === 'Pending').reduce((sum, e) => sum + e.amount, 0);
    const actualExpense = state.expenses.filter(e => e.paymentMethod !== 'Pending').reduce((sum, e) => sum + e.amount, 0);
    const balance = totalCashIn - actualExpense;
    
    const debtToReceive = state.debts
      .filter(d => d.type === 'Given' && d.status !== 'Returned')
      .reduce((sum, d) => sum + (d.amount - d.amountReturned), 0);
    const debtToPay = state.debts
      .filter(d => d.type === 'Taken' && d.status !== 'Returned')
      .reduce((sum, d) => sum + (d.amount - d.amountReturned), 0);

    return { 
      totalIncome, 
      totalExpense, 
      totalCashIn,
      pendingIncome,
      balance,
      debtToReceive,
      debtToPay
    };
  }, [state]);

  const generateDetailedReport = () => {
    const doc = new jsPDF();
    const currency = state.currency;
    
    // Header
    doc.setFontSize(22);
    doc.setTextColor(79, 70, 229); // Indigo
    doc.text('Global Comprehensive Finance Report', 14, 22);
    
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 30);
    doc.text(`Reporting Period: Last ${statsPeriod}`, 14, 35);
    doc.text(`Currency: ${currency}`, 14, 40);

    // Summary Section
    doc.setFontSize(14);
    doc.setTextColor(30, 41, 59); // Slate 800
    doc.text('Financial Summary', 14, 55);
    
    autoTable(doc, {
      startY: 60,
      head: [['Metric', 'Amount']],
      body: [
        ['Total Income (Period)', formatCurrency(filteredData.incomeTotal, currency)],
        ['Total Expenses (Period)', formatCurrency(filteredData.expenseTotal, currency)],
        ['Net Balance (Period)', formatCurrency(filteredData.balance, currency)],
        ['Current Balance (All time)', formatCurrency(totals.balance, currency)],
        ['Total Receivable', formatCurrency(totals.debtToReceive, currency)],
        ['Total Payable', formatCurrency(totals.debtToPay, currency)],
      ],
      theme: 'striped',
      headStyles: { fillColor: [79, 70, 229] },
    });

    // Expenses by Category
    const expCats: Record<string, number> = {};
    filteredData.expenses.forEach(e => expCats[e.category] = (expCats[e.category] || 0) + e.amount);
    const expCatData = Object.entries(expCats).sort((a,b) => b[1] - a[1]);

    if (expCatData.length > 0) {
      doc.setFontSize(14);
      doc.text('Expense Breakdown', 14, (doc as any).lastAutoTable.finalY + 15);
      autoTable(doc, {
        startY: (doc as any).lastAutoTable.finalY + 20,
        head: [['Category', 'Amount', 'Percentage']],
        body: expCatData.map(([name, value]) => [
          name, 
          formatCurrency(value, currency),
          `${Math.round((value / filteredData.expenseTotal) * 100)}%`
        ]),
        headStyles: { fillColor: [244, 63, 94] }, // Rose
      });
    }

    // Detailed Transactions
    doc.addPage();
    doc.setFontSize(16);
    doc.setTextColor(30, 41, 59);
    doc.text('Detailed Transaction History', 14, 22);
    
    const transactions = [
      ...filteredData.income.map(i => ({ ...i, type: 'Income' })),
      ...filteredData.expenses.map(e => ({ ...e, type: 'Expense' }))
    ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    if (transactions.length > 0) {
      autoTable(doc, {
        startY: 30,
        head: [['Date', 'Type', 'Amount', 'Category/Source', 'Method', 'Notes']],
        body: transactions.map(entry => [
          entry.date,
          entry.type,
          formatCurrency(entry.amount, currency),
          'source' in entry ? entry.source : entry.category,
          entry.paymentMethod || 'Cash',
          entry.notes || ''
        ]),
        headStyles: { fillColor: [79, 70, 229] },
        alternateRowStyles: { fillColor: [249, 250, 251] },
      });
    } else {
      doc.setFontSize(10);
      doc.text('No transactions found for this period.', 14, 35);
    }

    doc.save(`global_finance_detailed_${statsPeriod.toLowerCase()}_${new Date().toISOString().split('T')[0]}.pdf`);
  };

  const handlePartialPayment = (id: string, amount: number) => {
    const debt = state.debts.find(d => d.id === id);
    if (!debt) return;
    const newReturned = debt.amountReturned + amount;
    const isFullyReturned = newReturned >= debt.amount;
    onUpdateDebt(id, {
      amountReturned: newReturned,
      status: isFullyReturned ? 'Returned' : 'Partial'
    });
    setShowPaymentModal(null);
  };

  return (
    <div className="space-y-6 pb-24 md:pb-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-black tracking-tight text-indigo-950">Finance</h1>
          <p className="text-indigo-500/60 text-xs md:text-sm font-medium">Manage your money and settlements.</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => setShowModal('income')}
            className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-emerald-600 text-white px-4 py-2.5 rounded-xl text-xs font-bold hover:bg-emerald-700 transition-colors shadow-sm uppercase tracking-widest"
          >
            <Plus className="w-3.5 h-3.5" /> Income
          </button>
          <button 
            onClick={() => setShowModal('expense')}
            className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-rose-600 text-white px-4 py-2.5 rounded-xl text-xs font-bold hover:bg-rose-700 transition-colors shadow-sm uppercase tracking-widest"
          >
            <Plus className="w-3.5 h-3.5" /> Expense
          </button>
        </div>
      </header>

      {/* Main Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-4">
        <StatCard 
          id="finance-income"
          title="Total Income" 
          value={formatCurrency(totals.totalIncome, state.currency)} 
          icon={ArrowUpRight} 
          color="emerald"
          subtitle={`${formatCurrency(totals.pendingIncome, state.currency)} Pending`}
        />
        <StatCard 
          id="finance-expense"
          title="Total Expenses" 
          value={formatCurrency(totals.totalExpense, state.currency)} 
          icon={ArrowDownRight} 
          color="rose"
        />
        <StatCard 
          id="finance-cash-in"
          title="Total Cash In" 
          value={formatCurrency(totals.totalCashIn, state.currency)} 
          icon={DollarSign} 
          color="amber"
          subtitle="Non-Pending"
        />
        <StatCard 
          id="finance-balance"
          title="Current Balance" 
          value={formatCurrency(totals.balance, state.currency)} 
          icon={TrendingUp} 
          color="purple"
          subtitle="Cash in hand"
        />
        <StatCard 
          id="finance-receivable"
          title="Receivable" 
          value={formatCurrency(totals.debtToReceive, state.currency)} 
          icon={Wallet} 
          color="indigo"
        />
        <StatCard 
          id="finance-payable"
          title="Payable" 
          value={formatCurrency(totals.debtToPay, state.currency)} 
          icon={AlertCircle} 
          color="stone"
        />
      </div>

      <div className="bg-white border border-gray-100 rounded-[2.5rem] p-8 shadow-sm text-gray-800">
        <div className="flex items-center justify-between mb-8">
          <h3 className="font-black text-[10px] uppercase tracking-widest text-indigo-400">Activity Overview</h3>
          <PieChart className="w-4 h-4 text-indigo-400" />
        </div>
        <div className="h-[200px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 9, fontWeight: 700, fill: '#94a3b8' }} />
              <YAxis hide />
              <Tooltip 
                contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 8px 24px rgba(79,70,229,0.1)', fontSize: '11px', fontWeight: 700 }}
                cursor={{ fill: '#f8fafc', radius: 4 }}
              />
              <Bar 
                dataKey="income" 
                fill="#10b981" 
                radius={[4, 4, 0, 0]} 
                barSize={12} 
                label={{ position: 'top', fontSize: 8, fontWeight: 700, fill: '#10b981', formatter: (val: number) => val > 0 ? formatCurrency(val, state.currency).replace(/[A-Z\s]/g, '') : '' }}
              />
              <Bar 
                dataKey="expense" 
                fill="#f43f5e" 
                radius={[4, 4, 0, 0]} 
                barSize={12} 
                label={{ position: 'top', fontSize: 8, fontWeight: 700, fill: '#f43f5e', formatter: (val: number) => val > 0 ? formatCurrency(val, state.currency).replace(/[A-Z\s]/g, '') : '' }}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Financial Reporting Section */}
      <div className="bg-white border border-gray-100 rounded-[2.5rem] p-8 shadow-sm text-gray-800">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
            <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center border border-indigo-100 italic font-serif">
                   <FileText className="w-5 h-5" />
                </div>
                <div>
                   <h3 className="font-black text-sm tracking-tight text-indigo-900 leading-none mb-1.5Caps">Detailed Intelligence</h3>
                   <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Generate Comprehensive Reports</p>
                </div>
            </div>
            
            <div className="flex bg-gray-50 p-1 rounded-2xl border border-gray-100 w-full md:w-auto">
                {(['Daily', 'Weekly', 'Monthly', 'Yearly'] as const).map(p => (
                   <button 
                     key={p} 
                     onClick={() => setStatsPeriod(p)}
                     className={cn(
                       "flex-1 px-4 py-2.5 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all",
                       statsPeriod === p ? "bg-white text-indigo-600 shadow-sm border border-indigo-50" : "text-gray-400"
                     )}
                   >
                     {p}
                   </button>
                ))}
            </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
            <div className="p-6 bg-indigo-50/20 border border-indigo-100 rounded-3xl">
                <p className="text-[9px] font-black text-indigo-400 uppercase tracking-widest mb-3">Period Balance</p>
                <div className="flex items-baseline gap-2">
                    <span className={cn("text-2xl font-black tracking-tight", filteredData.balance >= 0 ? "text-emerald-600" : "text-rose-600")}>
                        {formatCurrency(filteredData.balance, state.currency)}
                    </span>
                    <span className="text-[10px] font-bold text-gray-400 uppercase">Net</span>
                </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
                <div className="p-5 bg-emerald-50/30 border border-emerald-100 rounded-3xl">
                    <p className="text-[8px] font-black text-emerald-600 uppercase tracking-widest mb-1">Income</p>
                    <p className="text-sm font-black text-gray-900">{formatCurrency(filteredData.incomeTotal, state.currency)}</p>
                </div>
                <div className="p-5 bg-rose-50/30 border border-rose-100 rounded-3xl">
                    <p className="text-[8px] font-black text-rose-600 uppercase tracking-widest mb-1">Expenses</p>
                    <p className="text-sm font-black text-gray-900">{formatCurrency(filteredData.expenseTotal, state.currency)}</p>
                </div>
            </div>
        </div>

        <button 
            onClick={generateDetailedReport}
            className="w-full flex items-center justify-center gap-3 bg-indigo-950 text-white py-5 rounded-[2rem] font-black text-[10px] uppercase tracking-[0.3em] hover:bg-black transition-all shadow-xl shadow-indigo-100 active:scale-95 group"
        >
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse group-hover:bg-amber-400" />
            Generate PDF Intelligence Report
        </button>
      </div>

      {/* Mode Switcher */}
      <div className="flex bg-gray-100/50 p-1.5 rounded-[1.25rem] w-full md:max-w-md mx-auto border border-gray-100">
        <button 
          onClick={() => setActiveMode('analysis')} 
          className={cn(
            "flex-1 text-[9px] font-black py-2.5 rounded-xl transition-all uppercase tracking-widest border", 
            activeMode === 'analysis' 
              ? "bg-indigo-50 shadow-sm text-indigo-600 border-indigo-100" 
              : "text-gray-400 border-transparent hover:text-gray-600"
          )}
        >
          Analysis
        </button>
        <button 
          onClick={() => setActiveMode('recent')} 
          className={cn(
            "flex-1 text-[9px] font-black py-2.5 rounded-xl transition-all uppercase tracking-widest border", 
            activeMode === 'recent' 
              ? "bg-amber-50 shadow-sm text-amber-700 border-amber-100" 
              : "text-gray-400 border-transparent hover:text-gray-600"
          )}
        >
          Recent
        </button>
        <button 
          onClick={() => setActiveMode('debts')} 
          className={cn(
            "flex-1 text-[9px] font-black py-2.5 rounded-xl transition-all uppercase tracking-widest border", 
            activeMode === 'debts' 
              ? "bg-purple-50 shadow-sm text-purple-600 border-purple-100" 
              : "text-gray-400 border-transparent hover:text-gray-600"
          )}
        >
          Debts
        </button>
      </div>

      {activeMode === 'analysis' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {categoryData.length === 0 ? (
            <div className="col-span-full py-16 text-center bg-gray-50 rounded-[2.5rem] border border-dashed border-gray-200">
               <PieChart className="w-12 h-12 text-gray-200 mx-auto mb-4" />
               <p className="text-gray-400 font-bold text-xs uppercase tracking-widest">No spending analysis available.</p>
            </div>
          ) : (
            categoryData.map((item, idx) => (
              <div key={item.name} className="flex items-center justify-between p-4 bg-white border border-gray-100 rounded-2xl shadow-sm hover:translate-y-[-1px] transition-all">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-indigo-50/50 rounded-xl flex items-center justify-center font-bold text-indigo-600 text-[10px] border border-indigo-100/50">
                    {idx + 1}
                  </div>
                  <div>
                    <p className="font-bold text-sm text-gray-800">{item.name}</p>
                    <p className="text-[8px] text-gray-400 uppercase font-bold tracking-widest leading-none">{Math.round((item.value / totals.totalExpense) * 100)}% of total</p>
                  </div>
                </div>
                <p className="font-black text-gray-950 text-sm tracking-tight">{formatCurrency(item.value, state.currency)}</p>
              </div>
            ))
          )}
        </div>
      )}

      {activeMode === 'recent' && (
        <div className="space-y-3">
            {[...state.income, ...state.expenses].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 15).map((entry: any) => (
               <div key={entry.id} className="flex items-center justify-between p-3 bg-white border border-gray-50 rounded-2xl shadow-sm hover:bg-gray-50 transition-all group">
                 <div className="flex items-center gap-3">
                    <div className={cn("p-2 rounded-xl border border-inherit", 'source' in entry ? "bg-emerald-50 text-emerald-600 border-emerald-100/50" : "bg-rose-50 text-rose-600 border-rose-100/50")}>
                      {'source' in entry ? <TrendingUp className="w-3.5 h-3.5" /> : <Minus className="w-3.5 h-3.5" />}
                    </div>
                    <div>
                      <p className="font-bold text-sm text-gray-800 leading-none mb-1">{'source' in entry ? entry.source : entry.category}</p>
                      <div className="flex items-center gap-2">
                        <p className="text-[8px] text-gray-400 font-bold uppercase tracking-widest">{entry.date}</p>
                        <span className={cn(
                          "text-[7px] px-1.5 py-0.5 rounded-md uppercase font-bold tracking-widest border",
                          entry.paymentMethod === 'Pending' ? "bg-amber-500 text-white border-amber-600 shadow-sm" :
                          entry.paymentMethod === 'Bank' ? "bg-blue-50 text-blue-600 border-blue-100/50" :
                          entry.paymentMethod === 'Wallet' ? "bg-purple-50 text-purple-600 border-purple-100/50" :
                          "bg-emerald-50 text-emerald-700 border-emerald-100/50"
                        )}>
                          {entry.paymentMethod || 'Cash'}
                        </span>
                      </div>
                    </div>
                 </div>
                 <div className="flex items-center gap-3">
                   <p className={cn("font-bold text-sm tracking-tight", 'source' in entry ? "text-emerald-600" : "text-gray-900")}>
                     {'source' in entry ? '+' : '-'}{formatCurrency(entry.amount, state.currency)}
                   </p>
                   <div className="flex items-center gap-1">
                     <button 
                       onClick={() => {
                         setEditingItem(entry);
                         setShowModal('source' in entry ? 'income' : 'expense');
                       }}
                       className="p-1.5 text-gray-400 hover:text-indigo-500 transition-colors opacity-0 group-hover:opacity-100"
                     >
                       <Edit2 className="w-3.5 h-3.5" />
                     </button>
                     <button 
                       onClick={() => 'source' in entry ? onDeleteIncome(entry.id) : onDeleteExpense(entry.id)}
                       className="p-1.5 text-gray-200 hover:text-rose-500 transition-colors opacity-0 group-hover:opacity-100"
                     >
                       <Trash2 className="w-3.5 h-3.5" />
                     </button>
                   </div>
                 </div>
               </div>
            ))}
        </div>
      )}

      {activeMode === 'debts' && (
        <div className="space-y-6">
          <button 
            onClick={() => {
              setShowModal('debt');
              setFormAmount('');
              setFormInstAmount('');
            }}
            className="w-full py-4 border-2 border-dashed border-indigo-100 rounded-3xl bg-indigo-50/10 text-indigo-400 font-black uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-indigo-50/30 transition-all text-xs"
           >
             <Plus className="w-4 h-4" /> Record New Settlement
           </button>
           <div className="grid gap-4">
              {state.debts.filter(d => d.status !== 'Returned').length === 0 ? (
                <div className="text-center py-12 bg-gray-50/50 rounded-3xl border border-gray-100">
                   <CheckCircle2 className="w-12 h-12 text-emerald-200 mx-auto mb-4" />
                   <p className="text-gray-400 font-black text-xs uppercase tracking-widest">No pending debts. You're all clear!</p>
                </div>
              ) : (
                state.debts.filter(d => d.status !== 'Returned').map(debt => {
                  const remaining = debt.amount - debt.amountReturned;
                  const progress = (debt.amountReturned / debt.amount) * 100;
                  return (
                    <motion.div 
                      key={debt.id} 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={cn(
                        "p-5 rounded-3xl border transition-all relative overflow-hidden group",
                        debt.type === 'Given' ? "bg-white border-emerald-100/50" : "bg-white border-rose-100/50"
                      )}
                    >
                      <div className="absolute right-0 top-0 p-4 opacity-[0.05] group-hover:scale-110 transition-transform duration-500 pointer-events-none">
                        <User className="w-16 h-16" />
                      </div>

                      <div className="flex justify-between items-start mb-3.5 relative z-10">
                        <div className="flex items-center gap-2.5">
                           <div className={cn(
                             "w-11 h-11 rounded-2xl flex items-center justify-center shadow-sm", 
                             debt.type === 'Given' ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"
                           )}>
                             <User className="w-5 h-5 font-bold" />
                           </div>
                           <div>
                              <h4 className="text-sm font-bold text-gray-900 leading-none mb-1.5">{debt.personName}</h4>
                              <div className="flex items-center gap-2">
                                <span className={cn(
                                  "text-[7px] font-black uppercase tracking-widest px-1.5 py-0.5 rounded-md",
                                  debt.type === 'Given' ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"
                                )}>
                                  {debt.type === 'Given' ? 'Receivable' : 'Payable'}
                                </span>
                                <p className="text-[8px] font-bold text-gray-400 uppercase tracking-widest">
                                  Due {debt.dueDate}
                                </p>
                              </div>
                           </div>
                        </div>
                        <div className="text-right">
                           <p className="text-lg font-black text-gray-950 tracking-tight leading-none">{formatCurrency(remaining, state.currency)}</p>
                           <p className="text-[7px] font-black text-gray-400 uppercase tracking-widest mt-1.5">Remaining</p>
                        </div>
                      </div>

                      <div className="space-y-5 relative z-10">
                        {debt.paymentPlan === 'Installment' && debt.installmentDetails && (
                          <div className="p-3 bg-indigo-50/30 rounded-2xl border border-indigo-100/30">
                            <div className="flex items-center justify-between mb-2">
                              <p className="text-[7px] font-black uppercase text-indigo-400 tracking-widest">Installment Schedule</p>
                              <div className="flex items-center gap-1.5">
                                <Clock className="w-2.5 h-2.5 text-indigo-400" />
                                <span className="text-[8px] font-bold text-indigo-600">{debt.installmentDetails.frequency}</span>
                              </div>
                            </div>
                            <div className="flex items-center justify-between">
                              <p className="text-[10px] font-black text-gray-900">{formatCurrency(debt.installmentDetails.amount, state.currency)} <span className="text-[8px] font-medium text-gray-400">/ per cycle</span></p>
                              <p className="text-[8px] font-bold text-indigo-700 bg-indigo-100/50 px-2 py-0.5 rounded-full">{debt.installmentDetails.totalInstallments} counts</p>
                            </div>
                          </div>
                        )}

                        <div className="space-y-2">
                          <div className="flex justify-between items-end text-[8px] font-black uppercase tracking-widest">
                            <div className="flex items-baseline gap-2">
                              <span className="text-gray-950">{Math.round(progress)}% Settled</span>
                              {debt.paymentPlan === 'Installment' && (
                                <span className="text-indigo-500 bg-indigo-50 px-1.5 py-0.5 rounded-md font-bold">Installment Plan</span>
                              )}
                            </div>
                            <span className="text-gray-400">{formatCurrency(debt.amount, state.currency)} Total</span>
                          </div>
                          <div className="h-2 w-full bg-gray-50 rounded-full overflow-hidden shadow-inner border border-black/[0.02]">
                            <motion.div 
                              initial={{ width: 0 }} 
                              animate={{ width: `${progress}%` }} 
                              className={cn(
                                "h-full rounded-full transition-all duration-1000", 
                                debt.type === 'Given' ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.3)]" : "bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.3)]"
                              )} 
                            />
                          </div>
                        </div>

                        <div className="flex gap-2 bg-gray-50/50 p-1 rounded-2xl border border-black/[0.03]">
                           <button 
                             onClick={() => setShowPaymentModal(debt.id)} 
                             className={cn(
                               "flex-1 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all", 
                               debt.type === 'Given' 
                                ? "bg-white text-emerald-600 hover:bg-emerald-600 hover:text-white border border-emerald-100 shadow-sm" 
                                : "bg-white text-rose-600 hover:bg-rose-600 hover:text-white border border-rose-100 shadow-sm"
                             )}
                           >
                             Log Payment
                           </button>
                           <button onClick={() => onUpdateDebt(debt.id, { status: 'Returned', amountReturned: debt.amount })} className="flex-1 py-1.5 rounded-xl bg-white border border-gray-100 text-gray-700 text-[9px] font-bold uppercase tracking-widest hover:bg-gray-100 hover:text-gray-950 transition-all shadow-sm">Mark Clear</button>
                           <button 
                             onClick={() => {
                               setEditingItem(debt);
                               setShowModal('debt');
                               setDebtPaymentPlan(debt.paymentPlan || 'Full');
                               setFormAmount(debt.amount.toString());
                               if (debt.paymentPlan === 'Installment' && debt.installmentDetails) {
                                 setFormInstAmount(debt.installmentDetails.amount.toString());
                               }
                             }} 
                             className="px-3 py-1.5 bg-white border border-gray-100 rounded-xl text-gray-400 hover:text-indigo-600 hover:border-indigo-100 transition-colors shadow-sm"
                           >
                             <Edit2 className="w-3.5 h-3.5" />
                           </button>
                           <button onClick={() => onDeleteDebt(debt.id)} className="px-3 py-1.5 text-gray-200 hover:text-rose-500 transition-colors"><Trash2 className="w-3.5 h-3.5" /></button>
                        </div>
                      </div>
                    </motion.div>
                  );
                })
              )}
           </div>
        </div>
      )}      {/* Modals */}
      <AnimatePresence>
        {(showModal || showPaymentModal) && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-indigo-950/20 backdrop-blur-md">
            <motion.div initial={{ scale: 0.9, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.9, opacity: 0, y: 20 }} className="bg-white rounded-[3rem] w-full max-w-sm p-8 shadow-2xl relative border border-white">
              <button 
                onClick={() => { 
                  setShowModal(null); 
                  setShowPaymentModal(null); 
                  setEditingItem(null); 
                  setFormAmount(''); 
                  setFormInstAmount(''); 
                }}
                className="absolute top-8 right-8 text-gray-300 hover:text-indigo-600 transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
              
              {showPaymentModal ? (
                <>
                  <h3 className="text-xl font-black text-indigo-950 mb-8">Record Payment</h3>
                  <form onSubmit={(e: any) => {
                    e.preventDefault();
                    handlePartialPayment(showPaymentModal, Number(e.target.amount.value));
                  }} className="space-y-6">
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.2em] pl-1 text-center block">Amount Settled ({state.currency})</label>
                       <input name="amount" type="number" step="0.01" required className="w-full bg-indigo-50/50 border border-indigo-100 rounded-3xl p-6 text-2xl font-black text-indigo-900 text-center focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="0.00" autoFocus />
                    </div>
                    <button type="submit" className="w-full bg-indigo-600 text-white py-5 rounded-3xl font-black text-xs uppercase tracking-widest shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-all">Submit Payment</button>
                  </form>
                </>
              ) : showModal === 'debt' ? (
                <>
                  <h3 className="text-xl font-black text-indigo-950 mb-8">{editingItem ? 'Edit Settlement' : 'Settlement'}</h3>
                  <form onSubmit={(e: any) => {
                    e.preventDefault();
                    const fd = new FormData(e.target);
                    const isInstallment = debtPaymentPlan === 'Installment';
                    const debtData: Partial<DebtEntry> = {
                      personName: fd.get('name') as string,
                      type: fd.get('type') as DebtType,
                      amount: Number(fd.get('amount')),
                      date: fd.get('date') as string,
                      dueDate: fd.get('dueDate') as string,
                      notes: fd.get('notes') as string,
                      paymentPlan: debtPaymentPlan,
                    };
                    
                    if (isInstallment) {
                      debtData.installmentDetails = {
                        amount: Number(fd.get('instAmount')),
                        frequency: fd.get('instFreq') as any,
                        totalInstallments: Number(fd.get('instTotal')),
                      };
                    }
                    
                    if (editingItem && 'personName' in editingItem) {
                      onUpdateDebt(editingItem.id, debtData);
                    } else {
                      onAddDebt({
                        ...debtData as any,
                        amountReturned: 0,
                        status: 'Pending',
                      });
                    }
                    setShowModal(null);
                    setEditingItem(null);
                    setDebtPaymentPlan('Full');
                    setFormAmount('');
                    setFormInstAmount('');
                  }} className="space-y-4 max-h-[70vh] overflow-y-auto px-1">
                    <input required name="name" defaultValue={editingItem && 'personName' in editingItem ? editingItem.personName : ''} placeholder="Person Name" className="w-full bg-indigo-50/50 border border-indigo-100 rounded-2xl p-4 text-sm font-bold placeholder:text-indigo-300 outline-none focus:ring-2 focus:ring-indigo-500" autoFocus />
                    
                    <div className="grid grid-cols-2 gap-3">
                       <input 
                         required 
                         name="amount" 
                         type="number" 
                         step="0.01" 
                         value={formAmount}
                         onChange={(e) => setFormAmount(e.target.value)}
                         placeholder="Total Amount" 
                         className="w-full bg-emerald-50/50 border border-emerald-100 rounded-2xl p-4 text-sm font-bold placeholder:text-emerald-300 outline-none focus:ring-2 focus:ring-emerald-500" 
                       />
                       <select name="type" defaultValue={editingItem && 'type' in editingItem ? editingItem.type : 'Given'} className="w-full bg-amber-50/50 border border-amber-100 rounded-2xl p-4 text-sm font-bold text-amber-900 outline-none appearance-none cursor-pointer">
                         <option value="Given">Lent (To Get)</option>
                         <option value="Taken">Borrowed (To Give)</option>
                       </select>
                    </div>

                    <div className="space-y-2">
                      <label className="text-[9px] font-black uppercase text-gray-400 pl-1">Payment Plan</label>
                      <div className="flex gap-2">
                        {['Full', 'Installment'].map(p => (
                          <button
                            key={p}
                            type="button"
                            onClick={() => setDebtPaymentPlan(p as any)}
                            className={cn(
                              "flex-1 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all border",
                              debtPaymentPlan === p ? "bg-indigo-600 text-white border-indigo-600 shadow-lg shadow-indigo-100" : "bg-gray-50 text-gray-400 border-transparent"
                            )}
                          >
                            {p}
                          </button>
                        ))}
                      </div>
                    </div>

                    {debtPaymentPlan === 'Installment' && (
                      <motion.div 
                        initial={{ opacity: 0, height: 0 }} 
                        animate={{ opacity: 1, height: 'auto' }}
                        className="space-y-3 p-4 bg-indigo-50/30 rounded-2xl border border-indigo-100/50"
                      >
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="text-[8px] font-black uppercase text-indigo-400 pl-1">Installment Amount</label>
                            <input 
                              required 
                              name="instAmount" 
                              type="number" 
                              step="0.01" 
                              value={formInstAmount}
                              onChange={(e) => setFormInstAmount(e.target.value)}
                              className="w-full bg-white border border-indigo-100 rounded-xl p-3 text-xs font-bold focus:ring-2 focus:ring-indigo-500 outline-none" 
                            />
                          </div>
                          <div>
                            <label className="text-[8px] font-black uppercase text-indigo-400 pl-1">Frequency</label>
                            <select name="instFreq" defaultValue={editingItem && 'installmentDetails' in editingItem ? editingItem.installmentDetails?.frequency : 'Monthly'} className="w-full bg-white border border-indigo-100 rounded-xl p-3 text-xs font-bold outline-none cursor-pointer">
                              <option value="Weekly">Weekly</option>
                              <option value="Monthly">Monthly</option>
                              <option value="Quarterly">Quarterly</option>
                            </select>
                          </div>
                        </div>
                        <div>
                          <label className="text-[8px] font-black uppercase text-indigo-400 pl-1">Total Installments</label>
                          <input 
                            required 
                            name="instTotal" 
                            type="number" 
                            defaultValue={editingItem && 'installmentDetails' in editingItem ? editingItem.installmentDetails?.totalInstallments : calculatedInstallments}
                            key={calculatedInstallments} // Force update when calculated value changes
                            className="w-full bg-white border border-indigo-100 rounded-xl p-3 text-xs font-bold focus:ring-2 focus:ring-indigo-500 outline-none" 
                          />
                        </div>
                      </motion.div>
                    )}

                    <div className="grid grid-cols-2 gap-3">
                       <div>
                          <label className="text-[9px] font-black uppercase text-gray-400 pl-1">Record Date</label>
                          <input type="date" name="date" defaultValue={editingItem ? editingItem.date : new Date().toISOString().split('T')[0]} className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-3 text-xs font-bold" />
                       </div>
                       <div>
                          <label className="text-[9px] font-black uppercase text-gray-400 pl-1">Deadline / Due</label>
                          <input type="date" name="dueDate" defaultValue={editingItem && 'dueDate' in editingItem ? editingItem.dueDate : ''} className="w-full bg-rose-50/50 border border-rose-100 rounded-2xl p-3 text-xs font-bold" />
                       </div>
                    </div>
                    <button type="submit" className="w-full bg-indigo-600 text-white py-5 rounded-3xl font-black text-xs uppercase tracking-widest shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-all">
                      {editingItem ? 'Update Debt Record' : 'Record New Debt'}
                    </button>
                  </form>
                </>
              ) : (
                <>
                  <h3 className="text-xl font-black text-indigo-950 mb-8">
                    {editingItem ? (showModal === 'income' ? 'Edit Income' : 'Edit Spending') : (showModal === 'income' ? 'Add Income' : 'Record Spending')}
                  </h3>
                  <form onSubmit={(e: any) => {
                    e.preventDefault();
                    const fd = new FormData(e.target);
                    const commonData = {
                      date: fd.get('date') as string,
                      amount: Number(fd.get('amount')),
                      notes: fd.get('notes') as string,
                      paymentMethod: fd.get('paymentMethod') as PaymentMethod
                    };
                    
                    if (editingItem) {
                      if (showModal === 'income') {
                        onUpdateIncome(editingItem.id, { ...commonData, source: fd.get('category') as string });
                      } else {
                        onUpdateExpense(editingItem.id, { ...commonData, category: fd.get('category') as string });
                      }
                    } else {
                      if (showModal === 'income') {
                        onAddIncome({ ...commonData, source: fd.get('category') as string });
                      } else {
                        onAddExpense({ ...commonData, category: fd.get('category') as string });
                      }
                    }
                    setShowModal(null);
                    setEditingItem(null);
                  }} className="space-y-4">
                    <input name="amount" type="number" step="0.01" required defaultValue={editingItem ? editingItem.amount : ''} className="w-full bg-indigo-50/50 border border-indigo-100 rounded-2xl p-6 text-2xl font-black text-indigo-950 text-center outline-none" placeholder="0.00" autoFocus />
                    <select name="category" defaultValue={editingItem ? ('source' in editingItem ? editingItem.source : (editingItem as ExpenseEntry).category) : ''} className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 text-sm font-bold text-gray-900 outline-none appearance-none">
                      {(showModal === 'income' ? INCOME_SOURCES : EXPENSE_CATEGORIES).map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                    <div className="flex gap-2">
                       {['Cash', 'Bank', 'Wallet', 'Pending'].map(m => (
                         <label key={m} className="flex-1">
                           <input type="radio" name="paymentMethod" value={m} defaultChecked={editingItem ? (('paymentMethod' in editingItem) ? (editingItem as any).paymentMethod === m : m === 'Cash') : m === 'Cash'} className="sr-only peer" />
                           <div className="text-center py-2.5 rounded-xl bg-gray-50 border border-transparent peer-checked:bg-white peer-checked:border-indigo-500 peer-checked:shadow-sm text-[8px] font-black uppercase tracking-tighter cursor-pointer">{m}</div>
                         </label>
                       ))}
                    </div>
                    <input type="date" name="date" defaultValue={editingItem ? editingItem.date : new Date().toISOString().split('T')[0]} className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 text-xs font-bold text-gray-700" />
                    <button type="submit" className="w-full bg-indigo-600 text-white py-5 rounded-3xl font-black text-xs uppercase tracking-widest hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100">
                      {editingItem ? 'Update Record' : 'Save Record'}
                    </button>
                  </form>
                </>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function StatCard({ id, title, value, icon: Icon, color, subtitle }: any) {
  const colors: any = {
    emerald: 'bg-emerald-50/70 text-emerald-800 border-emerald-100 shadow-sm shadow-emerald-900/5',
    rose: 'bg-rose-50/70 text-rose-800 border-rose-100 shadow-sm shadow-rose-900/5',
    indigo: 'bg-indigo-50/70 text-indigo-800 border-indigo-100 shadow-sm shadow-indigo-900/5',
    amber: 'bg-amber-50/70 text-amber-800 border-amber-100 shadow-sm shadow-amber-900/5',
    purple: 'bg-purple-50/70 text-purple-800 border-purple-100 shadow-sm shadow-purple-900/5',
    stone: 'bg-stone-50/70 text-stone-800 border-stone-100 shadow-sm shadow-stone-900/5',
  };

  return (
    <motion.div
      whileHover={{ y: -1, scale: 1.01 }}
      whileTap={{ scale: 0.99 }}
      id={id}
      className={cn(
        "p-3 rounded-2xl border flex flex-col justify-center transition-all duration-300 relative overflow-hidden group min-h-[72px] lg:h-[72px]", 
        colors[color] || 'bg-white text-gray-800'
      )}
    >
      <div className="absolute -right-1 -bottom-1 opacity-[0.04] group-hover:scale-110 transition-transform duration-500 pointer-events-none">
        <Icon className="w-12 h-12" />
      </div>

      <div className="flex items-center gap-2 mb-1 relative z-10">
        <div className={cn("p-1 rounded-md bg-white/80 backdrop-blur-sm border border-black/5 flex items-center justify-center")}>
          <Icon className="w-3 h-3 opacity-80" />
        </div>
        <p className="text-[8px] font-bold uppercase tracking-[0.12em] opacity-70 leading-none">{title}</p>
      </div>
      
      <div className="relative z-10 flex items-baseline gap-1.5 flex-wrap">
        <p className="text-sm font-bold tracking-tight text-gray-900 leading-none">{value}</p>
        {subtitle && (
          <span className="text-[8px] font-semibold opacity-60 whitespace-nowrap leading-none mt-0.5">
            ({subtitle})
          </span>
        )}
      </div>
    </motion.div>
  );
}
