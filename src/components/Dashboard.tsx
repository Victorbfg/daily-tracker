/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { format } from 'date-fns';
import { Check, X, Clock, HelpCircle } from 'lucide-react';
import { Task, DailyLog } from '../lib/types';

import { DisciplineData } from '../lib/types';
import { DisciplineLogic } from '../lib/logic';

interface DashboardProps {
  tasks: Task[];
  todayLog: DailyLog;
  onMarkDone: (taskId: string) => void;
  onMarkMissed: (taskId: string) => void;
  data: DisciplineData;
}

export const Dashboard: React.FC<DashboardProps> = ({
  tasks,
  todayLog,
  onMarkDone,
  onMarkMissed,
  data,
}) => {
  const completedCount = tasks.filter(t => todayLog[t.id]?.completed).length;
  const missedCount = tasks.filter(t => todayLog[t.id] && !todayLog[t.id].completed).length;
  const pendingCount = tasks.length - completedCount - missedCount;
  const totalCount = tasks.length;
  
  const adherenceData = DisciplineLogic.calculateAdherence(data, 28);
  const avgAdherence = adherenceData.reduce((acc, curr) => acc + curr.percentage, 0) / adherenceData.length;
  const dailyAdherence = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <div className="space-y-12 animate-in fade-in duration-700">
      <header className="flex items-center justify-between gap-4 border-b border-white/5 pb-8">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tighter text-on-surface mb-2">Today's Log</h1>
          <p className="text-on-surface-variant font-medium tracking-tight flex items-center gap-2">
            <span className="material-symbols-outlined text-sm">event</span>
            {format(new Date(), 'EEEE, MMMM dd')}
          </p>
        </div>
        <div className="bg-surface-bright/10 backdrop-blur-xl border border-white/5 p-5 rounded-2xl min-w-[160px] text-right shadow-2xl">
          <span className="text-[10px] uppercase tracking-[0.2em] text-primary font-bold block mb-1">Daily Integrity</span>
          <span className="text-4xl font-extrabold tracking-tight text-primary">{dailyAdherence}%</span>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="bg-surface-container-low rounded-xl p-6 flex items-center gap-4 border border-white/5">
          <div className="h-10 w-10 rounded-lg bg-tertiary/10 flex items-center justify-center">
            <span className="material-symbols-outlined text-tertiary">check_circle</span>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-widest text-on-surface-variant">Completed</p>
            <p className="text-xl font-bold">{completedCount}</p>
          </div>
        </div>
        <div className="bg-surface-container-low rounded-xl p-6 flex items-center gap-4 border border-white/5">
          <div className="h-10 w-10 rounded-lg bg-error/10 flex items-center justify-center">
            <span className="material-symbols-outlined text-error">cancel</span>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-widest text-on-surface-variant">Missed</p>
            <p className="text-xl font-bold">{missedCount}</p>
          </div>
        </div>
        <div className="bg-surface-container-low rounded-xl p-6 flex items-center gap-4 border border-white/5">
          <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <span className="material-symbols-outlined text-primary">pending_actions</span>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-widest text-on-surface-variant">Awaiting</p>
            <p className="text-xl font-bold">{pendingCount}</p>
          </div>
        </div>
      </div>

      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <h3 className="text-sm font-bold uppercase tracking-[0.2em] text-on-surface-variant">Protocol Execution</h3>
          <div className="h-[1px] flex-1 bg-white/5"></div>
        </div>

        {tasks.length === 0 ? (
          <div className="p-20 text-center border border-dashed border-white/10 rounded-2xl bg-white/[0.01]">
            <span className="material-symbols-outlined text-4xl text-on-surface-variant/20 mb-4">clinical_notes</span>
            <p className="text-xs font-medium text-on-surface-variant uppercase tracking-widest">No active protocols for this window.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {tasks.map((task) => {
              const entry = todayLog[task.id];
              const isDone = entry?.completed;
              const isMissed = entry && !entry.completed;

              return (
                <div 
                  key={task.id} 
                  className={`group relative liquid-glass p-6 rounded-2xl transition-all duration-300 hover:bg-surface-bright/10 ${
                    isDone ? 'border-tertiary/20' : isMissed ? 'border-error/20' : 'border-white/5'
                  }`}
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="flex items-center gap-5">
                      <div className={`h-12 w-12 rounded-xl flex items-center justify-center border transition-colors ${
                        isDone ? 'bg-tertiary/10 border-tertiary/20' : 
                        isMissed ? 'bg-error/10 border-error/20' : 
                        'bg-white/5 border-white/10'
                      }`}>
                        <span className={`material-symbols-outlined ${
                          isDone ? 'text-tertiary' : 
                          isMissed ? 'text-error' : 
                          'text-on-surface-variant'
                        }`}>
                          {isDone ? 'check_circle' : isMissed ? 'error' : 'radio_button_unchecked'}
                        </span>
                      </div>
                      <div className="space-y-1">
                        <h4 className={`text-lg font-bold tracking-tight uppercase ${isDone ? 'text-tertiary/60 line-through' : 'text-on-surface'}`}>
                          {task.name}
                        </h4>
                        <div className="flex gap-3 items-center">
                          <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest flex items-center gap-1">
                            <span className="material-symbols-outlined text-[12px]">replay</span>
                            {task.recurrence}
                          </span>
                          {task.suggestedTime && (
                            <span className="text-[10px] font-bold text-primary uppercase tracking-widest flex items-center gap-1">
                              <span className="material-symbols-outlined text-[12px]">schedule</span>
                              {task.suggestedTime}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-3">
                      {!entry ? (
                        <>
                          <button
                            onClick={() => onMarkDone(task.id)}
                            className="flex-1 md:flex-none px-6 py-2.5 bg-tertiary/10 text-tertiary border border-tertiary/20 rounded-lg text-xs font-bold uppercase tracking-widest hover:bg-tertiary hover:text-black transition-all active:scale-95 flex items-center gap-2"
                          >
                            <span className="material-symbols-outlined text-sm">done</span>
                            Affirm
                          </button>
                          <button
                            onClick={() => onMarkMissed(task.id)}
                            className="flex-1 md:flex-none px-6 py-2.5 bg-error/10 text-error border border-error/20 rounded-lg text-xs font-bold uppercase tracking-widest hover:bg-error hover:text-black transition-all active:scale-95 flex items-center gap-2"
                          >
                            <span className="material-symbols-outlined text-sm">close</span>
                            Deflect
                          </button>
                        </>
                      ) : (
                        <div className={`px-4 py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest border border-current opacity-40`}>
                          {isDone ? 'Verified' : 'Log Archived'}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
