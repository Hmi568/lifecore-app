import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AppState, Goal, Milestone, TaskPriority } from '../types';
import { formatCurrency, cn } from '../lib/utils';
import { Plus, Target, Calendar, CheckCircle2, Circle, TrendingUp, Sparkles, Trash2, X, ClipboardList, Pencil } from 'lucide-react';

interface GoalViewProps {
  state: AppState;
  onAddGoal: (goal: Omit<Goal, 'id' | 'createdAt'>) => void;
  onUpdateGoal: (id: string, updates: Partial<Goal>) => void;
  onDeleteGoal: (id: string) => void;
}

export function GoalView({ state, onAddGoal, onUpdateGoal, onDeleteGoal }: GoalViewProps) {
  const [showAdd, setShowAdd] = useState(false);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);
  const [selectedGoal, setSelectedGoal] = useState<Goal | null>(null);

  return (
    <div className="space-y-6 pb-20 md:pb-8">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-xl md:text-2xl font-semibold tracking-tight text-gray-800">Life Goals</h1>
          <p className="text-gray-400 text-xs md:text-sm font-medium">Dream big, plan well, achieve more.</p>
        </div>
        <button 
          onClick={() => setShowAdd(true)}
          className="bg-indigo-600 text-white p-2.5 rounded-xl hover:bg-indigo-700 transition-colors shadow-sm"
        >
          <Plus className="w-5 h-5" />
        </button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
        {state.goals.length === 0 ? (
          <div className="col-span-full text-center py-20 bg-gray-50/50 rounded-2xl border border-dashed border-gray-200">
             <Target className="w-12 h-12 text-gray-200 mx-auto mb-4" />
             <p className="text-gray-400 font-medium text-xs">You haven't set any goals yet.</p>
          </div>
        ) : (
          state.goals.map(goal => {
            const progress = goal.currentAmount && goal.targetAmount 
              ? (goal.currentAmount / goal.targetAmount) * 100 
              : goal.milestones.length > 0
                ? (goal.milestones.filter(m => m.completed).length / goal.milestones.length) * 100
                : 0;

            const daysLeft = Math.ceil((new Date(goal.deadline).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
            
            return (
              <motion.div 
                layout
                key={goal.id} 
                onClick={() => setSelectedGoal(goal)}
                className={cn(
                  "bg-white border border-gray-100 p-6 rounded-2xl shadow-sm space-y-4 cursor-pointer hover:shadow-md transition-all group hover:border-indigo-100 hover:bg-indigo-50/10",
                  goal.priority === 'High' ? "hover:bg-rose-50/10 hover:border-rose-100" : ""
                )}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                     <div className={cn(
                       "p-3 rounded-xl transition-colors shadow-sm",
                       goal.priority === 'High' ? 'bg-rose-500 text-white shadow-rose-100' : 
                       goal.priority === 'Medium' ? 'bg-amber-500 text-white shadow-amber-100' :
                       'bg-indigo-500 text-white shadow-indigo-100'
                     )}>
                        <Target className="w-5 h-5 transition-transform group-hover:scale-110" />
                     </div>
                     <div>
                        <h3 className="font-semibold text-gray-800 text-base">{goal.title}</h3>
                        <div className="flex items-center gap-2 text-[9px] font-bold uppercase tracking-widest text-gray-400">
                           <span className={cn(
                             goal.priority === 'High' ? 'text-rose-500 font-black' : 
                             goal.priority === 'Medium' ? 'text-amber-600 font-black' :
                             'text-indigo-500 font-black'
                           )}>{goal.priority} Priority</span>
                           <span>•</span>
                           <span className={daysLeft < 30 ? 'text-amber-500 font-bold' : 'text-gray-400'}>{daysLeft} Days Left</span>
                        </div>
                     </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button 
                      onClick={(e) => { 
                        e.stopPropagation(); 
                        setEditingGoal(goal);
                      }}
                      className="p-2 text-gray-200 hover:text-indigo-500 transition-colors"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={(e) => { e.stopPropagation(); onDeleteGoal(goal.id); }}
                      className="p-2 text-gray-200 hover:text-rose-500 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                   <div className="flex justify-between items-end">
                      <div>
                        <p className={cn(
                          "text-xs font-bold",
                          progress >= 100 ? "text-emerald-600" : "text-gray-700"
                        )}>{Math.round(progress)}% Complete</p>
                      </div>
                      <div className="text-right">
                         <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest leading-relaxed">
                            {goal.targetAmount ? `${formatCurrency(goal.currentAmount || 0, state.currency)} / ${formatCurrency(goal.targetAmount, state.currency)}` : `${goal.milestones.filter(m => m.completed).length} / ${goal.milestones.length} Tasks`}
                         </p>
                      </div>
                   </div>
                   <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${progress}%` }}
                        className={cn(
                          "h-full transition-all", 
                          progress >= 100 ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)]" : 
                          goal.priority === 'High' ? "bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.4)]" :
                          "bg-indigo-500 shadow-[0_0_8px_rgba(79,70,229,0.4)]"
                        )}
                      />
                   </div>
                </div>

                {goal.why && (
                  <div className="pt-2">
                    <p className="text-[11px] text-gray-400 italic line-clamp-1">"{goal.why}"</p>
                  </div>
                )}
              </motion.div>
            );
          })
        )}
      </div>

      <AnimatePresence>
        {(showAdd || editingGoal) && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
             <motion.div 
               initial={{ scale: 0.95, opacity: 0, y: 10 }}
               animate={{ scale: 1, opacity: 1, y: 0 }}
               exit={{ scale: 0.95, opacity: 0, y: 10 }}
               className="bg-white rounded-[1.5rem] w-full max-w-sm p-7 shadow-2xl relative border border-gray-100"
             >
                <button onClick={() => { setShowAdd(false); setEditingGoal(null); }} className="absolute top-6 right-6 text-gray-300 hover:text-gray-900 transition-colors p-1"><X className="w-5 h-5" /></button>
                <h2 className="text-lg font-semibold text-gray-800 mb-6">{editingGoal ? 'Edit Goal' : 'Set New Goal'}</h2>
                <form onSubmit={(e: any) => {
                   e.preventDefault();
                   const fd = new FormData(e.target);
                   const isFinancial = !!fd.get('targetAmount');
                   
                   const goalData = {
                     title: fd.get('title') as string,
                     targetAmount: isFinancial ? Number(fd.get('targetAmount')) : undefined,
                     currentAmount: isFinancial ? (editingGoal ? Number(fd.get('currentAmount')) : 0) : undefined,
                     deadline: fd.get('deadline') as string,
                     priority: fd.get('priority') as TaskPriority,
                     why: fd.get('why') as string,
                     milestones: editingGoal ? editingGoal.milestones : [],
                     notes: editingGoal ? editingGoal.notes : '',
                   };

                   if (editingGoal) {
                     onUpdateGoal(editingGoal.id, goalData);
                   } else {
                     onAddGoal(goalData);
                   }
                   
                   setShowAdd(false);
                   setEditingGoal(null);
                }} className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest pl-1">Goal Title</label>
                    <input name="title" required defaultValue={editingGoal?.title} placeholder="e.g. Save 10,000 AED" className="w-full bg-blue-50/20 border border-blue-100/50 rounded-xl p-3.5 text-sm font-semibold text-blue-900 focus:ring-1 focus:ring-blue-500 outline-none transition-all placeholder:text-blue-200" autoFocus />
                  </div>
                  {((editingGoal && editingGoal.targetAmount !== undefined) || (!editingGoal)) && (
                    <div className="space-y-4">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest pl-1">Target Amount (Optional)</label>
                        <input name="targetAmount" type="number" step="0.01" defaultValue={editingGoal?.targetAmount} placeholder={state.currency} className="w-full bg-emerald-50/20 border border-emerald-100/50 rounded-xl p-3.5 text-sm font-semibold text-emerald-800 focus:ring-1 focus:ring-emerald-500 outline-none transition-all placeholder:text-emerald-200" />
                      </div>
                      {editingGoal && (
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest pl-1">Current Achievement</label>
                          <input name="currentAmount" type="number" step="0.01" defaultValue={editingGoal.currentAmount} className="w-full bg-indigo-50/20 border border-indigo-100/50 rounded-xl p-3.5 text-sm font-semibold text-indigo-900 focus:ring-1 focus:ring-indigo-500 outline-none transition-all" />
                        </div>
                      )}
                    </div>
                  )}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest pl-1">Deadline</label>
                      <input name="deadline" type="date" required defaultValue={editingGoal?.deadline} className="w-full bg-rose-50/20 border border-rose-100/50 rounded-xl p-3.5 text-[10px] font-bold text-rose-700 focus:ring-1 focus:ring-rose-500 outline-none" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest pl-1">Priority</label>
                      <select name="priority" defaultValue={editingGoal?.priority || "High"} className="w-full bg-amber-50/20 border border-amber-100/50 rounded-xl p-3.5 text-xs font-bold text-amber-800 focus:ring-1 focus:ring-amber-500 outline-none appearance-none">
                        <option value="High">High</option>
                        <option value="Medium">Medium</option>
                        <option value="Low">Low</option>
                      </select>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest pl-1">Why this goal matters?</label>
                    <textarea name="why" rows={2} defaultValue={editingGoal?.why} placeholder="Vision & Purpose..." className="w-full bg-gray-50/30 border border-gray-100 rounded-xl p-3.5 text-xs font-medium focus:ring-1 focus:ring-indigo-500 outline-none resize-none placeholder:text-gray-300" />
                  </div>
                  <button type="submit" className="w-full bg-indigo-600 text-white py-3.5 rounded-xl font-bold mt-4 shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all uppercase tracking-widest text-xs">
                    {editingGoal ? 'Update Journey' : 'Start Journey'}
                  </button>
                </form>
             </motion.div>
          </div>
        )}

        {selectedGoal && (
           <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
              <motion.div 
                initial={{ scale: 0.95, opacity: 0, y: 10 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                className="bg-white rounded-[1.5rem] w-full max-w-sm p-7 shadow-2xl relative border border-gray-100 max-h-[90vh] overflow-y-auto"
              >
                  <button onClick={() => setSelectedGoal(null)} className="absolute top-6 right-6 text-gray-300 hover:text-gray-900 transition-colors p-1"><X className="w-5 h-5" /></button>
                  <div className="mb-8 pr-8">
                     <span className={cn(
                       "text-[9px] font-bold uppercase tracking-widest px-2 py-1 rounded-full border",
                       selectedGoal.priority === 'High' ? 'bg-rose-50 text-rose-600 border-rose-100' : 'bg-indigo-50 text-indigo-600 border-indigo-100'
                     )}>{selectedGoal.priority} Priority</span>
                     <h2 className="text-xl font-bold text-gray-800 mt-2">{selectedGoal.title}</h2>
                     {selectedGoal.why && <p className="text-xs text-gray-400 mt-1 italic">"{selectedGoal.why}"</p>}
                  </div>

                   {selectedGoal.targetAmount !== undefined ? (
                    <div className="space-y-6">
                       <div className="space-y-2">
                          <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-relaxed pl-1">Update Current Achievement ({state.currency})</label>
                          <input 
                            type="number" 
                            step="0.01"
                            defaultValue={selectedGoal.currentAmount || 0}
                            onBlur={(e) => {
                              onUpdateGoal(selectedGoal.id, { currentAmount: Number(e.target.value) });
                            }}
                            className="w-full bg-gray-50/50 border border-gray-100 rounded-xl p-4 text-2xl font-bold text-gray-900 focus:ring-1 focus:ring-indigo-500 transition-all outline-none"
                          />
                          <p className="text-[9px] text-gray-400 text-center font-bold uppercase tracking-widest">Goal Target: {formatCurrency(selectedGoal.targetAmount, state.currency)}</p>
                       </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                       <h4 className="font-semibold text-[10px] uppercase tracking-widest text-gray-400 flex items-center gap-2 border-b border-gray-50 pb-2"><ClipboardList className="w-3.5 h-3.5" /> Milestones</h4>
                       <div className="space-y-2">
                         {selectedGoal.milestones.map((m, idx) => (
                           <div key={m.id} className="flex items-center justify-between p-3 bg-gray-50/50 border border-gray-100 rounded-xl hover:bg-white transition-colors">
                              <div className="flex items-center gap-3">
                                 <button 
                                  onClick={() => {
                                    const next = [...selectedGoal.milestones];
                                    next[idx].completed = !next[idx].completed;
                                    onUpdateGoal(selectedGoal.id, { milestones: next });
                                  }}
                                 >
                                    {m.completed ? <CheckCircle2 className="w-5 h-5 text-emerald-600" /> : <Circle className="w-5 h-5 text-gray-200" />}
                                 </button>
                                 <span className={cn("text-xs font-medium", m.completed ? "line-through text-gray-300" : "text-gray-700")}>{m.title}</span>
                              </div>
                              <button 
                                onClick={() => {
                                  onUpdateGoal(selectedGoal.id, { milestones: selectedGoal.milestones.filter(x => x.id !== m.id) });
                                }}
                                className="text-gray-200 hover:text-rose-500 transition-colors p-1"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                           </div>
                         ))}
                         <div className="pt-2">
                            <input 
                              placeholder="Add a milestone..." 
                              className="w-full bg-white border border-gray-100 rounded-xl p-3 text-xs font-medium focus:ring-1 focus:ring-indigo-500 outline-none" 
                              onKeyDown={(e: any) => {
                                if (e.key === 'Enter' && e.target.value) {
                                  const m: Milestone = { id: crypto.randomUUID(), title: e.target.value, completed: false };
                                  onUpdateGoal(selectedGoal.id, { milestones: [...selectedGoal.milestones, m] });
                                  e.target.value = '';
                                }
                              }}
                            />
                         </div>
                       </div>
                    </div>
                  )}

                  <button 
                    onClick={() => setSelectedGoal(null)}
                    className="w-full bg-gray-900 text-white py-3.5 rounded-xl font-semibold mt-10 hover:bg-black transition-all shadow-lg text-xs uppercase tracking-widest"
                  >
                    Close Vision
                  </button>
              </motion.div>
           </div>
        )}
      </AnimatePresence>
    </div>
  );
}
