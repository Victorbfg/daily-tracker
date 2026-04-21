/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Plus, Trash2, Calendar, Target } from 'lucide-react';
import { Task, RecurrenceType } from '../lib/types';

interface TaskManagerProps {
  tasks: Task[];
  onAddTask: (task: Omit<Task, 'id' | 'createdAt'>) => void;
  onDeleteTask: (taskId: string) => void;
}

export const TaskManager: React.FC<TaskManagerProps> = ({
  tasks,
  onAddTask,
  onDeleteTask,
}) => {
  const [name, setName] = useState('');
  const [recurrence, setRecurrence] = useState<RecurrenceType>('daily');
  const [time, setTime] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      onAddTask({
        name: name.trim(),
        recurrence,
        suggestedTime: time || undefined,
      });
      setName('');
      setTime('');
      setRecurrence('daily');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-16 animate-in slide-in-from-bottom-4 duration-500 pb-20">
      <section className="space-y-8">
        <div className="flex items-center gap-3 border-l-2 border-primary pl-5">
          <span className="material-symbols-outlined text-primary">target</span>
          <h2 className="text-sm font-semibold text-on-surface uppercase tracking-widest leading-none">Define Protocol</h2>
        </div>
        
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-12 gap-6 bg-surface-container-low/40 p-8 border border-white/5 rounded-2xl shadow-2xl relative overflow-hidden">
          <div className="md:col-span-12 lg:col-span-5 space-y-2">
            <label className="text-[10px] uppercase tracking-widest text-on-surface-variant font-bold ml-1">Protocol Name</label>
            <input
              type="text"
              required
              className="w-full bg-black border border-white/10 rounded-xl px-4 py-3 focus:border-primary focus:ring-1 focus:ring-primary outline-none text-sm text-on-surface placeholder:text-on-surface-variant/30 transition-all font-['Inter']"
              placeholder="Ex: Morning Cold Plunge"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          
          <div className="md:col-span-6 lg:col-span-3 space-y-2">
            <label className="text-[10px] uppercase tracking-widest text-on-surface-variant font-bold ml-1">Recurrence</label>
            <div className="relative">
              <select
                className="w-full bg-black border border-white/10 rounded-xl px-4 py-3 focus:border-primary focus:ring-1 focus:ring-primary outline-none text-sm text-on-surface appearance-none cursor-pointer font-mono"
                value={recurrence}
                onChange={(e) => setRecurrence(e.target.value as RecurrenceType)}
              >
                <option value="daily">DAILY</option>
                <option value="weekdays">WEEKDAYS</option>
                <option value="weekends">WEEKENDS</option>
                <option value="mon-wed-fri">MON-WED-FRI</option>
              </select>
              <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-on-surface-variant">expand_more</span>
            </div>
          </div>

          <div className="md:col-span-6 lg:col-span-2 space-y-2">
            <label className="text-[10px] uppercase tracking-widest text-on-surface-variant font-bold ml-1">Window</label>
            <input
              type="time"
              className="w-full bg-black border border-white/10 rounded-xl px-4 py-3 focus:border-primary focus:ring-1 focus:ring-primary outline-none text-sm text-on-surface font-mono"
              value={time}
              onChange={(e) => setTime(e.target.value)}
            />
          </div>

          <div className="md:col-span-12 lg:col-span-2 flex items-end">
            <button
              type="submit"
              className="w-full bg-primary text-on-primary py-3 rounded-xl flex items-center justify-center gap-2 hover:bg-white active:scale-95 transition-all text-xs font-extrabold uppercase tracking-widest shadow-[0_10px_20px_rgba(194,193,255,0.1)]"
            >
              <span className="material-symbols-outlined text-sm font-bold">add</span>
              Commit
            </button>
          </div>
        </form>
      </section>

      <section className="space-y-8">
        <div className="flex items-center gap-3 border-l-2 border-white/10 pl-5 text-on-surface-variant">
          <span className="material-symbols-outlined text-sm">calendar_month</span>
          <h2 className="text-sm font-semibold uppercase tracking-widest">Active Protocols</h2>
        </div>

        {tasks.length === 0 ? (
          <div className="p-16 text-center border border-dashed border-white/5 rounded-2xl bg-white/[0.01]">
            <p className="text-[10px] uppercase tracking-[0.25em] text-on-surface-variant font-mono px-4">No active protocols detected in the vault.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {tasks.map((task) => (
              <div key={task.id} className="group relative liquid-glass p-6 rounded-2xl hover:border-primary/40 shadow-sm transition-all duration-300 hover:shadow-primary/[0.02]">
                <div className="flex justify-between items-start mb-6">
                  <div className="space-y-2">
                    <h3 className="font-bold text-on-surface text-lg leading-tight tracking-tight uppercase tracking-[-0.01em]">{task.name}</h3>
                    <div className="flex flex-wrap gap-2">
                       <span className="text-[9px] font-bold text-on-surface-variant uppercase tracking-widest bg-white/5 px-2.5 py-1 rounded-md border border-white/5">
                        {task.recurrence}
                      </span>
                      {task.suggestedTime && (
                        <span className="text-[9px] font-bold text-primary font-mono uppercase tracking-widest bg-primary/10 px-2.5 py-1 rounded-md border border-primary/10">
                          {task.suggestedTime}
                        </span>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={() => onDeleteTask(task.id)}
                    className="text-white/10 hover:text-error opacity-0 group-hover:opacity-100 transition-all p-2 bg-white/5 rounded-lg border border-white/5"
                  >
                    <span className="material-symbols-outlined text-sm">delete</span>
                  </button>
                </div>
                <div className="text-[9px] text-on-surface-variant/40 font-mono uppercase tracking-widest flex items-center gap-2">
                   <div className="w-1.5 h-1.5 rounded-full bg-primary/20" />
                   Initialized: {new Date(task.createdAt).toLocaleDateString()}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
