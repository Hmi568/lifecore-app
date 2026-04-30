import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AppState, DebtEntry, DebtType, DebtStatus } from '../types';
import { formatCurrency, cn } from '../lib/utils';
import { Plus, User, ArrowUpRight, ArrowDownRight, Check, History, Trash2, X, DollarSign } from 'lucide-react';

interface DebtViewProps {
  state: AppState;
  onAddDebt: (debt: Omit<DebtEntry, 'id'>) => void;
  onUpdateDebt: (id: string, updates: Partial<DebtEntry>) => void;
  onDeleteDebt: (id: string) => void;
}

export function DebtView({ state, onAddDebt, onUpdateDebt, onDeleteDebt }: DebtViewProps) {
  const [showAdd, setShowAdd] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState<string | null>(null);

  const stats = {
    toReceive: state.debts
      .filter(d => d.type === 'Given' && d.status !== 'Returned')
      .reduce((sum, d) => sum + (d.amount - d.amountReturned), 0),
    toPay: state.debts
      .filter(d => d.type === 'Taken' && d.status !== 'Returned')
      .reduce((sum, d) => sum + (d.amount - d.amountReturned), 0)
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
    <div className="space-y-6 pb-20 md:pb-8">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-xl md:text-2xl font-semibold tracking-tight text-gray-800">Debts & Credits</h1>
          <p className="text-gray-400 text-xs md:text-sm font-medium">Track borrowed and lent money.</p>
        </div>
        <button 
          onClick={() => setShowAdd(true)}
          className="bg-indigo-600 text-white p-2.5 rounded-xl hover:bg-indigo-700 transition-colors shadow-sm"
        >
          <Plus className="w-5 h-5" />
        </button>
      </header>

      <div className="grid grid-cols-2 gap-3 md:gap-4">
        <div className="bg-emerald-50/50 border border-emerald-100/50 p-5 md:p-6 rounded-2xl shadow-sm transition-all hover:bg-emerald-50/80">
          <div className="flex items-center gap-2 text-emerald-600 mb-2">
            <ArrowDownRight className="w-3.5 h-3.5" />
            <span className="text-[10px] font-bold uppercase tracking-widest leading-none">Receivable</span>
          </div>
          <p className="text-lg md:text-2xl font-semibold text-emerald-800 tracking-tight">{formatCurrency(stats.toReceive, state.currency)}</p>
        </div>
        <div className="bg-rose-50/50 border border-rose-100/50 p-5 md:p-6 rounded-2xl shadow-sm transition-all hover:bg-rose-50/80">
          <div className="flex items-center gap-2 text-rose-600 mb-2">
            <ArrowUpRight className="w-3.5 h-3.5" />
            <span className="text-[10px] font-bold uppercase tracking-widest leading-none">Payable</span>
          </div>
          <p className="text-lg md:text-2xl font-semibold text-rose-800 tracking-tight">{formatCurrency(stats.toPay, state.currency)}</p>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="font-semibold text-[10px] uppercase tracking-widest text-gray-400 flex items-center gap-2">
          <History className="w-3.5 h-3.5" /> Active Records
        </h3>
        {state.debts.filter(d => d.status !== 'Returned').length === 0 ? (
          <div className="text-center py-20 bg-gray-50/50 rounded-2xl border border-dashed border-gray-200">
             <p className="text-gray-400 text-xs font-medium italic">Clear of all debts. Good job!</p>
          </div>
        ) : (
          state.debts.filter(d => d.status !== 'Returned').map(debt => {
            const remaining = debt.amount - debt.amountReturned;
            const progress = (debt.amountReturned / debt.amount) * 100;
            
            return (
              <div key={debt.id} className={cn(
                "border p-6 rounded-2xl shadow-sm space-y-4 hover:shadow-md transition-all",
                debt.type === 'Given' 
                  ? "bg-emerald-50/[0.03] border-emerald-100/50 hover:bg-emerald-50/[0.08] hover:border-emerald-200" 
                  : "bg-rose-50/[0.03] border-rose-100/50 hover:bg-rose-50/[0.08] hover:border-rose-200"
              )}>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-4">
                    <div className={cn("p-3 rounded-xl border", debt.type === 'Given' ? "bg-emerald-50 text-emerald-600 border-emerald-100" : "bg-rose-50 text-rose-600 border-rose-100 shadow-sm shadow-rose-100/50")}>
                      <User className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-800 text-base">{debt.personName}</h4>
                      <div className="flex items-center gap-2 text-[9px] font-bold uppercase tracking-widest text-gray-400">
                         <span className={debt.type === 'Given' ? 'text-emerald-600 font-black' : 'text-rose-600 font-black'}>
                           {debt.type === 'Given' ? 'Lent' : 'Borrowed'}
                         </span>
                         <span>•</span>
                         <span className="font-bold">Due: {debt.dueDate || 'No date'}</span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={cn(
                      "text-base md:text-lg font-bold tracking-tight",
                      debt.type === 'Given' ? 'text-emerald-700' : 'text-rose-700'
                    )}>{formatCurrency(remaining, state.currency)}</p>
                    <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">Remaining</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-[9px] font-bold uppercase tracking-widest text-gray-400">
                    <span className={cn(debt.type === 'Given' ? 'text-emerald-600/70' : 'text-rose-600/70')}>{formatCurrency(debt.amountReturned, state.currency)} back</span>
                    <span>Total {formatCurrency(debt.amount, state.currency)}</span>
                  </div>
                  <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${progress}%` }}
                      className={cn("h-full", debt.type === 'Given' ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.3)]" : "bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.3)]")}
                    />
                  </div>
                </div>

                <div className="flex gap-2 pt-2">
                   <button 
                    onClick={() => setShowPaymentModal(debt.id)}
                    className={cn(
                      "flex-1 text-white py-3 rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-2 shadow-sm uppercase tracking-widest leading-none",
                      debt.type === 'Given' ? "bg-emerald-600 hover:bg-emerald-700 shadow-emerald-100" : "bg-rose-600 hover:bg-rose-700 shadow-rose-100"
                    )}
                   >
                     <DollarSign className="w-3 h-3" /> Log Pay
                   </button>
                   <button 
                    onClick={() => onUpdateDebt(debt.id, { status: 'Returned', amountReturned: debt.amount })}
                    className="flex-1 bg-white border border-gray-200 text-gray-600 py-3 rounded-xl text-[10px] font-bold hover:bg-gray-50 transition-all uppercase tracking-widest leading-none"
                   >
                     Fully Cleared
                   </button>
                   <button 
                    onClick={() => onDeleteDebt(debt.id)}
                    className="p-3 text-gray-200 hover:text-rose-500 transition-all"
                   >
                     <Trash2 className="w-4 h-4" />
                   </button>
                </div>
              </div>
            );
          })
        )}
      </div>      {/* Add Debt Modal */}
      <AnimatePresence>
        {showAdd && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 10 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 10 }}
              className="bg-white rounded-[1.5rem] w-full max-w-sm p-7 shadow-2xl relative border border-gray-100"
            >
              <button 
                onClick={() => setShowAdd(false)}
                className="absolute top-6 right-6 text-gray-300 hover:text-gray-900 transition-colors p-1"
              >
                <X className="w-5 h-5" />
              </button>
              <h2 className="text-lg font-semibold text-gray-800 mb-6">Record New Debt</h2>
              <form onSubmit={(e: any) => {
                e.preventDefault();
                const fd = new FormData(e.target);
                onAddDebt({
                  personName: fd.get('name') as string,
                  type: fd.get('type') as DebtType,
                  amount: Number(fd.get('amount')),
                  date: fd.get('date') as string,
                  dueDate: fd.get('dueDate') as string,
                  amountReturned: 0,
                  status: 'Pending',
                  notes: fd.get('notes') as string,
                });
                setShowAdd(false);
              }} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest pl-1">Person Name</label>
                  <input required name="name" placeholder="Who?" className="w-full bg-indigo-50/20 border border-indigo-100/50 rounded-xl p-3.5 text-sm font-semibold text-indigo-900 focus:ring-1 focus:ring-indigo-500 outline-none transition-all placeholder:text-indigo-200" autoFocus />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest pl-1">Amount ({state.currency})</label>
                    <input required name="amount" type="number" step="0.01" className="w-full bg-emerald-50/20 border border-emerald-100/50 rounded-xl p-3.5 text-sm font-bold text-emerald-800 focus:ring-1 focus:ring-emerald-500 outline-none transition-all placeholder:text-emerald-200" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest pl-1">Type</label>
                    <select name="type" className="w-full bg-amber-50/20 border border-amber-100/50 rounded-xl p-3.5 text-sm font-bold text-amber-800 focus:ring-1 focus:ring-amber-500 outline-none appearance-none">
                      <option value="Given">I Lent</option>
                      <option value="Taken">I Borrowed</option>
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest pl-1">Date</label>
                    <input name="date" type="date" defaultValue={new Date().toISOString().split('T')[0]} className="w-full bg-gray-50/30 border border-gray-100 rounded-xl p-3.5 text-xs font-bold text-gray-700 focus:ring-1 focus:ring-indigo-500 outline-none" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest pl-1">Due Date</label>
                    <input name="dueDate" type="date" className="w-full bg-rose-50/20 border border-rose-100/50 rounded-xl p-3.5 text-xs font-bold text-rose-700 focus:ring-1 focus:ring-rose-500 outline-none" />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest pl-1">Notes</label>
                  <input name="notes" placeholder="Any details?" className="w-full bg-gray-50/30 border border-gray-100 rounded-xl p-3.5 text-xs font-semibold text-gray-700 focus:ring-1 focus:ring-indigo-500 outline-none" />
                </div>
                <button type="submit" className="w-full bg-indigo-600 text-white py-3.5 rounded-xl font-bold mt-4 shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all uppercase tracking-widest text-xs">Record Debt</button>
              </form>
            </motion.div>
          </div>
        )}

        {showPaymentModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
             <motion.div 
               initial={{ scale: 0.95, opacity: 0, y: 10 }}
               animate={{ scale: 1, opacity: 1, y: 0 }}
               className="bg-white rounded-[1.5rem] w-full max-w-sm p-7 shadow-2xl relative border border-gray-100"
             >
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-gray-800">Log Payment</h3>
                  <button onClick={() => setShowPaymentModal(null)} className="text-gray-400 hover:text-gray-600">
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <form onSubmit={(e: any) => {
                  e.preventDefault();
                  handlePartialPayment(showPaymentModal, Number(e.target.amount.value));
                }} className="space-y-4">
                   <div className="space-y-1">
                      <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest pl-1">Amount Returned ({state.currency})</label>
                      <input name="amount" type="number" step="0.01" required className="w-full bg-gray-50/50 border border-gray-100 rounded-xl p-3.5 text-xl font-bold focus:ring-1 focus:ring-indigo-500 outline-none transition-all placeholder:text-gray-300" placeholder="0.00" autoFocus />
                   </div>
                   <button type="submit" className="w-full bg-gray-900 text-white py-3.5 rounded-xl font-semibold shadow-lg hover:bg-black transition-all uppercase tracking-widest text-xs">Save Payment</button>
                </form>
             </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
