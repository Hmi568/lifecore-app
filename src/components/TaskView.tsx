import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AppState, Task, TaskPriority, TaskRepeat } from '../types';
import { cn } from '../lib/utils';
import { Plus, Check, Circle, Trash2, Calendar, Flag, Repeat, X } from 'lucide-react';

interface TaskViewProps {
  state: AppState;
  onAddTask: (task: Omit<Task, 'id'>) => void;
  onToggleTask: (id: string) => void;
  onDeleteTask: (id: string) => void;
}

const PRIORITIES: TaskPriority[] = ['High', 'Medium', 'Low'];
const REPEATS: TaskRepeat[] = ['None', 'Daily', 'Weekly', 'Monthly'];
const CATEGORIES = ['Work', 'Personal', 'Finance', 'Health', 'Islamic', 'Family', 'Other'];

export function TaskView({ state, onAddTask, onToggleTask, onDeleteTask }: TaskViewProps) {
  const [showAdd, setShowAdd] = useState(false);
  const [filter, setFilter] = useState<'pending' | 'completed'>('pending');

  const filteredTasks = state.tasks
    .filter(t => filter === 'pending' ? !t.completed : t.completed)
    .sort((a,b) => {
      if (a.priority === b.priority) return 0;
      if (a.priority === 'High') return -1;
      if (b.priority === 'High') return 1;
      return a.priority === 'Medium' ? -1 : 1;
    });

  return (
    <div className="space-y-6 pb-20 md:pb-8">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-xl md:text-2xl font-semibold tracking-tight text-gray-800">Task Manager</h1>
          <p className="text-gray-400 text-xs md:text-sm font-medium">Stay organized and productive.</p>
        </div>
        <button 
          onClick={() => setShowAdd(true)}
          className="bg-indigo-600 text-white p-2.5 rounded-xl hover:bg-indigo-700 transition-colors shadow-sm"
        >
          <Plus className="w-5 h-5" />
        </button>
      </header>

      <div className="flex bg-gray-100/80 p-1 rounded-xl w-full md:max-w-[280px]">
        <button 
          onClick={() => setFilter('pending')}
          className={cn("flex-1 text-[9px] font-bold py-2 rounded-lg transition-all uppercase tracking-widest", filter === 'pending' ? "bg-white shadow-sm text-gray-800" : "text-gray-400")}
        >
          Pending ({state.tasks.filter(t => !t.completed).length})
        </button>
        <button 
          onClick={() => setFilter('completed')}
          className={cn("flex-1 text-[9px] font-bold py-2 rounded-lg transition-all uppercase tracking-widest", filter === 'completed' ? "bg-white shadow-sm text-gray-800" : "text-gray-400")}
        >
          Completed
        </button>
      </div>

      <div className="space-y-3">
        {filteredTasks.length === 0 ? (
          <div className="text-center py-20 bg-gray-50/50 rounded-2xl border border-dashed border-gray-200">
             <Check className="w-12 h-12 text-gray-200 mx-auto mb-4" />
             <p className="text-gray-400 font-medium text-xs">No {filter} tasks found.</p>
          </div>
        ) : (
          filteredTasks.map(task => (
            <motion.div 
              layout
              key={task.id} 
              className={cn(
                "group flex items-center justify-between p-4 rounded-2xl border transition-all duration-300",
                task.completed 
                  ? "bg-gray-50/50 border-gray-100 opacity-60" 
                  : task.priority === 'High' 
                    ? "bg-rose-50/30 border-rose-100 shadow-sm hover:shadow-md hover:bg-rose-50/50" 
                    : task.priority === 'Medium'
                      ? "bg-amber-50/30 border-amber-100 shadow-sm hover:shadow-md hover:bg-amber-50/50"
                      : "bg-white border-gray-100 shadow-sm hover:shadow-md hover:border-indigo-100"
              )}
            >
              <div className="flex items-center gap-4 flex-1">
                <button 
                  onClick={() => onToggleTask(task.id)}
                  className={cn(
                    "w-5 h-5 rounded-lg border-2 flex items-center justify-center transition-all shrink-0",
                    task.completed 
                      ? "bg-emerald-600 border-emerald-600 text-white shadow-lg shadow-emerald-100" 
                      : task.priority === 'High' ? "border-rose-400 bg-white text-rose-500" : "border-gray-200 bg-white text-gray-300"
                  )}
                >
                  {task.completed && <Check className="w-3.5 h-3.5" />}
                </button>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                     <p className={cn("text-xs md:text-sm font-semibold truncate text-gray-800", task.completed && "line-through text-gray-400 font-medium")}>{task.title}</p>
                     <span className={cn(
                       "text-[8px] px-1.5 py-0.5 rounded-full uppercase font-black tracking-widest shrink-0 border shadow-sm",
                       task.priority === 'High' ? 'bg-rose-500 text-white border-rose-600' : 
                       task.priority === 'Medium' ? 'bg-amber-500 text-white border-amber-600' : 'bg-gray-100 text-gray-500 border-gray-200'
                     )}>
                       {task.priority}
                     </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-[9px] text-gray-400 font-bold uppercase tracking-widest">
                     <span className="flex items-center gap-1 shrink-0"><Calendar className="w-3 h-3 text-indigo-400" /> {task.deadline || 'No deadline'}</span>
                     <span className={cn(
                       "flex items-center gap-1 shrink-0",
                       task.category === 'Work' ? 'text-blue-500' :
                       task.category === 'Finance' ? 'text-emerald-500' :
                       task.category === 'Islamic' ? 'text-green-600' :
                       task.category === 'Health' ? 'text-rose-500' :
                       task.category === 'Family' ? 'text-purple-500' : 'text-gray-400'
                     )}>
                        <Flag className="w-3 h-3" /> {task.category}
                     </span>
                     {task.repeat !== 'None' && <span className="flex items-center gap-1 shrink-0 text-amber-500"><Repeat className="w-3 h-3" /> {task.repeat}</span>}
                  </div>
                </div>
              </div>
              <button 
                onClick={() => onDeleteTask(task.id)}
                className="opacity-0 group-hover:opacity-100 p-2 text-gray-200 hover:text-rose-500 transition-all ml-2"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          ))
        )}
      </div>

      <AnimatePresence>
        {showAdd && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
             <motion.div 
               initial={{ scale: 0.95, opacity: 0, y: 10 }}
               animate={{ scale: 1, opacity: 1, y: 0 }}
               exit={{ scale: 0.95, opacity: 0, y: 10 }}
               className="bg-white rounded-[1.5rem] w-full max-w-sm p-7 shadow-2xl relative border border-gray-100"
             >
                <button onClick={() => setShowAdd(false)} className="absolute top-6 right-6 text-gray-300 hover:text-gray-900 transition-colors p-1"><X className="w-5 h-5" /></button>
                <h2 className="text-lg font-semibold text-gray-800 mb-6">Create New Task</h2>
                <form onSubmit={(e: any) => {
                   e.preventDefault();
                   const fd = new FormData(e.target);
                   onAddTask({
                     title: fd.get('title') as string,
                     category: fd.get('category') as string,
                     priority: fd.get('priority') as TaskPriority,
                     repeat: fd.get('repeat') as TaskRepeat,
                     deadline: fd.get('deadline') as string,
                     completed: false,
                   });
                   setShowAdd(false);
                }} className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest pl-1">Task Title</label>
                    <input name="title" required placeholder="What needs to be done?" className="w-full bg-indigo-50/20 border border-indigo-100/50 rounded-xl p-3.5 text-sm font-semibold text-indigo-900 focus:ring-1 focus:ring-indigo-500 outline-none transition-all placeholder:text-indigo-200" autoFocus />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest pl-1">Category</label>
                      <select name="category" className="w-full bg-blue-50/20 border border-blue-100/50 rounded-xl p-3.5 text-xs font-bold text-blue-800 focus:ring-1 focus:ring-blue-500 outline-none appearance-none">
                        {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest pl-1">Priority</label>
                      <select name="priority" className="w-full bg-rose-50/20 border border-rose-100/50 rounded-xl p-3.5 text-xs font-bold text-rose-800 focus:ring-1 focus:ring-rose-500 outline-none appearance-none">
                        {PRIORITIES.map(p => <option key={p} value={p}>{p}</option>)}
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest pl-1">Deadline</label>
                      <input name="deadline" type="date" className="w-full bg-emerald-50/20 border border-emerald-100/50 rounded-xl p-3.5 text-[10px] font-bold text-emerald-800 focus:ring-1 focus:ring-emerald-500 outline-none" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest pl-1">Repeat</label>
                      <select name="repeat" className="w-full bg-amber-50/20 border border-amber-100/50 rounded-xl p-3.5 text-xs font-bold text-amber-800 focus:ring-1 focus:ring-amber-500 outline-none appearance-none">
                        {REPEATS.map(r => <option key={r} value={r}>{r}</option>)}
                      </select>
                    </div>
                  </div>
                  <button type="submit" className="w-full bg-indigo-600 text-white py-3.5 rounded-xl font-bold mt-4 shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all uppercase tracking-widest text-xs">Create Task</button>
                </form>
             </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
