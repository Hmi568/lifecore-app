import { useState } from 'react';
import { motion } from 'motion/react';
import { AppState, Habit } from '../types';
import { cn } from '../lib/utils';
import { Plus, Check, Circle, Trash2, Calendar as CalendarIcon, Zap, X } from 'lucide-react';

interface HabitViewProps {
  state: AppState;
  onAddHabit: (habit: Omit<Habit, 'id' | 'createdAt' | 'checkIns'>) => void;
  onCheckHabit: (habitId: string, date: string, value: boolean | string[]) => void;
  onDeleteHabit: (id: string) => void;
}

export function HabitView({ state, onAddHabit, onCheckHabit, onDeleteHabit }: HabitViewProps) {
  const [showAdd, setShowAdd] = useState(false);
  const today = new Date().toISOString().split('T')[0];

  const calculateStreak = (habit: Habit) => {
    let streak = 0;
    const checkIns = habit.checkIns;
    let curr = new Date();
    
    while (true) {
      const d = curr.toISOString().split('T')[0];
      const entry = checkIns[d];
      const isDone = habit.phases 
        ? (Array.isArray(entry) && entry.length === habit.phases.length)
        : entry === true;
      
      if (isDone) {
        streak++;
        curr.setDate(curr.getDate() - 1);
      } else {
        // If it's today and not done, it might just not be done YET, so check yesterday
        if (d === today && !isDone) {
           curr.setDate(curr.getDate() - 1);
           continue; 
        }
        break;
      }
      if (streak > 365) break; // limit
    }
    return streak;
  };

  return (
    <div className="space-y-6 pb-20 md:pb-8">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-xl md:text-2xl font-semibold tracking-tight text-gray-800">Habit Tracker</h1>
          <p className="text-gray-400 text-xs md:text-sm font-medium">Build consistency over time.</p>
        </div>
        <button 
          onClick={() => setShowAdd(true)}
          className="bg-indigo-600 text-white p-2.5 rounded-xl hover:bg-indigo-700 transition-colors shadow-sm"
        >
          <Plus className="w-5 h-5" />
        </button>
      </header>

      <div className="grid gap-6">
        {state.habits.map(habit => {
          const streak = calculateStreak(habit);
          const isPhased = !!habit.phases;
          const todayEntry = habit.checkIns[today];
          
          return (
            <div key={habit.id} className="bg-white border border-gray-100 p-6 rounded-2xl shadow-sm space-y-4 hover:shadow-md transition-all hover:bg-amber-50/[0.05] hover:border-amber-100/50">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-800">{habit.name}</h3>
                  <div className="flex items-center gap-2 mt-1">
                     <div className={cn(
                       "flex items-center gap-1 px-3 py-1 rounded-full text-[10px] font-semibold uppercase tracking-widest border border-amber-200/50 shadow-sm transition-all animate-in fade-in zoom-in duration-500",
                       streak > 0 ? "bg-amber-500 text-white border-amber-600" : "bg-amber-50 text-amber-600"
                     )}>
                       <Zap className={cn("w-3 h-3 transition-colors", streak > 0 ? "fill-white" : "fill-amber-500")} /> {streak} Day Streak
                     </div>
                  </div>
                </div>
                <button 
                  onClick={() => onDeleteHabit(habit.id)}
                  className="p-2 text-gray-200 hover:text-rose-500 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              {isPhased ? (
                <div className="grid grid-cols-5 gap-2">
                  {habit.phases?.map(phase => {
                    const completed = Array.isArray(todayEntry) && todayEntry.includes(phase);
                    return (
                      <button
                        key={phase}
                        onClick={() => {
                          const current = Array.isArray(todayEntry) ? todayEntry : [];
                          const next = current.includes(phase) 
                            ? current.filter(p => p !== phase)
                            : [...current, phase];
                          onCheckHabit(habit.id, today, next);
                        }}
                        className={cn(
                          "flex flex-col items-center gap-2 p-3 rounded-xl border transition-all duration-300",
                          completed 
                            ? "bg-amber-500 border-amber-600 text-white shadow-lg shadow-amber-200 scale-95" 
                            : "bg-amber-50/20 border-amber-100/50 text-amber-600/50 hover:border-amber-300 hover:bg-amber-50/50"
                        )}
                      >
                        <span className="text-[9px] font-bold uppercase tracking-tight">{phase}</span>
                        {completed ? <Check className="w-3.5 h-3.5" /> : <div className="w-3.5 h-3.5 rounded-full border-2 border-inherit opacity-30" />}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <button
                  onClick={() => onCheckHabit(habit.id, today, !todayEntry)}
                  className={cn(
                    "w-full flex items-center justify-between p-3.5 rounded-xl border transition-all duration-300",
                    todayEntry === true 
                      ? "bg-emerald-600 border-emerald-600 text-white shadow-lg shadow-emerald-100" 
                      : "bg-emerald-50/20 border-emerald-100/50 text-emerald-700/60 hover:border-emerald-200 hover:bg-emerald-50"
                  )}
                >
                  <span className="font-semibold text-sm">Today's Progress</span>
                  {todayEntry === true ? <Check className="w-4 h-4" /> : <div className="w-4 h-4 rounded-full border-2 border-emerald-100" />}
                </button>
              )}

              <div className="pt-4 border-t border-gray-50 flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mr-2">History:</p>
                {[...Array(7)].map((_, i) => {
                  const d = new Date();
                  d.setDate(d.getDate() - (6 - i));
                  const dStr = d.toISOString().split('T')[0];
                  const entry = habit.checkIns[dStr];
                  const done = isPhased 
                    ? (Array.isArray(entry) && entry.length === habit.phases?.length)
                    : entry === true;
                  
                  return (
                    <div 
                      key={dStr} 
                      className={cn(
                        "w-6 h-6 rounded-lg flex items-center justify-center text-[9px] font-bold transition-all",
                        done 
                          ? "bg-amber-500 text-white shadow-sm ring-2 ring-amber-500 ring-offset-1" 
                          : "bg-gray-100 text-gray-400"
                      )}
                      title={dStr}
                    >
                      {d.getDate()}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {showAdd && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm shadow-inner">
           <motion.div 
            initial={{ scale: 0.95, opacity: 0, y: 10 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            className="bg-white rounded-2xl w-full max-w-sm p-8 shadow-2xl space-y-6 border border-gray-100"
           >
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold text-gray-800">New Habit</h2>
                <button onClick={() => setShowAdd(false)} className="text-gray-400 hover:text-gray-600">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={(e: any) => {
                e.preventDefault();
                const name = e.target.name.value;
                onAddHabit({ name });
                setShowAdd(false);
              }} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest pl-1">Habit Name</label>
                  <input name="name" placeholder="e.g. Read Quran" className="w-full bg-amber-50/30 border border-amber-100/50 rounded-xl p-4 text-sm font-semibold focus:ring-1 focus:ring-amber-500 outline-none transition-all placeholder:text-amber-200" required autoFocus />
                </div>
                <div className="flex gap-2 pt-2">
                   <button type="submit" className="flex-1 bg-amber-600 text-white py-4 rounded-xl font-semibold hover:bg-amber-700 transition-all shadow-lg text-sm uppercase tracking-widest leading-none shadow-amber-100">Create Habit</button>
                </div>
              </form>
           </motion.div>
        </div>
      )}
    </div>
  );
}
