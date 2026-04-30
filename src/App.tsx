/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { Navigation, TabType } from './components/Navigation';
import { useGlobal } from './hooks/useGlobal';
import { DashboardView } from './components/DashboardView';
import { FinanceView } from './components/FinanceView';
import { ReligiousView } from './components/ReligiousView';
import { HabitView } from './components/HabitView';
import { TaskView } from './components/TaskView';
import { GoalView } from './components/GoalView';
import { NotesView } from './components/NotesView';
import { SettingsView } from './components/SettingsView';
import { Login } from './components/Login';
import { AnimatePresence, motion } from 'motion/react';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  const global = useGlobal();

  useEffect(() => {
    const session = sessionStorage.getItem('global_session');
    if (session) {
      setIsAuthenticated(true);
    }
  }, []);

  const handleLogin = (name: string) => {
    sessionStorage.setItem('global_session', 'active');
    setIsAuthenticated(true);
  };

  if (!isAuthenticated) {
    return <Login onLogin={handleLogin} />;
  }

  const renderView = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardView state={global.state} setAiInsight={global.setAiInsight} />;
      case 'finance':
        return (
          <FinanceView 
            state={global.state} 
            onAddIncome={global.addIncome} 
            onUpdateIncome={global.updateIncome}
            onAddExpense={global.addExpense} 
            onUpdateExpense={global.updateExpense}
            onDeleteIncome={(id) => global.deleteItem('income', id)} 
            onDeleteExpense={(id) => global.deleteItem('expenses', id)} 
            onAddDebt={global.addDebt}
            onUpdateDebt={global.updateDebt}
            onDeleteDebt={(id) => global.deleteItem('debts', id)}
          />
        );
      case 'spiritual':
        return (
          <ReligiousView 
            state={global.state} 
            onUpdatePrayer={global.updatePrayer} 
            onUpdateSpiritual={global.updateSpiritual} 
            onUpdateObligations={global.updateObligations}
            onOfferQaza={global.offerQaza}
            onUpdateExtraPrayers={global.updateExtraPrayers}
            onRecordTasbih={global.recordTasbih}
          />
        );
      case 'habits':
        return <HabitView state={global.state} onAddHabit={global.addHabit} onCheckHabit={global.checkHabit} onDeleteHabit={(id) => global.deleteItem('habits', id)} />;
      case 'tasks':
        return <TaskView state={global.state} onAddTask={global.addTask} onToggleTask={global.toggleTask} onDeleteTask={(id) => global.deleteItem('tasks', id)} />;
      case 'goals':
        return <GoalView state={global.state} onAddGoal={global.addGoal} onUpdateGoal={global.updateGoal} onDeleteGoal={(id) => global.deleteItem('goals', id)} />;
      case 'notes':
        return (
          <NotesView 
            state={global.state} 
            onAddNote={global.addNote} 
            onUpdateNote={global.updateNote} 
            onDeleteNote={(id) => global.deleteItem('notes', id)} 
          />
        );
      case 'settings':
        return <SettingsView state={global.state} exportData={global.exportData} importData={global.importData} setCurrency={global.setCurrency} />;
      default:
        return <DashboardView state={global.state} setAiInsight={global.setAiInsight} />;
    }
  };

  return (
    <div className="min-h-screen bg-[#FDFDFD] text-[#1A1A1A] flex flex-col md:flex-row overflow-hidden">
      <Navigation activeTab={activeTab} setActiveTab={setActiveTab} />
      
      <main className="flex-1 overflow-y-auto h-screen relative scroll-smooth bg-gray-50/30">
        <div className="max-w-5xl mx-auto px-4 py-6 md:px-12 md:py-12">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {renderView()}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
