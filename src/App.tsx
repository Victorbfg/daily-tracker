/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { format } from 'date-fns';
import { LayoutDashboard, Settings, History as HistoryIcon, ShieldCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Task, DisciplineData, DailyLog } from './lib/types';
import { DataStore } from './lib/data';
import { DisciplineLogic } from './lib/logic';
import { Dashboard } from './components/Dashboard';
import { TaskManager } from './components/TaskManager';
import { History } from './components/History';
import { ReflectionModal } from './components/ReflectionModal';

type View = 'today' | 'manage' | 'history';

export default function App() {
  const [data, setData] = useState<DisciplineData>({ tasks: [], logs: {} });
  const [activeView, setActiveView] = useState<View>('today');
  const [isReflectionOpen, setIsReflectionOpen] = useState(false);
  const [pendingMissedTaskId, setPendingMissedTaskId] = useState<string | null>(null);

  // Load initial data
  useEffect(() => {
    setData(DataStore.load());
  }, []);

  const todayIso = format(new Date(), 'yyyy-MM-dd');
  
  const todayTasks = useMemo(() => {
    return DisciplineLogic.getTasksDueForDate(data.tasks, new Date());
  }, [data.tasks]);

  const todayLog = data.logs[todayIso] || {};

  const handleAddTask = (newTask: Omit<Task, 'id' | 'createdAt'>) => {
    const task: Task = {
      ...newTask,
      id: Math.random().toString(36).substring(2, 9),
      createdAt: Date.now(),
    };
    DataStore.addTask(task);
    setData(DataStore.load());
  };

  const handleDeleteTask = (taskId: string) => {
    DataStore.deleteTask(taskId);
    setData(DataStore.load());
  };

  const handleMarkDone = (taskId: string) => {
    DataStore.logTask(todayIso, taskId, {
      completed: true,
      timestamp: Date.now(),
    });
    setData(DataStore.load());
  };

  const handleMarkMissed = (taskId: string) => {
    setPendingMissedTaskId(taskId);
    setIsReflectionOpen(true);
  };

  const onSubmitReflection = (reflection: string) => {
    if (pendingMissedTaskId) {
      DataStore.logTask(todayIso, pendingMissedTaskId, {
        completed: false,
        reflection,
        timestamp: Date.now(),
      });
      setData(DataStore.load());
      setIsReflectionOpen(false);
      setPendingMissedTaskId(null);
    }
  };

  const pendingTaskName = useMemo(() => {
    return data.tasks.find(t => t.id === pendingMissedTaskId)?.name || '';
  }, [pendingMissedTaskId, data.tasks]);

  return (
    <div className="flex h-screen w-screen bg-bg text-on-surface selection:bg-primary/30 selection:text-white overflow-hidden font-['Inter']">
      {/* SideNavBar Shell */}
      <aside className="h-screen w-72 border-r border-white/5 flex flex-col p-6 space-y-8 bg-[#131313]/60 backdrop-blur-[30px] shadow-[0_8px_32px_rgba(0,0,0,0.1)] tracking-tight text-zinc-100 z-50 shrink-0">
        {/* Brand Header */}
        <div className="flex flex-col">
          <span className="text-lg font-bold tracking-[-0.02em] text-zinc-100">DisciplineCore</span>
          <span className="text-[10px] uppercase tracking-widest text-primary opacity-70">The Stoic Lens</span>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex-1 space-y-2">
          {[
            { id: 'today', icon: 'calendar_today', label: 'Today' },
            { id: 'manage', icon: 'edit_calendar', label: 'Manage Tasks' },
            { id: 'history', icon: 'analytics', label: 'History & Trends' },
          ].map((view) => (
            <button
              key={view.id}
              onClick={() => setActiveView(view.id as View)}
              className={`w-full flex items-center gap-3 px-4 py-3 cursor-pointer active:scale-95 transition-all duration-500 ease-out rounded-lg font-medium ${
                activeView === view.id 
                  ? 'text-primary bg-white/5 font-semibold' 
                  : 'text-zinc-500 hover:text-zinc-300 hover:bg-white/10'
              }`}
            >
              <span className="material-symbols-outlined text-xl" style={{ fontVariationSettings: activeView === view.id ? "'FILL' 1" : "'FILL' 0" }}>
                {view.icon}
              </span>
              <span>{view.label}</span>
            </button>
          ))}
        </nav>

        {/* Footer Actions */}
        <div className="space-y-2 border-t border-white/5 pt-6">
          <button className="w-full flex items-center gap-3 px-4 py-2 text-zinc-500 font-medium hover:text-zinc-300 transition-colors">
            <span className="material-symbols-outlined text-xl">fingerprint</span>
            <span className="text-sm">Privacy</span>
          </button>
          <button className="w-full flex items-center gap-3 px-4 py-2 text-zinc-500 font-medium hover:text-zinc-300 transition-colors">
            <span className="material-symbols-outlined text-xl">settings</span>
            <span className="text-sm">Settings</span>
          </button>
          
          <div className="mt-6 flex items-center gap-3 px-4 py-3 rounded-xl bg-surface-container-highest/40 border border-white/5">
            <div className="h-8 w-8 rounded-full overflow-hidden bg-primary-container/20 border border-primary/20">
              <img 
                className="h-full w-full object-cover grayscale opacity-80" 
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuAqBLZ2y4wAqY0DIF2WqdkK1b3uO6ssuLO5R72FtDdFVDy-ZpOeae1TSd0XnQ9GTBN8TIYefMmY-XbPzEaTkdP9eBRHNGVzl26Yjxq679EheVbhCOKQ1W46N05Vm2eluKm6HGHD_rSSWTPO_6Lri9eiRwRQiQMkeSaiyVHOE7A2Ddy7ErAIC46XWfXI31jd6y2XF2vP7XLDeLiQP4I2o1D7pZmua8SEEyHRZs3kXCdTTX_P7C6ZFlY1XdE0qwlEckIDZGbQ8IeYu9I" 
                alt="Stoic User Profile"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="flex flex-col text-left">
              <span className="text-xs font-semibold text-zinc-100">Marcus A.</span>
              <span className="text-[10px] text-zinc-500">Stoic Practitioner</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Canvas */}
      <main className="flex-1 h-screen overflow-y-auto relative refractive-glow">
        <header className="sticky top-0 w-full h-16 flex justify-end items-center px-8 bg-gradient-to-b from-black/20 to-transparent z-40">
          <div className="flex items-center gap-6">
            <button className="flex items-center gap-2 text-zinc-600 hover:text-zinc-300 cursor-pointer transition-opacity duration-300">
              <span className="material-symbols-outlined">notifications</span>
            </button>
            <button className="flex items-center gap-2 text-zinc-600 hover:text-zinc-300 cursor-pointer transition-opacity duration-300">
              <span className="material-symbols-outlined">account_circle</span>
            </button>
          </div>
        </header>

        <div className="max-w-7xl mx-auto px-8 pb-20 pt-4">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeView}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="w-full"
            >
              {activeView === 'today' && (
                <Dashboard
                  tasks={todayTasks}
                  todayLog={todayLog}
                  onMarkDone={handleMarkDone}
                  onMarkMissed={handleMarkMissed}
                  data={data}
                />
              )}
              {activeView === 'history' && (
                <History data={data} />
              )}
              {activeView === 'manage' && (
                <TaskManager
                  tasks={data.tasks}
                  onAddTask={handleAddTask}
                  onDeleteTask={handleDeleteTask}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Decorative Background Elements */}
        <div className="fixed top-[20%] right-[-10%] w-[500px] h-[500px] bg-primary-container/5 rounded-full blur-[120px] pointer-events-none -z-10"></div>
        <div className="fixed bottom-[10%] left-[-5%] w-[400px] h-[400px] bg-tertiary-container/5 rounded-full blur-[100px] pointer-events-none -z-10"></div>
      </main>

      <ReflectionModal
        isOpen={isReflectionOpen}
        onClose={() => {
          setIsReflectionOpen(false);
          setPendingMissedTaskId(null);
        }}
        taskName={pendingTaskName}
        onSubmit={onSubmitReflection}
      />
    </div>
  );
}
