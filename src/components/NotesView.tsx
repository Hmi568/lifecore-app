import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AppState, Note, NoteCategory } from '../types';
import { cn } from '../lib/utils';
import { Plus, StickyNote, Search, Trash2, X, Lightbulb, Compass, BookOpen, Clock, Filter, Pencil, Save } from 'lucide-react';

interface NotesViewProps {
  state: AppState;
  onAddNote: (note: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onUpdateNote: (id: string, updates: Partial<Note>) => void;
  onDeleteNote: (id: string) => void;
}

export function NotesView({ state, onAddNote, onUpdateNote, onDeleteNote }: NotesViewProps) {
  const [showAdd, setShowAdd] = useState(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<NoteCategory | 'All'>('All');

  const categories: { id: NoteCategory | 'All'; label: string; icon: any; color: string }[] = [
    { id: 'All', label: 'All Notes', icon: StickyNote, color: 'text-gray-500' },
    { id: 'Idea', label: 'Ideas', icon: Lightbulb, color: 'text-amber-500' },
    { id: 'Experience', label: 'Experience', icon: BookOpen, color: 'text-indigo-500' },
    { id: 'Observation', label: 'Observations', icon: Compass, color: 'text-emerald-500' },
    { id: 'General', label: 'General', icon: StickyNote, color: 'text-cyan-500' },
  ];

  const filteredNotes = (state.notes || []).filter(note => {
    const matchesSearch = note.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         note.content.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = activeCategory === 'All' || note.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  const getCategoryIcon = (category: NoteCategory) => {
    const cat = categories.find(c => c.id === category);
    return cat ? <cat.icon className="w-4 h-4" /> : null;
  };

  const getCategoryColor = (category: NoteCategory) => {
    const cat = categories.find(c => c.id === category);
    return cat ? cat.color : 'text-gray-500';
  };

  return (
    <div className="space-y-6 pb-24 md:pb-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-black tracking-tight text-cyan-950/80">Notes</h2>
          <p className="text-cyan-500/50 text-xs md:sm font-medium">Capture ideas, experiences & reflections.</p>
        </div>
        <button 
          onClick={() => setShowAdd(true)}
          className="bg-cyan-600 text-white p-3.5 rounded-2xl shadow-lg shadow-cyan-100 hover:bg-cyan-700 transition-all flex items-center justify-center gap-2 active:scale-95"
        >
          <Plus className="w-5 h-5" />
          <span className="text-xs font-bold uppercase tracking-widest px-1">New Note</span>
        </button>
      </header>

      <div className="flex flex-col gap-4">
        <div className="flex flex-col md:flex-row gap-4 items-center">
            <div className="relative flex-1 w-full">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-300" />
                <input 
                    type="text" 
                    placeholder="Search your thoughts..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-white border border-gray-100 rounded-2xl py-3 pl-11 pr-4 text-sm font-medium focus:ring-2 focus:ring-cyan-500/20 outline-none transition-all shadow-sm"
                />
            </div>
            <div className="flex overflow-x-auto gap-2 no-scrollbar w-full md:w-auto pb-1">
                {categories.map(cat => (
                    <button
                        key={cat.id}
                        onClick={() => setActiveCategory(cat.id)}
                        className={cn(
                            "flex items-center gap-2 px-4 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all whitespace-nowrap",
                            activeCategory === cat.id 
                                ? "bg-cyan-50 border-cyan-100 text-cyan-600 shadow-sm"
                                : "bg-white border-gray-100 text-gray-400 hover:bg-gray-50"
                        )}
                    >
                        <cat.icon className={cn("w-3.5 h-3.5", activeCategory === cat.id ? "text-cyan-500" : "text-gray-300")} />
                        {cat.label}
                    </button>
                ))}
            </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
            <AnimatePresence mode="popLayout">
                {filteredNotes.map(note => (
                    <motion.div
                        layout
                        key={note.id}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm hover:shadow-md transition-all group relative overflow-hidden"
                    >
                        <div className="absolute top-0 right-0 p-6 opacity-[0.03] group-hover:scale-110 transition-transform">
                            {getCategoryIcon(note.category)}
                        </div>
                        
                        <div className="flex items-center justify-between mb-4">
                            <div className={cn("px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest border flex items-center gap-1.5", 
                                note.category === 'Idea' ? 'bg-amber-50 border-amber-100 text-amber-600' :
                                note.category === 'Experience' ? 'bg-indigo-50 border-indigo-100 text-indigo-600' :
                                note.category === 'Observation' ? 'bg-emerald-50 border-emerald-100 text-emerald-600' :
                                'bg-cyan-50 border-cyan-100 text-cyan-600'
                            )}>
                                {getCategoryIcon(note.category)}
                                {note.category}
                            </div>
                            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button 
                                    onClick={() => setEditingNote(note)}
                                    className="p-1.5 text-gray-400 hover:text-cyan-600 transition-colors"
                                >
                                    <Pencil className="w-4 h-4" />
                                </button>
                                <button 
                                    onClick={() => onDeleteNote(note.id)}
                                    className="p-1.5 text-gray-400 hover:text-rose-500 transition-colors"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                        </div>

                        <h3 className="text-lg font-bold text-gray-900 mb-2 leading-tight">{note.title}</h3>
                        <p className="text-sm text-gray-500 line-clamp-3 mb-4 leading-relaxed">{note.content}</p>
                        
                        <div className="flex items-center gap-2 pt-2 border-t border-gray-50 mt-auto">
                            <Clock className="w-3 h-3 text-gray-300" />
                            <span className="text-[10px] font-bold text-gray-300 tracking-tight">
                                {new Date(note.updatedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                            </span>
                        </div>
                    </motion.div>
                ))}
            </AnimatePresence>

            {filteredNotes.length === 0 && (
                <div className="col-span-full py-20 bg-gray-50/50 rounded-[2.5rem] border-2 border-dashed border-gray-100 flex flex-col items-center justify-center gap-4">
                    <div className="w-16 h-16 bg-white rounded-3xl flex items-center justify-center shadow-sm">
                        <StickyNote className="w-8 h-8 text-cyan-200" />
                    </div>
                    <div className="text-center">
                        <p className="text-sm font-black text-gray-800 uppercase tracking-widest mb-1">Clear Mind</p>
                        <p className="text-xs font-medium text-gray-400">No notes found match your criteria.</p>
                    </div>
                </div>
            )}
        </div>
      </div>

      <AnimatePresence>
        {(showAdd || editingNote) && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
                <motion.div 
                    initial={{ scale: 0.95, opacity: 0, y: 20 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    exit={{ scale: 0.95, opacity: 0, y: 20 }}
                    className="bg-white rounded-[2rem] w-full max-w-lg p-8 shadow-2xl relative border border-gray-50"
                >
                    <button 
                        onClick={() => { setShowAdd(false); setEditingNote(null); }} 
                        className="absolute top-8 right-8 text-gray-300 hover:text-gray-950 transition-colors p-1"
                    >
                        <X className="w-6 h-6" />
                    </button>
                    
                    <div className="flex items-center gap-3 mb-8">
                        <div className="w-10 h-10 bg-cyan-50 text-cyan-600 rounded-xl flex items-center justify-center border border-cyan-100 shadow-sm">
                            <StickyNote className="w-5 h-5" />
                        </div>
                        <div>
                            <h2 className="text-xl font-black text-gray-900 tracking-tight">{editingNote ? 'Edit Reflection' : 'New Reflection'}</h2>
                            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-cyan-600/40">{editingNote ? 'Update your thought' : 'Capture your wisdom'}</p>
                        </div>
                    </div>

                    <form onSubmit={(e: any) => {
                        e.preventDefault();
                        const fd = new FormData(e.target);
                        const data = {
                            title: fd.get('title') as string,
                            content: fd.get('content') as string,
                            category: fd.get('category') as NoteCategory,
                        };

                        if(editingNote) {
                            onUpdateNote(editingNote.id, data);
                        } else {
                            onAddNote(data);
                        }
                        setShowAdd(false);
                        setEditingNote(null);
                    }} className="space-y-5">
                        <div className="space-y-1.5">
                            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 pl-1">Category</label>
                            <div className="flex flex-wrap gap-2">
                                {categories.filter(c => c.id !== 'All').map(cat => (
                                    <label key={cat.id} className="cursor-pointer">
                                        <input 
                                            type="radio" 
                                            name="category" 
                                            value={cat.id} 
                                            defaultChecked={editingNote?.category === cat.id || (!editingNote && cat.id === 'General')}
                                            className="sr-only peer"
                                        />
                                        <div className="px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest border border-gray-100 bg-gray-50/50 text-gray-400 peer-checked:bg-white peer-checked:border-cyan-100 peer-checked:text-cyan-600 peer-checked:shadow-sm transition-all flex items-center gap-2">
                                            <cat.icon className="w-3 h-3" />
                                            {cat.label}
                                        </div>
                                    </label>
                                ))}
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 pl-1">Title</label>
                            <input 
                                name="title" 
                                defaultValue={editingNote?.title}
                                required 
                                placeholder="A title for your thought..." 
                                className="w-full bg-gray-50/50 border border-gray-100 rounded-2xl p-4 text-sm font-bold text-gray-900 focus:ring-2 focus:ring-cyan-500/20 outline-none transition-all placeholder:text-gray-300" 
                            />
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 pl-1">Knowledge / Content</label>
                            <textarea 
                                name="content" 
                                defaultValue={editingNote?.content}
                                required 
                                rows={6} 
                                placeholder="Describe your experience or observation in detail..." 
                                className="w-full bg-gray-50/50 border border-gray-100 rounded-2xl p-4 text-sm font-medium text-gray-700 focus:ring-2 focus:ring-cyan-500/20 outline-none transition-all resize-none placeholder:text-gray-300"
                            />
                        </div>

                        <button 
                            type="submit" 
                            className="w-full bg-cyan-600 text-white py-4 rounded-2xl font-black text-[11px] uppercase tracking-[0.25em] shadow-lg shadow-cyan-100 hover:bg-cyan-700 hover:shadow-cyan-200 transition-all active:scale-[0.98] mt-4 flex items-center justify-center gap-2"
                        >
                            <Save className="w-4 h-4" />
                            {editingNote ? 'Save Updates' : 'Capture Forever'}
                        </button>
                    </form>
                </motion.div>
            </div>
        )}
      </AnimatePresence>
    </div>
  );
}
