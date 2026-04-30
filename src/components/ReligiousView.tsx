import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Moon, 
  Sun, 
  CheckCircle2, 
  Circle, 
  Clock, 
  History, 
  Heart,
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  Star,
  BookOpen,
  Fingerprint,
  RotateCcw,
  Plus,
  Minus,
  ShieldCheck,
  Flame,
  Scale,
  Zap,
  Info,
  Sparkles,
  Quote
} from 'lucide-react';
import { AppState, PrayerName, PrayerStatus } from '../types';
import { cn, formatCurrency } from '../lib/utils';

interface ReligiousViewProps {
  state: AppState;
  onUpdatePrayer: (date: string, prayer: PrayerName, status: PrayerStatus) => void;
  onUpdateSpiritual: (updates: Partial<AppState['spiritual']>) => void;
  onUpdateObligations: (updates: Partial<AppState['obligations']>) => void;
  onOfferQaza: (prayer: PrayerName) => void;
  onUpdateExtraPrayers: (date: string, nawafil: string[]) => void;
  onRecordTasbih: (date: string, phrase: string, count: number) => void;
}

const PRAYERS: PrayerName[] = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
const STATUS_OPTIONS: PrayerStatus[] = ['On Time', 'Jamaat', 'Qadha', 'Missed'];

const TASBIH_PHRASES = ['SubhanAllah', 'Alhamdulillah', 'Allahu Akbar', 'Astaghfirullah', 'La ilaha illallah'];

const DAILY_REFLECTIONS = [
  {
    english: "He who has no prayer has no religion.",
    urdu: "جس کی نماز نہیں اس کا کوئی دین نہیں۔",
    source: "Hadees"
  },
  {
    english: "The best of all deeds is the prayer at its earliest time.",
    urdu: "تمام اعمال میں سب سے بہتر عمل وقت پر نماز پڑھنا ہے۔",
    source: "Hadees"
  },
  {
    english: "Prayer is the pillar of religion.",
    urdu: "نماز دین کا ستون ہے۔",
    source: "Hadees"
  },
  {
    english: "Gratitude is the soul's way of breathing.",
    urdu: "شکر گزاری روح کے سانس لینے کا طریقہ ہے۔",
    source: "Wisdom"
  },
  {
    english: "Kindness is a mark of faith, and whoever is not kind has no faith.",
    urdu: "نرمی ایمان کی علامت ہے، اور جس میں نرمی نہیں اس میں ایمان نہیں۔",
    source: "Hadees"
  },
  {
    english: "Verily, with hardship comes ease.",
    urdu: "بے شک مشکل کے ساتھ آسانی ہے۔",
    source: "Quran"
  },
  {
    english: "The most beloved of deeds to Allah are those that are most consistent, even if they are small.",
    urdu: "اللہ کے نزدیک پسندیدہ عمل وہ ہے جو مستقل ہو، چاہے وہ تھوڑا ہی کیوں نہ ہو۔",
    source: "Hadees"
  }
];

export function ReligiousView({ 
  state, 
  onUpdatePrayer, 
  onUpdateSpiritual, 
  onUpdateObligations, 
  onOfferQaza, 
  onUpdateExtraPrayers,
  onRecordTasbih 
}: ReligiousViewProps) {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [view, setView] = useState<'tracker' | 'history' | 'tasbih' | 'quran' | 'obligations'>('tracker');
  const [setupPrayerPercent, setSetupPrayerPercent] = useState(0);
  const [setupFastingPercent, setSetupFastingPercent] = useState(0);
  const [customTasbih, setCustomTasbih] = useState('');
  const [tasbeehMode, setTasbeehMode] = useState<'live' | 'manual'>('live');
  const [manualEntry, setManualEntry] = useState({ date: new Date().toISOString().split('T')[0], phrase: 'SubhanAllah', count: 0 });
  const [statsPeriod, setStatsPeriod] = useState<'weekly' | 'monthly' | 'yearly'>('weekly');

  const dailyPrayers = (state.prayers || {})[selectedDate] || {};

  const obligations = state.obligations || {
    birthDate: '',
    pubertyAge: 14,
    prayerQaza: { Fajr: 0, Dhuhr: 0, Asr: 0, Maghrib: 0, Isha: 0 },
    fastingQaza: 0,
    zakatWealth: 0,
    isConfigured: false,
    alreadyOfferedPrayer: 0,
    alreadyOfferedFasting: 0,
  };

  const stats = useMemo(() => {
    const dates = Object.keys(state.prayers || {});
    if(dates.length === 0) return { streak: 0, completion: 0, totalPrayers: 0 };
    
    // Simple completion for selected month
    const totalPossible = dates.length * 5;
    let totalDone = 0;
    Object.values(state.prayers || {}).forEach(day => {
      Object.values(day).forEach(status => {
        if(status === 'On Time' || status === 'Jamaat' || status === 'Qadha') totalDone++;
      });
    });

    return {
      completion: Math.round((totalDone / totalPossible) * 100) || 0,
      totalPrayers: totalDone
    };
  }, [state.prayers]);

  return (
    <div className="space-y-6 pb-24 md:pb-8 text-gray-800">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-black tracking-tight text-indigo-900/80">Spiritual</h2>
          <p className="text-indigo-500/40 text-xs md:sm font-medium">Elevate your soul daily.</p>
        </div>
      <div className="grid grid-cols-5 gap-1.5 bg-gray-50/30 p-1.5 rounded-2xl border border-gray-100/50 shadow-sm">
         {[
           { id: 'tracker', label: 'Prayers', icon: Sun, active: 'bg-indigo-500 text-white shadow-sm', inactive: 'text-indigo-300 hover:bg-indigo-50/50 hover:text-indigo-500' }, 
           { id: 'tasbih', label: 'Tasbih', icon: Fingerprint, active: 'bg-emerald-500 text-white shadow-sm', inactive: 'text-emerald-300 hover:bg-emerald-50/50 hover:text-emerald-500' }, 
           { id: 'quran', label: 'Quran', icon: BookOpen, active: 'bg-amber-500 text-white shadow-sm', inactive: 'text-amber-300 hover:bg-amber-50/50 hover:text-amber-500' }, 
           { id: 'obligations', label: 'Tools', icon: Scale, active: 'bg-purple-500 text-white shadow-sm', inactive: 'text-purple-300 hover:bg-purple-50/50 hover:text-purple-500' },
           { id: 'history', label: 'Stats', icon: RotateCcw, active: 'bg-slate-600 text-white shadow-sm', inactive: 'text-slate-300 hover:bg-slate-50/50 hover:text-slate-600' }
         ].map((tab) => {
           const Icon = tab.icon;
           const isActive = view === tab.id;
           return (
             <button 
               key={tab.id}
               onClick={() => setView(tab.id as any)}
               className={cn(
                 "flex flex-col items-center justify-center py-2.5 rounded-xl transition-all gap-1 active:scale-95",
                 isActive ? tab.active : tab.inactive
               )}
             >
               <Icon className="w-4 h-4" />
               <span className="text-[8px] font-bold uppercase tracking-tight">{tab.label}</span>
             </button>
           );
         })}
      </div>
      </header>

      {view === 'tracker' && (
        <div className="space-y-6">
          {/* Date Selector */}
          <div className="bg-[#faf9f6]/80 border border-stone-100 rounded-xl p-3 shadow-sm flex items-center justify-between">
             <button 
              onClick={() => {
                const d = new Date(selectedDate);
                d.setDate(d.getDate() - 1);
                setSelectedDate(d.toISOString().split('T')[0]);
              }}
              className="p-2 hover:bg-stone-50 rounded-lg transition-colors"
             >
                <ChevronLeft className="w-4 h-4 text-stone-400" />
             </button>
             <div className="text-center">
                <p className="text-[8px] font-bold uppercase tracking-[0.2em] text-stone-400 mb-0.5">
                   {new Date(selectedDate).toLocaleDateString('en-US', { weekday: 'long' })}
                </p>
                <p className="text-base font-black text-stone-900 leading-none tracking-tight">
                   {new Date(selectedDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}
                </p>
             </div>
             <button 
              onClick={() => {
                const d = new Date(selectedDate);
                d.setDate(d.getDate() + 1);
                setSelectedDate(d.toISOString().split('T')[0]);
              }}
              className="p-2 hover:bg-stone-50 rounded-lg transition-colors"
             >
                <ChevronRight className="w-4 h-4 text-stone-400" />
             </button>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-teal-50/50 border border-teal-100/50 p-4 rounded-xl shadow-sm">
               <div className="flex items-center gap-2 mb-1.5">
                  <div className="p-1.5 bg-white rounded-lg text-teal-600 shadow-sm border border-teal-50">
                    <TrendingUp className="w-3.5 h-3.5" />
                  </div>
                  <span className="text-[8px] font-black uppercase tracking-widest text-teal-600/60">Success</span>
               </div>
               <p className="text-2xl font-black text-teal-950 tracking-tighter">{stats.completion}%</p>
            </div>
            <div className="bg-indigo-50/50 border border-indigo-100/50 p-4 rounded-xl shadow-sm">
               <div className="flex items-center gap-2 mb-1.5">
                  <div className="p-1.5 bg-white rounded-lg text-indigo-600 shadow-sm border border-indigo-50">
                    <Star className="w-3.5 h-3.5" />
                  </div>
                  <span className="text-[8px] font-black uppercase tracking-widest text-indigo-600/60">Total</span>
               </div>
               <p className="text-2xl font-black text-indigo-950 tracking-tighter">{stats.totalPrayers}</p>
            </div>
          </div>

          {/* Prayers List */}
          <div className="space-y-5">
            <div className="grid gap-4">
               {[
                 { name: 'Fajr', color: 'bg-indigo-400', theme: 'bg-indigo-50/40 border-indigo-100/30', icon: Sun },
                 { name: 'Dhuhr', color: 'bg-amber-400', theme: 'bg-amber-50/40 border-amber-100/30', icon: Sun },
                 { name: 'Asr', color: 'bg-orange-400', theme: 'bg-orange-50/40 border-orange-100/30', icon: Sun },
                 { name: 'Maghrib', color: 'bg-rose-400', theme: 'bg-rose-50/40 border-rose-100/30', icon: Moon },
                 { name: 'Isha', color: 'bg-slate-500', theme: 'bg-slate-50/40 border-slate-100/30', icon: Moon },
               ].map((p) => {
                 const status = dailyPrayers[p.name as PrayerName] || 'None';
                 const isDone = status !== 'None' && status !== 'Missed';
                 
                 const statusColors: Record<PrayerStatus, { active: string, inactive: string }> = {
                   'On Time': { active: 'bg-emerald-50 text-emerald-600 border-emerald-200 shadow-sm font-black', inactive: 'bg-white text-emerald-300 border-emerald-100' },
                   'Jamaat': { active: 'bg-indigo-50 text-indigo-600 border-indigo-200 shadow-sm font-black', inactive: 'bg-white text-indigo-300 border-indigo-100' },
                   'Qadha': { active: 'bg-amber-50 text-amber-600 border-amber-200 shadow-sm font-black', inactive: 'bg-white text-amber-300 border-amber-100' },
                   'Missed': { active: 'bg-rose-50 text-rose-600 border-rose-200 shadow-sm font-black', inactive: 'bg-white text-rose-300 border-rose-100' },
                   'None': { active: 'bg-gray-50 text-gray-400 border-gray-200 shadow-sm font-black', inactive: 'bg-white text-gray-300 border-gray-100' },
                 };
                  return (
                   <div key={p.name} className={cn(
                     "border rounded-2xl p-3 shadow-sm group hover:shadow-md transition-all relative overflow-hidden",
                     p.theme
                   )}>
                      <div className="flex items-center justify-between mb-3 relative z-10">
                        <div className="flex items-center gap-2.5">
                          <div className={cn(
                            "w-10 h-10 rounded-xl flex items-center justify-center transition-all shadow-sm text-white",
                            p.color
                          )}>
                             <p.icon className="w-5 h-5" />
                          </div>
                          <div>
                            <h4 className="text-base font-black text-gray-900 tracking-tight">{p.name}</h4>
                            <p className={cn(
                              "text-[10px] font-black uppercase tracking-[0.2em]", 
                              status === 'None' ? "text-gray-400" : 
                              status === 'Missed' ? "text-rose-500" : "text-emerald-600"
                            )}>
                               {status === 'None' ? 'Upcoming' : status}
                            </p>
                          </div>
                        </div>
                        {isDone ? (
                           <div className="w-7 h-7 bg-emerald-500 text-white rounded-full flex items-center justify-center shadow-md border-2 border-white">
                             <CheckCircle2 className="w-3.5 h-3.5" />
                          </div>
                        ) : status === 'Missed' ? (
                          <div className="w-7 h-7 bg-rose-500 text-white rounded-full flex items-center justify-center shadow-md border-2 border-white">
                             <Minus className="w-3.5 h-3.5" />
                          </div>
                        ) : (
                          <div className="w-7 h-7 border-2 border-white/50 bg-white/20 rounded-full" />
                        )}
                      </div>
                      
                      <div className="grid grid-cols-4 gap-1 relative z-10">
                         {STATUS_OPTIONS.map((opt) => (
                           <button
                             key={opt}
                             onClick={() => onUpdatePrayer(selectedDate, p.name as PrayerName, opt)}
                             className={cn(
                               "py-2 rounded-lg text-[7px] font-black uppercase tracking-tighter transition-all border",
                               status === opt 
                                 ? statusColors[opt as PrayerStatus].active
                                 : statusColors[opt as PrayerStatus].inactive + " hover:opacity-80 active:scale-95"
                             )}
                           >
                             {opt}
                           </button>
                         ))}
                      </div>
                   </div>
                 );
               })}
            </div>

            {/* Extra Prayers (Nawafil) */}
            <div className="bg-white border border-stone-100 rounded-2xl p-4 shadow-sm">
               <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                     <div className="w-8 h-8 bg-purple-50 text-purple-600 rounded-lg flex items-center justify-center border border-purple-100">
                        <Heart className="w-4 h-4" />
                     </div>
                     <h4 className="text-sm font-black text-gray-900 uppercase tracking-tight">Extra Prayers</h4>
                  </div>
                  <span className="text-[8px] font-black uppercase tracking-widest text-purple-400 bg-purple-50 px-2 py-0.5 rounded-full">Nawafil</span>
               </div>

               <div className="flex flex-wrap gap-2">
                  {['Tahajjud', 'Ishraq', 'Chasht', 'Awwabin', 'Salat-ut-Tasbih', 'Tahiyyat-ul-Masjid'].map(nawafil => {
                     const currentNawafil = (state.extraPrayers || {})[selectedDate] || [];
                     const isSelected = currentNawafil.includes(nawafil);
                     return (
                        <button
                          key={nawafil}
                          onClick={() => {
                             const newList = isSelected 
                               ? currentNawafil.filter(n => n !== nawafil)
                               : [...currentNawafil, nawafil];
                             onUpdateExtraPrayers(selectedDate, newList);
                          }}
                          className={cn(
                             "px-3 py-1.5 rounded-lg text-[9px] font-bold transition-all border",
                             isSelected 
                               ? "bg-purple-600 text-white border-purple-600 shadow-md shadow-purple-100 scale-105" 
                               : "bg-gray-50 text-gray-400 border-gray-100 hover:bg-gray-100"
                           )}
                        >
                           {nawafil}
                        </button>
                     );
                  })}
               </div>
            </div>
          </div>
        </div>
      )}

      {view === 'tasbih' && (
        <div className="space-y-6">
           <div className="bg-[#faf9f6]/40 border border-stone-100 rounded-[2.5rem] p-6 md:p-10 shadow-sm relative overflow-hidden group">
              <div className="absolute top-0 left-0 w-full h-1.5 bg-emerald-100/50" />
              
              <div className="flex items-center justify-between mb-8">
                 <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-emerald-600 shadow-sm border border-emerald-50">
                       <Fingerprint className="w-5 h-5" />
                    </div>
                    <div>
                       <h3 className="text-xl font-black text-gray-900 tracking-tight">Tasbih Hub</h3>
                       <p className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-600/40">Digital Counter & Logs</p>
                    </div>
                 </div>
                 <button 
                  onClick={() => onUpdateSpiritual({ tasbihCount: 0 })}
                  className="p-3 text-stone-300 hover:text-rose-500 transition-colors bg-white rounded-xl border border-stone-100 shadow-sm active:scale-95"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>

              {/* Phrase Selection */}
              {/* Manual Entry Toggle & Stats Toggle */}
              <div className="grid grid-cols-2 gap-2 mb-8">
                 <button 
                  onClick={() => setTasbeehMode('live')}
                  className={cn(
                    "py-3 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all border",
                    tasbeehMode === 'live' ? "bg-emerald-600 text-white border-emerald-600 shadow-lg" : "bg-white text-stone-400 border-stone-100"
                  )}
                 >
                   Live Counter
                 </button>
                 <button 
                  onClick={() => setTasbeehMode('manual')}
                  className={cn(
                    "py-3 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all border",
                    tasbeehMode === 'manual' ? "bg-emerald-600 text-white border-emerald-600 shadow-lg" : "bg-white text-stone-400 border-stone-100"
                  )}
                 >
                   Manual Log
                 </button>
              </div>

              {tasbeehMode === 'live' ? (
                <>
                  <div className="mb-10">
                     <div className="flex overflow-x-auto gap-2 no-scrollbar mb-4 pb-2">
                        {TASBIH_PHRASES.map(p => (
                          <button 
                            key={p}
                            onClick={() => onUpdateSpiritual({ tasbihPhrase: p })}
                            className={cn(
                              "px-5 py-2.5 rounded-xl text-[9px] font-black uppercase tracking-widest whitespace-nowrap transition-all border",
                              state.spiritual.tasbihPhrase === p 
                                ? "bg-emerald-600 text-white border-emerald-600 shadow-lg shadow-emerald-100/50" 
                                : "bg-white text-stone-400 border-stone-100 hover:border-emerald-100 hover:bg-emerald-50/10"
                            )}
                          >
                            {p}
                          </button>
                        ))}
                     </div>
                     
                     <div className="flex gap-2 mb-8">
                        <input 
                          value={customTasbih}
                          onChange={(e) => setCustomTasbih(e.target.value)}
                          placeholder="Add custom tasbih..."
                          className="flex-1 bg-white border border-stone-100 rounded-xl px-4 py-3 text-xs font-bold text-gray-900 outline-none focus:ring-2 focus:ring-emerald-500 transition-all placeholder:text-stone-300"
                        />
                        <button 
                          onClick={() => {
                             if(customTasbih.trim()) {
                                onUpdateSpiritual({ tasbihPhrase: customTasbih.trim() });
                                setCustomTasbih('');
                             }
                          }}
                          className="aspect-square bg-emerald-50 text-emerald-600 rounded-xl border border-emerald-100 flex items-center justify-center hover:bg-emerald-600 hover:text-white transition-all shadow-sm active:scale-95"
                        >
                           <Plus className="w-5 h-5" />
                        </button>
                     </div>
                     
                     <div className="text-center py-4">
                        <h3 className="text-3xl font-black text-gray-900 tracking-tighter mb-1">{state.spiritual.tasbihPhrase}</h3>
                        <div className="flex items-center justify-center gap-2">
                           <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                           <p className="text-[10px] font-black uppercase tracking-[0.2em] text-stone-400">Recording live</p>
                        </div>
                     </div>
                  </div>

                  <div className="text-center mb-10">
                     <div className="relative inline-block group">
                        <div className="absolute inset-0 bg-emerald-400/10 rounded-full blur-2xl opacity-0 group-hover:opacity-100 transition-opacity" />
                        <button 
                          onClick={() => onUpdateSpiritual({ tasbihCount: state.spiritual.tasbihCount + 1 })}
                          className="w-56 h-56 rounded-full bg-white shadow-[0_20px_50px_-15px_rgba(5,150,105,0.15)] flex flex-col items-center justify-center border-4 border-stone-50 active:scale-95 transition-all relative z-10 hover:shadow-[0_20px_60px_-10px_rgba(5,150,105,0.25)] hover:border-emerald-100"
                        >
                           <Fingerprint className="w-10 h-10 text-emerald-100 mb-3 group-hover:text-emerald-200 transition-colors" />
                           <span className="text-7xl font-black text-emerald-600 tracking-tighter leading-none mb-1">{state.spiritual.tasbihCount}</span>
                           <span className="text-[9px] font-black uppercase tracking-[0.3em] text-emerald-300">Total Count</span>
                        </button>
                     </div>
                  </div>

                  <div className="flex gap-3">
                     <button 
                      onClick={() => {
                        if(state.spiritual.tasbihCount > 0) {
                           onRecordTasbih(selectedDate, state.spiritual.tasbihPhrase, state.spiritual.tasbihCount);
                           onUpdateSpiritual({ tasbihCount: 0 });
                        }
                      }}
                      disabled={state.spiritual.tasbihCount === 0}
                      className={cn(
                        "flex-1 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all shadow-lg active:scale-[0.98]",
                        state.spiritual.tasbihCount > 0 
                          ? "bg-emerald-600 text-white shadow-emerald-200 hover:bg-emerald-700" 
                          : "bg-stone-50 text-stone-300 border border-stone-100 cursor-not-allowed shadow-none"
                      )}
                     >
                       Save to Daily Record
                     </button>
                  </div>
                </>
              ) : (
                <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                   <div className="space-y-4">
                      <div>
                         <label className="text-[10px] font-black uppercase tracking-widest text-stone-400 mb-2 block">Select Date</label>
                         <input 
                           type="date"
                           value={manualEntry.date}
                           onChange={(e) => setManualEntry(prev => ({ ...prev, date: e.target.value }))}
                           className="w-full bg-white border border-stone-100 rounded-xl px-4 py-3 text-xs font-bold text-gray-900 outline-none focus:ring-2 focus:ring-emerald-500"
                         />
                      </div>
                      
                      <div>
                         <label className="text-[10px] font-black uppercase tracking-widest text-stone-400 mb-2 block">Choose Tasbih</label>
                         <div className="flex flex-wrap gap-2">
                            {[...TASBIH_PHRASES, "Other"].map(p => (
                               <button 
                                 key={p}
                                 onClick={() => setManualEntry(prev => ({ ...prev, phrase: p === 'Other' ? '' : p }))}
                                 className={cn(
                                   "px-4 py-2 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all border",
                                   manualEntry.phrase === p || (p === 'Other' && !TASBIH_PHRASES.includes(manualEntry.phrase))
                                     ? "bg-emerald-500 text-white border-emerald-500" 
                                     : "bg-white text-stone-400 border-stone-100"
                                 )}
                               >
                                  {p}
                               </button>
                            ))}
                         </div>
                         {(!TASBIH_PHRASES.includes(manualEntry.phrase) || manualEntry.phrase === '') && (
                            <input 
                              placeholder="Enter custom phrase..."
                              value={manualEntry.phrase}
                              onChange={(e) => setManualEntry(prev => ({ ...prev, phrase: e.target.value }))}
                              className="w-full mt-3 bg-white border border-stone-100 rounded-xl px-4 py-3 text-xs font-bold text-gray-900 outline-none focus:ring-2 focus:ring-emerald-500"
                            />
                         )}
                      </div>

                      <div>
                         <label className="text-[10px] font-black uppercase tracking-widest text-stone-400 mb-2 block">Total Count</label>
                         <input 
                           type="number"
                           placeholder="0"
                           value={manualEntry.count || ''}
                           onChange={(e) => setManualEntry(prev => ({ ...prev, count: parseInt(e.target.value) || 0 }))}
                           className="w-full bg-white border border-stone-100 rounded-xl px-4 py-3 text-lg font-black text-emerald-600 outline-none focus:ring-2 focus:ring-emerald-500"
                         />
                      </div>
                   </div>

                   <button 
                    onClick={() => {
                       if(manualEntry.date && manualEntry.phrase && manualEntry.count > 0) {
                          onRecordTasbih(manualEntry.date, manualEntry.phrase, manualEntry.count);
                          setManualEntry({ date: new Date().toISOString().split('T')[0], phrase: 'SubhanAllah', count: 0 });
                          setTasbeehMode('live');
                       }
                    }}
                    disabled={!manualEntry.phrase || !manualEntry.count}
                    className={cn(
                       "w-full py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all shadow-lg active:scale-[0.98]",
                       manualEntry.phrase && manualEntry.count > 0
                         ? "bg-emerald-600 text-white shadow-emerald-200 hover:bg-emerald-700"
                         : "bg-stone-50 text-stone-300 border border-stone-100 cursor-not-allowed"
                    )}
                   >
                     Submit Manual Record
                   </button>
                </div>
              )}
           </div>

           {/* Tasbih Statistics Section */}
           <div className="bg-white border border-stone-100 rounded-[2.5rem] p-6 shadow-sm">
              <div className="flex items-center justify-between mb-8">
                 <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-indigo-50 text-indigo-600 rounded-lg flex items-center justify-center border border-indigo-100">
                       <TrendingUp className="w-4 h-4" />
                    </div>
                    <h4 className="text-sm font-black text-gray-900 uppercase tracking-tight">Tasbih Analytics</h4>
                 </div>
                 <div className="flex bg-gray-50/50 p-1 rounded-xl border border-gray-100">
                    {(['weekly', 'monthly', 'yearly'] as const).map(p => (
                       <button 
                        key={p}
                        onClick={() => setStatsPeriod(p)}
                        className={cn(
                           "px-3 py-1.5 rounded-lg text-[8px] font-black uppercase tracking-widest transition-all",
                           statsPeriod === p ? "bg-white text-indigo-600 shadow-sm border border-indigo-50" : "text-stone-400"
                        )}
                       >
                          {p}
                       </button>
                    ))}
                 </div>
              </div>

              <div className="space-y-6">
                 {(() => {
                    const logs = state.tasbihLogs || {};
                    const now = new Date();
                    const filteredLogs: Record<string, number> = {};
                    
                    Object.entries(logs).forEach(([dateStr, entries]) => {
                       const logDate = new Date(dateStr);
                       let include = false;
                       
                       if(statsPeriod === 'weekly') {
                          const diff = (now.getTime() - logDate.getTime()) / (1000 * 60 * 60 * 24);
                          if(diff <= 7) include = true;
                       } else if(statsPeriod === 'monthly') {
                          if(logDate.getMonth() === now.getMonth() && logDate.getFullYear() === now.getFullYear()) include = true;
                       } else {
                          if(logDate.getFullYear() === now.getFullYear()) include = true;
                       }
                       
                       if(include) {
                          Object.entries(entries).forEach(([phrase, count]) => {
                             filteredLogs[phrase] = (filteredLogs[phrase] || 0) + count;
                          });
                       }
                    });
                    
                    const entries = Object.entries(filteredLogs).sort((a, b) => b[1] - a[1]);
                    
                    if(entries.length === 0) {
                       return (
                          <div className="py-12 border-2 border-dashed border-stone-50 rounded-2xl flex flex-col items-center justify-center gap-3">
                             <div className="w-12 h-12 bg-stone-50 rounded-full flex items-center justify-center">
                                <TrendingUp className="w-5 h-5 text-stone-200" />
                             </div>
                             <p className="text-[10px] font-black uppercase tracking-widest text-stone-300">No data for this {statsPeriod.replace('ly', '')} period</p>
                          </div>
                       );
                    }
                    
                    const maxCount = Math.max(...entries.map(e => e[1]));
                    
                    return (
                       <div className="space-y-4">
                          {entries.map(([phrase, count]) => (
                             <div key={phrase} className="space-y-2">
                                <div className="flex items-center justify-between px-1">
                                   <span className="text-[10px] font-black text-gray-700 uppercase tracking-tight">{phrase}</span>
                                   <span className="text-xs font-black text-indigo-600 tracking-tighter">{count}</span>
                                </div>
                                <div className="h-2 bg-gray-50 rounded-full overflow-hidden border border-gray-100 shadow-inner">
                                   <div 
                                     className="h-full bg-gradient-to-r from-indigo-500 to-indigo-400 rounded-full shadow-[0_0_10px_rgba(99,102,241,0.2)] transition-all duration-1000"
                                     style={{ width: `${(count / maxCount) * 100}%` }}
                                   />
                                </div>
                             </div>
                          ))}
                       </div>
                    );
                 })()}
              </div>
           </div>

           {/* Daily Record Section */}
           <div className="bg-white border border-stone-100 rounded-[2.5rem] p-6 shadow-sm">
              <div className="flex items-center justify-between mb-6 px-1">
                 <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-amber-50 text-amber-600 rounded-lg flex items-center justify-center border border-amber-100">
                       <History className="w-4 h-4" />
                    </div>
                    <h4 className="text-sm font-black text-gray-900 uppercase tracking-tight">Today's Records</h4>
                 </div>
                 <span className="text-[10px] font-black text-stone-400">{new Date(selectedDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
              </div>
              
              <div className="space-y-2">
                 {(() => {
                    const logs = (state.tasbihLogs || {})[selectedDate] || {};
                    const entries = Object.entries(logs);
                    
                    if(entries.length === 0) {
                       return (
                          <div className="py-12 border-2 border-dashed border-stone-50 rounded-2xl flex flex-col items-center justify-center gap-3">
                             <div className="w-12 h-12 bg-stone-50 rounded-full flex items-center justify-center">
                                <Plus className="w-5 h-5 text-stone-200" />
                             </div>
                             <p className="text-[10px] font-black uppercase tracking-widest text-stone-300">No records today</p>
                          </div>
                       );
                    }
                    
                    return entries.map(([phrase, count]) => (
                       <div key={phrase} className="flex items-center justify-between p-4 bg-gray-50/50 rounded-2xl border border-stone-50 group hover:border-emerald-100 transition-all">
                          <div>
                             <h5 className="text-xs font-black text-gray-900 uppercase tracking-tight mb-0.5">{phrase}</h5>
                             <p className="text-[9px] font-bold text-stone-400 capitalize">Daily collection</p>
                          </div>
                          <div className="flex items-center gap-3">
                             <span className="text-lg font-black text-emerald-600 tracking-tighter">{count}</span>
                             <div className="w-6 h-6 bg-emerald-50 text-emerald-600 rounded-lg flex items-center justify-center border border-emerald-100">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                             </div>
                          </div>
                       </div>
                    ));
                 })()}
              </div>
           </div>
        </div>
      )}

       {view === 'quran' && (
        <div className="grid gap-6">
           <div className="bg-[#f0f4f1] border border-emerald-100 rounded-2xl p-8 shadow-sm">
              <div className="flex items-center gap-4 mb-8">
                 <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center text-emerald-600 shadow-sm border border-emerald-50">
                    <BookOpen className="w-7 h-7" />
                 </div>
                 <div>
                    <h3 className="text-xl font-bold text-emerald-950 leading-tight">Quran Progress</h3>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-emerald-600/60">Daily Recitation Tracker</p>
                 </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-8">
                 <div className="space-y-4">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-stone-400 pl-1">Last Surah</label>
                    <input 
                      value={state.spiritual.quranLastSurah}
                      onChange={(e) => onUpdateSpiritual({ quranLastSurah: e.target.value })}
                      placeholder="Surah name..."
                      className="w-full bg-white border border-stone-100 rounded-xl p-4 text-sm font-bold text-stone-900 outline-none focus:ring-2 focus:ring-emerald-500 transition-all font-mono"
                    />
                 </div>
                 <div className="space-y-4">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-stone-400 pl-1">Last Ayah</label>
                    <input 
                      type="number"
                      value={state.spiritual.quranLastAyah}
                      onChange={(e) => onUpdateSpiritual({ quranLastAyah: e.target.value })}
                      placeholder="Ayah #"
                      className="w-full bg-white border border-stone-100 rounded-xl p-4 text-sm font-bold text-stone-900 outline-none focus:ring-2 focus:ring-emerald-500 transition-all font-mono"
                    />
                 </div>
              </div>

              <div className="space-y-4">
                 <div className="flex items-center justify-between px-1">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-stone-400">Pages Read</label>
                    <span className="text-lg font-bold text-stone-900">{state.spiritual.quranPagesRead}</span>
                 </div>
                 <div className="flex gap-2">
                    <button 
                      onClick={() => onUpdateSpiritual({ quranPagesRead: Math.max(0, state.spiritual.quranPagesRead - 1) })}
                      className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-stone-400 hover:text-rose-500 transition-colors border border-stone-100"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => onUpdateSpiritual({ quranPagesRead: state.spiritual.quranPagesRead + 1 })}
                      className="flex-1 bg-emerald-600 text-white rounded-xl font-bold uppercase tracking-widest text-[10px] shadow-lg shadow-emerald-100 hover:bg-emerald-700 transition-all"
                    >
                      Add Page
                    </button>
                 </div>
              </div>
           </div>
        </div>
      )}

      {view === 'obligations' && (
        <div className="space-y-5">
          {!obligations.isConfigured ? (
            <div className="bg-[#faf9f6] border border-stone-100 rounded-2xl p-6 md:p-8 shadow-sm relative overflow-hidden">
               <div className="absolute top-0 left-0 w-full h-1 bg-indigo-500" />
               <div className="max-w-md mx-auto space-y-6">
                  <div className="text-center space-y-3">
                    <div className="w-14 h-14 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center mx-auto shadow-sm">
                       <ShieldCheck className="w-7 h-7" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-gray-900 mb-1">Obligation Calculator</h3>
                      <p className="text-gray-400 text-[11px] font-medium leading-relaxed max-w-xs mx-auto">
                        Estimate your lifetime Qaza (prayers, fasting, etc.) based on your age and what you've already offered.
                      </p>
                    </div>
                  </div>
                  
                  <form 
                    onSubmit={(e: any) => {
                      e.preventDefault();
                      const birth = e.target.birthDate.value;
                      const age = Number(e.target.pubertyAge.value);
                      const prayerPercent = setupPrayerPercent / 100;
                      const fastingPercent = setupFastingPercent / 100;
                      
                      const pubDate = new Date(birth);
                      pubDate.setFullYear(pubDate.getFullYear() + age);
                      const today = new Date();
                      const diffTime = Math.max(0, today.getTime() - pubDate.getTime());
                      
                      const totalDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                      const remainingPrayerDays = Math.max(0, Math.floor(totalDays * (1 - prayerPercent)));
                      const remainingFastingDays = Math.max(0, Math.floor((Math.ceil(totalDays / 365) * 30) * (1 - fastingPercent)));

                      onUpdateObligations({
                        birthDate: birth,
                        pubertyAge: age,
                        prayerQaza: { 
                          Fajr: remainingPrayerDays, 
                          Dhuhr: remainingPrayerDays, 
                          Asr: remainingPrayerDays, 
                          Maghrib: remainingPrayerDays, 
                          Isha: remainingPrayerDays 
                        },
                        fastingQaza: remainingFastingDays,
                        isConfigured: true,
                        lastCalculationDate: new Date().toISOString().split('T')[0],
                        alreadyOfferedPrayer: setupPrayerPercent,
                        alreadyOfferedFasting: setupFastingPercent,
                      });
                    }}
                    className="space-y-6"
                  >
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                         <label className="text-[10px] font-bold uppercase tracking-widest text-indigo-400 block px-1">Date of Birth</label>
                         <input required name="birthDate" type="date" className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 text-sm font-bold text-gray-900 outline-none focus:ring-2 focus:ring-indigo-500 transition-all font-mono" />
                      </div>
                      <div className="space-y-1.5">
                         <label className="text-[10px] font-bold uppercase tracking-widest text-indigo-400 block px-1">Puberty Age</label>
                         <input required name="pubertyAge" type="number" defaultValue={14} className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 text-sm font-bold text-gray-900 outline-none focus:ring-2 focus:ring-indigo-500 transition-all" />
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-3 bg-indigo-50/20 p-4 rounded-2xl border border-indigo-50">
                         <div className="flex justify-between items-center">
                            <label className="text-[9px] font-bold uppercase tracking-widest text-indigo-500">Prayers Offered</label>
                            <span className="px-2 py-0.5 bg-indigo-600 text-white rounded-lg text-[10px] font-bold">{setupPrayerPercent}%</span>
                         </div>
                         <input 
                          type="range" 
                          min="0" 
                          max="100" 
                          value={setupPrayerPercent}
                          onChange={(e) => setSetupPrayerPercent(Number(e.target.value))}
                          className="w-full h-1.5 bg-indigo-100 rounded-lg appearance-none cursor-pointer accent-indigo-600" 
                         />
                      </div>
                      <div className="space-y-3 bg-amber-50/20 p-4 rounded-2xl border border-amber-50">
                         <div className="flex justify-between items-center">
                            <label className="text-[9px] font-bold uppercase tracking-widest text-amber-500">Fasts Offered</label>
                            <span className="px-2 py-0.5 bg-amber-600 text-white rounded-lg text-[10px] font-bold">{setupFastingPercent}%</span>
                         </div>
                         <input 
                          type="range" 
                          min="0" 
                          max="100" 
                          value={setupFastingPercent}
                          onChange={(e) => setSetupFastingPercent(Number(e.target.value))}
                          className="w-full h-1.5 bg-amber-100 rounded-lg appearance-none cursor-pointer accent-amber-600" 
                         />
                      </div>
                    </div>

                    <button type="submit" className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-bold text-xs uppercase tracking-widest shadow-lg shadow-indigo-100 transition-all hover:bg-indigo-700 active:scale-[0.98]">
                      Calculate Lifeline
                    </button>
                  </form>
               </div>
            </div>
          ) : (
            <div className="space-y-5">
               {/* User Context - Light Theme */}
               <div className="bg-[#f0f2f5] border border-indigo-100 rounded-2xl p-6 shadow-sm relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-6 opacity-5 pointer-events-none group-hover:scale-110 transition-transform">
                     <CalendarIcon className="w-24 h-24" />
                  </div>
                  <div className="relative z-10 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                       <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600 border border-indigo-100 shadow-sm">
                          <CalendarIcon className="w-6 h-6" />
                       </div>
                       <div>
                          <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-indigo-400 mb-0.5">Life Journey Coverage</p>
                          <h4 className="text-lg font-bold tracking-tight text-gray-900">
                            {(() => {
                              const birth = new Date(obligations.birthDate);
                              const today = new Date();
                              const diffDays = Math.ceil((today.getTime() - birth.getTime()) / (1000 * 60 * 60 * 24));
                              const years = Math.floor(diffDays / 365);
                              return `${years} Years • ${diffDays.toLocaleString()} Days`;
                            })()}
                          </h4>
                       </div>
                    </div>
                    <button 
                      onClick={() => onUpdateObligations({ isConfigured: false })}
                      className="w-10 h-10 bg-indigo-50/50 hover:bg-rose-50 rounded-xl flex items-center justify-center text-indigo-300 hover:text-rose-500 transition-all border border-indigo-100"
                      title="Reset Calculator"
                    >
                       <RotateCcw className="w-4 h-4" />
                    </button>
                  </div>
               </div>

               {/* Summary Stats Cards - More Professional */}
               <div className="grid grid-cols-2 gap-4">
                  <div className="bg-[#faf9f6] border border-rose-100 p-5 rounded-2xl shadow-sm hover:border-rose-200 transition-colors">
                    <div className="flex items-center gap-2 mb-3">
                       <div className="w-8 h-8 bg-rose-50 text-rose-500 rounded-xl flex items-center justify-center">
                          <Flame className="w-4 h-4" />
                       </div>
                       <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Prayers Owed</p>
                    </div>
                    <p className="text-2xl font-bold text-gray-900 tracking-tight">
                      {Object.values(obligations.prayerQaza).reduce((a, b) => a + b, 0).toLocaleString()}
                    </p>
                  </div>
                  <div className="bg-[#faf9f6] border border-amber-100 p-5 rounded-2xl shadow-sm hover:border-amber-200 transition-colors">
                    <div className="flex items-center gap-2 mb-3">
                       <div className="w-8 h-8 bg-amber-50 text-amber-500 rounded-xl flex items-center justify-center">
                          <Zap className="w-4 h-4" />
                       </div>
                       <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Fasts Owed</p>
                    </div>
                    <div className="flex items-end justify-between">
                       <p className="text-2xl font-bold text-gray-900 tracking-tight">{obligations.fastingQaza}</p>
                       <div className="flex gap-1">
                          <button onClick={() => onUpdateObligations({ fastingQaza: Math.max(0, obligations.fastingQaza - 1) })} className="w-7 h-7 flex items-center justify-center bg-gray-50 rounded-lg text-rose-500 border border-gray-100 hover:bg-rose-50 transition-colors"><Minus className="w-3.5 h-3.5" /></button>
                          <button onClick={() => onUpdateObligations({ fastingQaza: obligations.fastingQaza + 1 })} className="w-7 h-7 flex items-center justify-center bg-gray-50 rounded-lg text-emerald-500 border border-gray-100 hover:bg-emerald-50 transition-colors"><Plus className="w-3.5 h-3.5" /></button>
                       </div>
                    </div>
                  </div>
               </div>

               {/* Zakat - Professional Emerald Card */}
               <div className="bg-white border border-emerald-100 p-6 rounded-[2rem] shadow-sm relative overflow-hidden group">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-4">
                       <div className="w-11 h-11 bg-emerald-600 text-white rounded-2xl flex items-center justify-center shadow-md">
                          <Scale className="w-5 h-5" />
                       </div>
                       <div>
                          <h4 className="text-base font-bold text-gray-900">Zakat Calculator</h4>
                          <p className="text-[9px] font-bold uppercase tracking-widest text-emerald-600">2.5% Annual Payment</p>
                       </div>
                    </div>
                  </div>
                  <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
                    <div className="flex-1 relative">
                      <input 
                        type="number"
                        placeholder="Current Savings"
                        value={obligations.zakatWealth || ''}
                        onChange={(e) => onUpdateObligations({ zakatWealth: Number(e.target.value) })}
                        className="w-full bg-emerald-50/30 border border-emerald-100 rounded-2xl p-4 pr-12 text-lg font-bold text-emerald-950 focus:ring-2 focus:ring-emerald-500 outline-none transition-all placeholder:text-emerald-200"
                      />
                      <div className="absolute right-4 top-1/2 -translate-y-1/2 flex flex-col gap-0.5">
                         <button onClick={() => onUpdateObligations({ zakatWealth: (obligations.zakatWealth || 0) + 1000 })} className="text-emerald-400 hover:text-emerald-600 transition-colors"><Plus className="w-3 h-3" /></button>
                         <button onClick={() => onUpdateObligations({ zakatWealth: Math.max(0, (obligations.zakatWealth || 0) - 1000) })} className="text-emerald-400 hover:text-rose-400 transition-colors"><Minus className="w-3 h-3" /></button>
                      </div>
                    </div>                   <div className="px-6 py-4 bg-emerald-600 text-white rounded-2xl shadow-lg shadow-emerald-100 text-center min-w-[140px]">
                       <p className="text-[8px] uppercase font-bold tracking-[0.2em] opacity-60 mb-0.5">Due Zakat</p>
                       <p className="text-lg font-bold">{formatCurrency(obligations.zakatWealth * 0.025, state.currency)}</p>
                    </div>
                  </div>
               </div>

               {/* Detailed Prayer Qaza List */}
               <div className="space-y-4">
                  <div className="flex items-center justify-between px-2">
                    <h3 className="text-[10px] uppercase font-bold tracking-[0.3em] text-stone-400">Prayers Breakdown</h3>
                    <div className="h-[1px] flex-1 bg-stone-100 ml-4" />
                  </div>
                  <div className="grid gap-3">
                     {[
                       { name: 'Fajr', color: 'bg-indigo-600', light: 'bg-indigo-50', text: 'text-indigo-600', icon: Sun },
                       { name: 'Dhuhr', color: 'bg-amber-500', light: 'bg-amber-50', text: 'text-amber-600', icon: Sun },
                       { name: 'Asr', color: 'bg-orange-500', light: 'bg-orange-50', text: 'text-orange-600', icon: Sun },
                       { name: 'Maghrib', color: 'bg-rose-500', light: 'bg-rose-50', text: 'text-rose-600', icon: Moon },
                       { name: 'Isha', color: 'bg-slate-700', light: 'bg-slate-50', text: 'text-slate-700', icon: Moon },
                     ].map((p) => {
                       const count = obligations.prayerQaza[p.name as PrayerName];
                       return (
                         <div key={p.name} className="bg-white border border-stone-100 rounded-2xl p-4 flex items-center justify-between group hover:border-stone-300 transition-all shadow-sm">
                            <div className="flex items-center gap-3">
                               <div className={cn("w-11 h-11 rounded-2xl flex items-center justify-center text-white shadow-sm", p.color)}>
                                  <p.icon className="w-5 h-5" />
                               </div>
                               <div>
                                  <p className="text-sm font-bold text-stone-900 uppercase tracking-tight">{p.name}</p>
                                  <p className="text-[10px] font-bold text-rose-500">{count.toLocaleString()} Days Owed</p>
                               </div>
                            </div>
                            
                            <div className="flex items-center gap-3">
                               <div className="flex gap-1.5 p-1 bg-stone-50 rounded-xl border border-stone-100">
                                  <button onClick={() => onUpdateObligations({ prayerQaza: { ...obligations.prayerQaza, [p.name as PrayerName]: count + 1 } })} className="w-8 h-8 flex items-center justify-center bg-white text-stone-400 hover:text-emerald-500 rounded-lg shadow-sm transition-colors border border-stone-100"><Plus className="w-3.5 h-3.5" /></button>
                                  <button onClick={() => onUpdateObligations({ prayerQaza: { ...obligations.prayerQaza, [p.name as PrayerName]: Math.max(0, count - 1) } })} className="w-8 h-8 flex items-center justify-center bg-white text-stone-400 hover:text-rose-500 rounded-lg shadow-sm transition-colors border border-stone-100"><Minus className="w-3.5 h-3.5" /></button>
                               </div>
                               <button 
                                onClick={() => onOfferQaza(p.name as PrayerName)}
                                className={cn("px-5 py-3 text-white rounded-xl text-[10px] font-bold uppercase tracking-widest shadow-md active:scale-95 transition-all text-center", p.color)}
                               >
                                  Offer 1 Day
                               </button>
                            </div>
                         </div>
                       );
                     })}
                  </div>
               </div>
            </div>
          )}
        </div>
      )}

      {view === 'history' && (
        <div className="space-y-6">
           <div className="bg-[#faf9f6] border border-stone-100 rounded-2xl p-8 text-center shadow-sm">
              <div className="w-16 h-16 bg-stone-50 text-stone-400 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-sm border border-stone-100">
                 <History className="w-8 h-8" />
              </div>
              <h3 className="text-2xl font-bold text-stone-950 mb-2">Past Records</h3>
              <p className="text-stone-400 text-xs font-bold uppercase tracking-widest mb-10">Last 7 Days Activity</p>
              
              <div className="space-y-3">
                 {Object.entries(state.prayers || {}).sort((a,b) => b[0].localeCompare(a[0])).slice(0, 7).map(([date, data]) => {
                   const completedCount = Object.values(data).filter(s => s !== 'Missed' && s !== 'None').length;
                   return (
                     <div key={date} className="flex items-center justify-between p-6 bg-white border border-stone-100 rounded-2xl hover:bg-stone-50 transition-colors">
                        <div>
                           <p className="text-sm font-bold text-stone-900">
                             {new Date(date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                           </p>
                           <p className="text-[9px] font-bold uppercase tracking-widest text-emerald-600 text-left">
                             {completedCount}/5 Prayers
                           </p>
                        </div>
                        <div className="flex gap-1.5">
                           {[1,2,3,4,5].map((i) => (
                             <div key={i} className={cn(
                               "w-3 h-3 rounded-full shadow-sm",
                               i <= completedCount ? "bg-emerald-600" : "bg-white border border-stone-200"
                             )} />
                           ))}
                        </div>
                     </div>
                   );
                 })}
                 {Object.keys(state.prayers || {}).length === 0 && (
                   <div className="py-12 border-2 border-dashed border-stone-100 rounded-2xl">
                      <p className="text-stone-300 font-bold text-[10px] uppercase tracking-widest">No history yet</p>
                   </div>
                 )}
              </div>
           </div>
        </div>
      )}

      {/* Motivational Quote - Bilingual Daily Reflection */}
      {(() => {
        const dayOfYear = Math.floor((new Date().getTime() - new Date(new Date().getFullYear(), 0, 0).getTime()) / (1000 * 60 * 60 * 24));
        const reflection = DAILY_REFLECTIONS[dayOfYear % DAILY_REFLECTIONS.length];
        
        return (
          <div className="bg-emerald-50/20 border border-emerald-100/50 p-8 rounded-[2rem] shadow-sm relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-8 opacity-[0.02] group-hover:scale-110 transition-transform">
              <Sparkles className="w-32 h-32 text-emerald-600" />
            </div>
            
            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-emerald-500 shadow-sm border border-emerald-50">
                  <Quote className="w-5 h-5 fill-current opacity-20" />
                </div>
                <p className="text-emerald-600/40 text-[9px] font-black uppercase tracking-[0.3em]">Daily Reflection</p>
              </div>

              <div className="space-y-6">
                <div>
                  <h4 className="text-lg md:text-xl font-bold leading-relaxed text-emerald-900/80 italic">
                    "{reflection.english}"
                  </h4>
                </div>
                
                <div className="flex items-center gap-4">
                  <div className="h-[1px] flex-1 bg-emerald-100/50" />
                  <div className="w-2 h-2 rounded-full bg-emerald-100" />
                  <div className="h-[1px] flex-1 bg-emerald-100/50" />
                </div>

                <div className="text-right">
                  <h4 className="text-xl md:text-2xl font-medium leading-[1.8] text-emerald-900/70 mb-1 font-['Jameel_Noori_Nastaleeq',_serif]" dir="rtl">
                    "{reflection.urdu}"
                  </h4>
                  <p className="text-[10px] font-black uppercase tracking-widest text-emerald-600/30">{reflection.source}</p>
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
