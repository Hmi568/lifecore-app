import { useMemo, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AppState } from '../types';
import { formatCurrency, cn } from '../lib/utils';
import { ArrowUpRight, ArrowDownRight, Wallet, TrendingUp, Sparkles, AlertCircle, Target, X, Calendar, Clock, MapPin, MoonStar, ListChecks, CheckCircle2 } from 'lucide-react';
import { generateInsights } from '../services/geminiService';
import Markdown from 'react-markdown';
import * as adhan from 'adhan';

interface DashboardViewProps {
  state: AppState;
  setAiInsight: (text: string | null) => void;
}

export function DashboardView({ state, setAiInsight }: DashboardViewProps) {
  const [loadingAi, setLoadingAi] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [coords, setCoords] = useState<{ lat: number; lon: number } | null>(null);
  const [locationDisplayName, setLocationDisplayName] = useState<string>('');

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000); // Update every minute is enough
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined' && 'geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          setCoords({ lat: latitude, lon: longitude });

          try {
            // Reverse geocoding with Nominatim (no key required for low volume)
            const response = await fetch(
              `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=10&addressdetails=1`
            );
            const data = await response.json();
            const addr = data.address;
            const city = addr.city || addr.town || addr.village || addr.suburb || addr.hamlet || addr.county;
            const country = addr.country;
            const countryCode = addr.country_code?.toUpperCase();

            if (city && country) {
              setLocationDisplayName(`${city}, ${country}${countryCode ? ` (${countryCode})` : ''}`);
            } else {
              setLocationDisplayName(data.display_name.split(',').slice(0, 2).join(', '));
            }
          } catch (err) {
            console.error('Failed to get location name:', err);
          }
        },
        (err) => console.error('Geolocation error:', err),
        { timeout: 10000 }
      );
    }
  }, []);

  const prayerInfo = useMemo(() => {
    if (!coords) {
      // Fallback to simple logic if no location
      const hours = currentTime.getHours();
      let name = 'Dhuhr';
      if (hours >= 4 && hours < 6) name = 'Fajr';
      else if (hours >= 12 && hours < 15) name = 'Zuhr';
      else if (hours >= 15 && hours < 18) name = 'Asr';
      else if (hours >= 18 && hours < 20) name = 'Maghrib';
      else if (hours >= 20 || hours < 4) name = 'Isha';
      return { name, locationSuffix: '' };
    }

    const adhanCoords = new adhan.Coordinates(coords.lat, coords.lon);
    const params = adhan.CalculationMethod.MoonsightingCommittee();
    const pTimes = new adhan.PrayerTimes(adhanCoords, currentTime, params);
    
    const current = pTimes.currentPrayer();
    const prayerMap: Record<string, string> = {
      [adhan.Prayer.Fajr as string]: 'Fajr',
      [adhan.Prayer.Sunrise as string]: 'Sunrise',
      [adhan.Prayer.Dhuhr as string]: 'Dhuhr',
      [adhan.Prayer.Asr as string]: 'Asr',
      [adhan.Prayer.Maghrib as string]: 'Maghrib',
      [adhan.Prayer.Isha as string]: 'Isha',
      [adhan.Prayer.None as string]: 'Isha'
    };

    return {
      name: prayerMap[current as string] || 'Dhuhr',
      locationSuffix: locationDisplayName ? ` in ${locationDisplayName}` : ''
    };
  }, [coords, locationDisplayName, currentTime]);

  const stats = useMemo(() => {
    const today = new Date().toISOString().split('T')[0];
    const todayIncome = state.income
      .filter(i => i.date === today && i.paymentMethod !== 'Pending')
      .reduce((acc, curr) => acc + curr.amount, 0);
    const todayExpenses = state.expenses
      .filter(e => e.date === today && e.paymentMethod !== 'Pending')
      .reduce((acc, curr) => acc + curr.amount, 0);
    
    const moneyToReceive = state.debts
      .filter(d => d.type === 'Given' && d.status !== 'Returned')
      .reduce((acc, d) => acc + (d.amount - d.amountReturned), 0);
    
    const moneyToPay = state.debts
      .filter(d => d.type === 'Taken' && d.status !== 'Returned')
      .reduce((acc, d) => acc + (d.amount - d.amountReturned), 0);

    // Habits Stats
    const totalHabits = state.habits.length;
    const completedHabits = state.habits.filter(h => {
      const checkIn = (h.checkIns || {})[today];
      if (Array.isArray(checkIn)) return checkIn.length > 0;
      return !!checkIn;
    }).length;
    const habitCompletion = totalHabits > 0 ? (completedHabits / totalHabits) * 100 : 0;

    // Spiritual Stats
    const prayersToday = (state.prayers || {})[today] || {};
    const totalPrayers = 5;
    const completedPrayers = Object.values(prayersToday).filter(p => p !== 'None' && p !== 'Missed').length;
    const prayerCompletion = (completedPrayers / totalPrayers) * 100;

    return { todayIncome, todayExpenses, moneyToReceive, moneyToPay, habitCompletion, prayerCompletion };
  }, [state]);

  const handleGenerateInsights = async () => {
    setLoadingAi(true);
    const insight = await generateInsights(state);
    setAiInsight(insight);
    setLoadingAi(false);
  };

  return (
    <div className="space-y-6 pb-20 md:pb-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h1 className="text-xl md:text-2xl font-semibold tracking-tight text-gray-800">Assalam-o-Alaikum, 👋</h1>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-gray-400 text-xs md:text-sm font-medium">
            <span className="flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5" /> {currentTime.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}</span>
            <span className="w-1 h-1 bg-gray-300 rounded-full" />
            <span className="flex items-center gap-1.5 text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-100 shadow-sm transition-all animate-in fade-in duration-700">
              <Clock className="w-3.5 h-3.5" /> 
              <span>{prayerInfo.name}{prayerInfo.locationSuffix}</span>
            </span>
            {locationDisplayName && (
              <span className="flex items-center gap-1 text-gray-400 opacity-60">
                <MapPin className="w-3 h-3" />
                <span className="text-[10px] hidden sm:inline uppercase tracking-tight">Auto-tracked</span>
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="hidden md:flex items-center gap-3 bg-stone-50/50 border border-stone-200/30 rounded-2xl p-2.5 pr-4 shadow-sm"
          >
            <div className="w-9 h-9 rounded-xl bg-white flex items-center justify-center text-stone-400 shadow-sm border border-stone-100">
              <Sparkles className="w-4 h-4 text-amber-500" />
            </div>
            <div>
              <p className="text-[9px] uppercase font-bold text-stone-400 tracking-wider leading-none mb-1">Daily Wisdom</p>
              <p className="text-[11px] font-medium text-stone-600 italic">"Patience is half of faith."</p>
            </div>
          </motion.div>
          <button 
            onClick={handleGenerateInsights}
            disabled={loadingAi}
            className="flex items-center justify-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-2xl font-bold text-xs shadow-lg shadow-indigo-100 hover:bg-indigo-700 active:scale-95 transition-all disabled:opacity-50"
          >
            <Sparkles className={cn("w-3.5 h-3.5", loadingAi && "animate-spin")} />
            {loadingAi ? 'Analyzing...' : 'Get AI Insights'}
          </button>
        </div>
      </header>

      <AnimatePresence>
        {state.lastAiInsight && (
          <motion.div 
            initial={{ opacity: 0, height: 0, marginBottom: 0 }}
            animate={{ opacity: 1, height: 'auto', marginBottom: 24 }}
            exit={{ opacity: 0, height: 0, marginBottom: 0 }}
            className="bg-gradient-to-br from-blue-50/80 to-indigo-50/80 border border-blue-100 p-5 rounded-2xl relative overflow-hidden shadow-sm"
          >
            <button 
              onClick={() => setAiInsight(null)}
              className="absolute top-4 right-4 p-1 hover:bg-blue-100 rounded-lg text-blue-400 hover:text-blue-600 transition-colors z-10"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
              <Sparkles className="w-24 h-24" />
            </div>
            <div className="flex items-center gap-2 mb-2 text-blue-700">
              <Sparkles className="w-4 h-4" />
              <h3 className="font-semibold text-xs uppercase tracking-widest">Smart Insights</h3>
            </div>
            <div className="prose prose-blue max-w-none text-blue-800/80 leading-relaxed font-medium text-xs md:text-sm">
               <Markdown>{state.lastAiInsight.text}</Markdown>
            </div>
            <p className="text-[9px] text-blue-300 mt-4 uppercase tracking-widest font-semibold">
              Updated: {new Date(state.lastAiInsight.date).toLocaleTimeString()}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="space-y-4 mb-8">
        <div className="grid grid-cols-2 gap-3 md:gap-4">
          <StatCard 
            id="stat-spiritual"
            title="Prayers Done" 
            value={`${Math.round(stats.prayerCompletion)}%`} 
            icon={MoonStar} 
            color="purple"
            subtitle={`${Object.values((state.prayers || {})[new Date().toISOString().split('T')[0]] || {}).filter(p => p !== 'None' && p !== 'Missed').length}/5`}
          />
          <StatCard 
            id="stat-habits"
            title="Habits Success" 
            value={`${Math.round(stats.habitCompletion)}%`} 
            icon={ListChecks} 
            color="amber"
            subtitle={`${state.habits.filter(h => {
              const checkIn = (h.checkIns || {})[new Date().toISOString().split('T')[0]];
              if (Array.isArray(checkIn)) return checkIn.length > 0;
              return !!checkIn;
            }).length} done`}
          />
        </div>

        <div className="grid grid-cols-2 gap-3 md:gap-4">
          <StatCard 
            id="stat-income-today"
            title="Income Today" 
            value={formatCurrency(stats.todayIncome, state.currency)} 
            icon={ArrowUpRight} 
            color="emerald"
          />
          <StatCard 
            id="stat-expense-today"
            title="Expenses Today" 
            value={formatCurrency(stats.todayExpenses, state.currency)} 
            icon={ArrowDownRight} 
            color="rose"
          />
        </div>

        <div className="grid grid-cols-2 gap-3 md:gap-4">
          <StatCard 
            id="stat-receive"
            title="To Receive" 
            value={formatCurrency(stats.moneyToReceive, state.currency)} 
            icon={Wallet} 
            color="indigo"
          />
          <StatCard 
            id="stat-pay"
            title="To Pay" 
            value={formatCurrency(stats.moneyToPay, state.currency)} 
            icon={AlertCircle} 
            color="stone"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-blue-50/30 border border-blue-100/40 rounded-2xl p-5 shadow-sm relative overflow-hidden group">
            <div className="absolute -right-4 -bottom-4 opacity-[0.08] group-hover:scale-110 transition-transform duration-700">
               <Target className="w-32 h-32 text-blue-200" />
            </div>
            <div className="flex items-center justify-between mb-5 relative z-10">
               <div className="flex items-center gap-2">
                 <div className="p-1.5 bg-white rounded-lg text-blue-600 shadow-sm">
                   <Target className="w-4 h-4" />
                 </div>
                 <h3 className="text-sm font-bold text-gray-800 tracking-tight">Goal Progress</h3>
               </div>
            </div>
            {state.goals.length === 0 ? (
              <p className="text-gray-400 text-xs italic">No goals set yet.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 relative z-10">
                {state.goals.slice(0, 4).map(goal => {
                  const progress = goal.currentAmount && goal.targetAmount 
                    ? (goal.currentAmount / goal.targetAmount) * 100 
                    : goal.milestones.length > 0 
                      ? (goal.milestones.filter(m => m.completed).length / goal.milestones.length) * 100
                      : 0;
                  return (
                    <div key={goal.id} className={cn(
                      "space-y-2 p-4 rounded-xl border transition-all hover:translate-y-[-2px]",
                      goal.priority === 'High' ? "bg-rose-50/40 border-rose-100/50" : "bg-gray-50/50 border-gray-100/50"
                    )}>
                      <div className="flex justify-between text-xs">
                        <span className="font-bold text-gray-700 truncate pr-2">{goal.title}</span>
                        <span className={cn(
                          "font-black tracking-tighter",
                          progress >= 100 ? "text-emerald-600" : "text-gray-500"
                        )}>{Math.round(progress)}%</span>
                      </div>
                      <div className="w-full bg-gray-200/50 h-1.5 rounded-full overflow-hidden">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${progress}%` }}
                          className={cn(
                            "h-full shadow-sm",
                            progress >= 100 ? "bg-emerald-500" :
                            goal.priority === 'High' ? "bg-rose-500" : "bg-indigo-500"
                          )}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <div className="space-y-4">
          <div className="bg-indigo-50/30 border border-indigo-100/40 rounded-2xl p-5 shadow-sm h-full relative overflow-hidden group">
            <div className="absolute -right-4 -bottom-4 opacity-[0.08] group-hover:scale-110 transition-transform duration-700">
               <ListChecks className="w-32 h-32 text-indigo-200" />
            </div>
            <div className="flex items-center justify-between mb-4 relative z-10">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-white rounded-lg text-indigo-600 shadow-sm">
                  <ListChecks className="w-4 h-4" />
                </div>
                <h3 className="text-sm font-bold text-gray-800 tracking-tight">Pending Tasks</h3>
              </div>
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            </div>
            <div className="space-y-2 relative z-10">
              {state.tasks.filter(t => !t.completed).slice(0, 6).map(task => (
                <div key={task.id} className={cn(
                  "flex items-center gap-3 p-2.5 rounded-xl hover:bg-gray-100 transition-colors group/task border border-transparent hover:border-gray-200",
                  task.priority === 'High' ? 'bg-rose-50/30' : 
                  task.priority === 'Medium' ? 'bg-amber-50/30' : 'bg-blue-50/20'
                )}>
                  <div className={cn(
                    "w-2 h-2 rounded-full shrink-0",
                    task.priority === 'High' ? 'bg-rose-500 animate-pulse' : 
                    task.priority === 'Medium' ? 'bg-amber-500' : 'bg-blue-500'
                  )} />
                  <span className="text-xs font-bold text-gray-700 truncate">{task.title}</span>
                </div>
              ))}
              {state.tasks.filter(t => !t.completed).length === 0 && (
                <div className="text-center py-6">
                  <p className="text-gray-400 text-xs italic">All tasks completed! ✨</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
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
