import { Home, DollarSign, ListChecks, Target, Settings, Sparkles, MoonStar, StickyNote } from 'lucide-react';
import { cn } from '../lib/utils';

export type TabType = 'dashboard' | 'finance' | 'habits' | 'tasks' | 'spiritual' | 'goals' | 'notes' | 'settings';

interface NavigationProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
}

export const navItems = [
  { id: 'dashboard', label: 'Home', urdu: 'آغاز', icon: Home },
  { id: 'finance', label: 'Finance', urdu: 'مالیات', icon: DollarSign },
  { id: 'spiritual', label: 'Spiritual', urdu: 'روحانیت', icon: MoonStar },
  { id: 'habits', label: 'Habits', urdu: 'عادات', icon: ListChecks },
  { id: 'notes', label: 'Notes', urdu: 'نوٹس', icon: StickyNote },
  { id: 'tasks', label: 'Tasks', urdu: 'کام', icon: ListChecks },
  { id: 'goals', label: 'Goals', urdu: 'مقاصد', icon: Target },
  { id: 'settings', label: 'Settings', urdu: 'ترتیبات', icon: Settings },
];

export function Navigation({ activeTab, setActiveTab }: NavigationProps) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-lg border-t border-gray-100 px-1 py-1.5 z-50 md:relative md:border-t-0 md:border-r md:w-64 md:h-screen md:flex-col md:py-8 md:px-4 md:bg-[#FDFDFD]">
      <div className="hidden md:flex items-center gap-3 mb-10 px-3">
        <div className="w-9 h-9 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-100">
          <span className="text-white font-black text-lg">G</span>
        </div>
        <div>
          <h1 className="text-lg font-bold tracking-tight text-gray-800">Global</h1>
          <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest leading-none">Life Management</p>
        </div>
      </div>

      <div className="flex justify-between md:flex-col md:gap-1.5 w-full">
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          const colors: Record<string, { active: string, icon: string, ghost: string, border: string, permanent: string }> = {
            dashboard: { active: 'text-indigo-600 bg-indigo-50/80', icon: 'text-indigo-500', ghost: 'hover:bg-indigo-50/40', border: 'border-indigo-200', permanent: 'bg-indigo-50/20' },
            finance: { active: 'text-emerald-600 bg-emerald-50/80', icon: 'text-emerald-500', ghost: 'hover:bg-emerald-50/40', border: 'border-emerald-200', permanent: 'bg-emerald-50/20' },
            habits: { active: 'text-amber-600 bg-amber-50/80', icon: 'text-amber-500', ghost: 'hover:bg-amber-50/40', border: 'border-amber-200', permanent: 'bg-amber-50/20' },
            tasks: { active: 'text-rose-600 bg-rose-50/80', icon: 'text-rose-500', ghost: 'hover:bg-rose-50/40', border: 'border-rose-200', permanent: 'bg-rose-50/20' },
            notes: { active: 'text-cyan-600 bg-cyan-50/80', icon: 'text-cyan-500', ghost: 'hover:bg-cyan-50/40', border: 'border-cyan-200', permanent: 'bg-cyan-50/20' },
            goals: { active: 'text-blue-600 bg-blue-50/80', icon: 'text-blue-500', ghost: 'hover:bg-blue-50/40', border: 'border-blue-200', permanent: 'bg-blue-50/20' },
            spiritual: { active: 'text-purple-600 bg-purple-50/80', icon: 'text-purple-500', ghost: 'hover:bg-purple-50/40', border: 'border-purple-200', permanent: 'bg-purple-50/20' },
            settings: { active: 'text-stone-700 bg-stone-100/80', icon: 'text-stone-400', ghost: 'hover:bg-stone-50', border: 'border-stone-300', permanent: 'bg-stone-50/20' },
          };

          const color = colors[item.id] || colors.dashboard;

          return (
            <button
              key={item.id}
              id={`nav-${item.id}`}
              onClick={() => setActiveTab(item.id as TabType)}
              className={cn(
                "flex-1 flex flex-col items-center justify-center py-1.5 px-0.5 rounded-xl transition-all duration-300 md:flex-row md:justify-start md:gap-3 md:px-4 md:py-3 relative md:flex-none border border-transparent",
                isActive 
                  ? cn(color.active, color.border, "md:shadow-sm") 
                  : cn("text-gray-400", color.ghost, color.permanent)
              )}
            >
              <item.icon className={cn(
                "w-4 h-4 md:w-5 md:h-5 transition-colors", 
                isActive ? "stroke-[2.5px]" : cn("stroke-[2px]", !isActive && "group-hover:" + color.icon)
              )} />
              <div className="flex flex-col md:items-start items-center overflow-hidden">
                <span className={cn(
                  "text-[6.5px] sm:text-[9px] mt-1 font-bold md:text-xs md:mt-0 uppercase tracking-tighter sm:tracking-normal truncate max-w-[45px] sm:max-w-none text-center md:text-left",
                  isActive ? "font-bold" : "font-semibold opacity-80"
                )}>
                  {item.label}
                </span>
                <span className={cn("hidden md:block text-[9px] opacity-70 font-bold", item.urdu === 'آغاز' ? 'text-[10px]' : '')}>
                  {item.urdu}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
