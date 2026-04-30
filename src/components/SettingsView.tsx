import { AppState, CurrencyCode } from '../types';
import { Download, Upload, Shield, Info, ExternalLink, Trash2, Github, Calculator, RefreshCw, FileText, FileSpreadsheet } from 'lucide-react';
import { cn, formatCurrency } from '../lib/utils';
import { useState, useMemo } from 'react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

interface SettingsViewProps {
  state: AppState;
  exportData: () => void;
  importData: (json: string) => void;
  setCurrency: (currency: CurrencyCode) => void;
}

const EXCHANGE_RATES: Record<CurrencyCode, number> = {
  USD: 1,
  AED: 3.67,
  PKR: 278.5,
  INR: 83.3,
  EUR: 0.93,
  GBP: 0.79,
};

export function SettingsView({ state, exportData, importData, setCurrency }: SettingsViewProps) {
  const [calcAmount, setCalcAmount] = useState<string>('100');
  const [fromCurrency, setFromCurrency] = useState<CurrencyCode>('USD');
  const [toCurrency, setToCurrency] = useState<CurrencyCode>(state.currency);

  const convertedAmount = useMemo(() => {
    const amount = parseFloat(calcAmount);
    if(isNaN(amount)) return 0;
    // Base is USD
    const inUsd = amount / EXCHANGE_RATES[fromCurrency];
    return inUsd * EXCHANGE_RATES[toCurrency];
  }, [calcAmount, fromCurrency, toCurrency]);
  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const text = event.target?.result as string;
        importData(text);
      };
      reader.readAsText(file);
    }
  };

  const exportToCSV = () => {
    const financialData = [
      ...state.income.map(i => ({ ...i, type: 'Income' })),
      ...state.expenses.map(e => ({ ...e, type: 'Expense' }))
    ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    const headers = ['Date', 'Type', 'Amount', 'Source/Category', 'Payment Method', 'Notes'];
    const rows = financialData.map(entry => [
      entry.date,
      entry.type,
      entry.amount,
      'source' in entry ? entry.source : entry.category,
      entry.paymentMethod || 'Cash',
      entry.notes || ''
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `global_finance_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  const exportToPDF = () => {
    const doc = new jsPDF();
    const financialData = [
      ...state.income.map(i => ({ ...i, type: 'Income' })),
      ...state.expenses.map(e => ({ ...e, type: 'Expense' }))
    ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    doc.setFontSize(18);
    doc.text('Global Finance Report', 14, 22);
    doc.setFontSize(11);
    doc.setTextColor(100);
    doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 30);
    doc.text(`Currency: ${state.currency}`, 14, 35);

    const tableData = financialData.map(entry => [
      entry.date,
      entry.type,
      formatCurrency(entry.amount, state.currency),
      'source' in entry ? entry.source : entry.category,
      entry.paymentMethod || 'Cash',
      entry.notes || ''
    ]);

    autoTable(doc, {
      startY: 45,
      head: [['Date', 'Type', 'Amount', 'Category', 'Payment', 'Notes']],
      body: tableData,
      headStyles: { fillColor: [79, 70, 229] },
      alternateRowStyles: { fillColor: [249, 250, 251] },
      margin: { top: 45 },
    });

    doc.save(`global_report_${new Date().toISOString().split('T')[0]}.pdf`);
  };

  return (
    <div className="space-y-8 pb-20 md:pb-8">
      <header>
        <h1 className="text-2xl font-bold tracking-tight">Settings & Privacy</h1>
        <p className="text-gray-500">Your data stays on this device. Total privacy.</p>
      </header>

      <section className="space-y-4">
        <h3 className="font-bold flex items-center gap-2 px-1 text-[10px] uppercase tracking-widest text-gray-400">
           App Settings
        </h3>
        <div className="bg-indigo-50/30 border border-indigo-100 rounded-2xl p-6 shadow-sm overflow-hidden space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <p className="font-semibold text-indigo-900">Display Currency</p>
              <p className="text-xs text-indigo-400/80">Choose your preferred currency for display.</p>
            </div>
            <div className="flex flex-wrap gap-1 bg-white/50 p-1 rounded-xl border border-indigo-100">
               {(['PKR', 'AED', 'USD', 'INR', 'EUR', 'GBP'] as const).map(c => (
                 <button 
                  key={c}
                  onClick={() => setCurrency(c)}
                  className={cn(
                    "px-3 py-2 rounded-lg text-xs font-bold transition-all",
                    state.currency === c ? "bg-indigo-600 text-white shadow-md" : "text-indigo-400 hover:text-indigo-600"
                  )}
                 >
                   {c}
                 </button>
               ))}
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h3 className="text-[10px] uppercase font-bold tracking-widest text-gray-400 flex items-center gap-2 px-1">
          <Calculator className="w-4 h-4" /> Quick Converter
        </h3>
        <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm space-y-4">
           <div className="flex flex-col md:flex-row items-center gap-4">
              <div className="flex-1 w-full space-y-1">
                 <label className="text-[9px] font-bold text-gray-400 uppercase tracking-widest pl-1">Amount</label>
                 <div className="flex gap-2">
                    <input 
                      type="number" 
                      value={calcAmount} 
                      onChange={(e) => setCalcAmount(e.target.value)}
                      className="flex-1 bg-gray-50 border border-gray-100 rounded-xl p-3 text-sm font-bold focus:ring-1 focus:ring-indigo-500 outline-none" 
                    />
                    <select 
                      value={fromCurrency} 
                      onChange={(e) => setFromCurrency(e.target.value as CurrencyCode)}
                      className="bg-gray-50 border border-gray-100 rounded-xl px-4 py-2 text-xs font-bold focus:ring-1 focus:ring-indigo-500 outline-none"
                    >
                       {(Object.keys(EXCHANGE_RATES) as CurrencyCode[]).map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                 </div>
              </div>
              
              <div className="shrink-0 pt-4">
                 <div className="w-8 h-8 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center rotate-90 md:rotate-0">
                    <RefreshCw className="w-4 h-4" />
                 </div>
              </div>

              <div className="flex-1 w-full space-y-1">
                 <label className="text-[9px] font-bold text-gray-400 uppercase tracking-widest pl-1">To</label>
                 <div className="flex gap-2">
                    <div className="flex-1 bg-indigo-50/50 border border-indigo-100 rounded-xl p-3 text-sm font-bold text-indigo-900 flex items-center">
                       {formatCurrency(convertedAmount, toCurrency)}
                    </div>
                    <select 
                      value={toCurrency} 
                      onChange={(e) => setToCurrency(e.target.value as CurrencyCode)}
                      className="bg-gray-50 border border-gray-100 rounded-xl px-4 py-2 text-xs font-bold focus:ring-1 focus:ring-indigo-500 outline-none"
                    >
                       {(Object.keys(EXCHANGE_RATES) as CurrencyCode[]).map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                 </div>
              </div>
           </div>
           <p className="text-[9px] text-gray-400 text-center italic">*Rates are approximate and for quick conversational use.</p>
        </div>
      </section>

      <section className="space-y-4">
        <h3 className="text-[10px] uppercase font-bold tracking-widest text-gray-400 flex items-center gap-2 px-1">
          <Shield className="w-4 h-4" /> Data Management
        </h3>
        <div className="grid gap-3">
          <button 
            onClick={exportData}
            className="flex items-center justify-between p-6 bg-emerald-50/30 border border-emerald-100 rounded-3xl shadow-sm hover:shadow-md transition-all group"
          >
            <div className="flex items-center gap-4">
              <div className="p-3 bg-white rounded-2xl text-emerald-600 shadow-sm border border-emerald-100">
                <Download className="w-5 h-5" />
              </div>
              <div className="text-left">
                <p className="font-semibold text-emerald-900">Backup Data</p>
                <p className="text-xs text-emerald-600/60">Download your data as a JSON file.</p>
              </div>
            </div>
            <ExternalLink className="w-4 h-4 text-emerald-300 group-hover:text-emerald-600 transition-colors" />
          </button>

          <label className="flex items-center justify-between p-6 bg-amber-50/30 border border-amber-100 rounded-3xl shadow-sm hover:shadow-md transition-all group cursor-pointer">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-white rounded-2xl text-amber-600 shadow-sm border border-amber-100">
                <Upload className="w-5 h-5" />
              </div>
              <div className="text-left">
                <p className="font-semibold text-amber-900">Restore Data</p>
                <p className="text-xs text-amber-600/60">Upload a Global backup file.</p>
              </div>
            </div>
            <input type="file" accept=".json" onChange={handleFileImport} className="hidden" />
            <ExternalLink className="w-4 h-4 text-amber-300 group-hover:text-amber-600 transition-colors" />
          </label>

          <button 
            onClick={exportToCSV}
            className="flex items-center justify-between p-6 bg-blue-50/30 border border-blue-100 rounded-3xl shadow-sm hover:shadow-md transition-all group"
          >
            <div className="flex items-center gap-4">
              <div className="p-3 bg-white rounded-2xl text-blue-600 shadow-sm border border-blue-100">
                <FileSpreadsheet className="w-5 h-5" />
              </div>
              <div className="text-left">
                <p className="font-semibold text-blue-900">Export Finance (CSV)</p>
                <p className="text-xs text-blue-600/60">Download income & expenses as spreadsheet.</p>
              </div>
            </div>
            <ExternalLink className="w-4 h-4 text-blue-300 group-hover:text-blue-600 transition-colors" />
          </button>

          <button 
            onClick={exportToPDF}
            className="flex items-center justify-between p-6 bg-purple-50/30 border border-purple-100 rounded-3xl shadow-sm hover:shadow-md transition-all group"
          >
            <div className="flex items-center gap-4">
              <div className="p-3 bg-white rounded-2xl text-purple-600 shadow-sm border border-purple-100">
                <FileText className="w-5 h-5" />
              </div>
              <div className="text-left">
                <p className="font-semibold text-purple-900">Export Report (PDF)</p>
                <p className="text-xs text-purple-600/60">Generate a beautiful PDF financial report.</p>
              </div>
            </div>
            <ExternalLink className="w-4 h-4 text-purple-300 group-hover:text-purple-600 transition-colors" />
          </button>

          <button 
            onClick={() => {
              sessionStorage.removeItem('global_session');
              window.location.reload();
            }}
            className="flex items-center justify-between p-6 bg-rose-50/30 border border-rose-100 rounded-3xl shadow-sm hover:shadow-md transition-all group"
          >
            <div className="flex items-center gap-4">
              <div className="p-3 bg-white rounded-2xl text-rose-600 shadow-sm border border-rose-100">
                <Trash2 className="w-5 h-5" />
              </div>
              <div className="text-left">
                <p className="font-semibold text-rose-900">Log Out</p>
                <p className="text-xs text-rose-600/60">End your current session.</p>
              </div>
            </div>
            <ExternalLink className="w-4 h-4 text-rose-300 group-hover:text-rose-600 transition-colors" />
          </button>
        </div>
      </section>

      <section className="space-y-4">
        <h3 className="font-bold flex items-center gap-2 px-1">
          <Info className="w-4 h-4" /> About Global
        </h3>
        <div className="bg-gray-50 p-8 rounded-3xl space-y-6">
           <div>
             <h4 className="font-bold text-lg mb-2">Designed for Discipline</h4>
             <p className="text-sm text-gray-600 leading-relaxed">
               Global Dashboard is your private space to organize every aspect of your life—from money management to religious habits and long-term goals. 
               No cloud, no trackers, just you and your progress.
             </p>
           </div>
           
           <div className="grid grid-cols-2 gap-4">
              <div className="bg-white p-4 rounded-2xl border border-gray-200">
                 <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Version</p>
                 <p className="font-bold text-sm">1.0.0 (Beta)</p>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-gray-200">
                 <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Storage</p>
                 <p className="font-bold text-sm">LocalStorage</p>
              </div>
           </div>

           <div className="flex items-center gap-4 pt-4">
              <a 
                href="https://github.com" 
                target="_blank" 
                rel="noreferrer"
                className="flex items-center gap-2 text-sm font-bold text-gray-500 hover:text-black transition-colors"
              >
                <Github className="w-4 h-4" /> Source
              </a>
              <span className="text-gray-300">|</span>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em]">Build with Discipline</p>
           </div>
        </div>
      </section>
      
      <div className="pt-8 text-center">
         <button 
          onClick={() => {
            if (confirm('Are you sure? This will delete ALL your data forever.')) {
              localStorage.clear();
              window.location.reload();
            }
          }}
          className="text-red-500 text-xs font-bold uppercase tracking-widest hover:underline"
         >
           Reset All Application Data
         </button>
      </div>
    </div>
  );
}
