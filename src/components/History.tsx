/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { format, parseISO, differenceInDays } from 'date-fns';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
} from 'recharts';
import { DisciplineData } from '../lib/types';
import { DisciplineLogic } from '../lib/logic';
import { History as HistoryIcon, TrendingUp, Info } from 'lucide-react';

interface HistoryProps {
  data: DisciplineData;
}

export const History: React.FC<HistoryProps> = ({ data }) => {
  const adherenceData = DisciplineLogic.calculateAdherence(data, 28);
  const averageAdherence = Math.round(
    adherenceData.reduce((acc, curr) => acc + curr.percentage, 0) / adherenceData.length
  );

  // Calculate secondary metrics
  const last28DaysLogs = Object.entries(data.logs)
    .filter(([date]) => differenceInDays(new Date(), parseISO(date)) <= 28);
  
  const completedTasksCount = last28DaysLogs.reduce((acc, [_, log]) => {
    return acc + Object.values(log).filter(e => e.completed).length;
  }, 0);

  const missedTasksCount = last28DaysLogs.reduce((acc, [_, log]) => {
    return acc + Object.values(log).filter(e => !e.completed).length;
  }, 0);

  return (
    <div className="space-y-12 animate-in fade-in duration-700">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-6">
        <div className="space-y-1">
          <h1 className="text-4xl font-extrabold tracking-tighter text-on-surface">History & Trends</h1>
          <p className="text-on-surface-variant font-medium tracking-tight">Objective analysis of your last 28 days.</p>
        </div>
        <button 
          onClick={() => {
            const csvContent = "data:text/csv;charset=utf-8," 
              + "Date,Task,Status,Reflection\n"
              + Object.entries(data.logs).map(([date, log]) => 
                  Object.entries(log).map(([taskId, entry]) => 
                    `${date},${data.tasks.find(t => t.id === taskId)?.name},${entry.completed ? 'Done' : 'Missed'},"${entry.reflection || ''}"`
                  ).join("\n")
                ).join("\n");
            const encodedUri = encodeURI(csvContent);
            const link = document.createElement("a");
            link.setAttribute("href", encodedUri);
            link.setAttribute("download", `discipline_audit_${new Date().toISOString().split('T')[0]}.csv`);
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
          }}
          className="flex items-center gap-2 px-6 py-2.5 bg-surface-bright/20 backdrop-blur-xl hover:bg-surface-bright/30 transition-all rounded-md text-sm font-semibold tracking-tight border border-white/5 active:scale-95 text-white"
        >
          <span className="material-symbols-outlined text-sm">download</span>
          Export to CSV
        </button>
      </div>

      {/* Bento Data Grid */}
      <div className="grid grid-cols-12 gap-6 mb-16">
        {/* Adherence Large Display */}
        <div className="col-span-12 lg:col-span-5 liquid-glass rounded-xl p-8 flex flex-col justify-between min-h-[340px]">
          <div className="space-y-1">
            <span className="text-[10px] uppercase tracking-[0.2em] text-primary font-bold">28-Day Adherence</span>
            <h2 className="text-7xl font-extrabold tracking-[-0.04em] text-on-surface">
              {averageAdherence}<span className="text-3xl font-medium opacity-50">%</span>
            </h2>
          </div>
          <div className="space-y-6">
            <div className="h-2 w-full bg-surface-container-highest rounded-full overflow-hidden relative">
              <div 
                className="absolute inset-y-0 left-0 bg-gradient-to-r from-primary-container to-primary rounded-full shadow-[0_0_15px_rgba(194,193,255,0.3)] transition-all duration-1000 ease-out" 
                style={{ width: `${averageAdherence}%` }}
              ></div>
            </div>
            <div className="flex justify-between items-center text-xs font-medium text-on-surface-variant tracking-tight">
              <div className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-tertiary"></span>
                <span>Calculated Focus State</span>
              </div>
              <span>Goal: 90%</span>
            </div>
          </div>
        </div>

        {/* Adherence Trend Chart */}
        <div className="col-span-12 lg:col-span-7 liquid-glass rounded-xl p-8 min-h-[340px] flex flex-col">
          <div className="flex justify-between items-start mb-8">
            <div className="space-y-1">
              <span className="text-[10px] uppercase tracking-[0.2em] text-on-surface-variant font-bold">Consistency Trend</span>
              <h3 className="text-xl font-bold text-on-surface tracking-tight">Focus Volatility</h3>
            </div>
          </div>
          
          <div className="flex-1 w-full min-h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={adherenceData}>
                <defs>
                  <linearGradient id="colorPercentage" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--color-primary)" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="var(--color-primary)" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.03)" />
                <XAxis dataKey="date" hide />
                <YAxis hide domain={[0, 100]} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#131313', 
                    border: '1px solid rgba(255,255,255,0.1)',
                    fontSize: '10px',
                    borderRadius: '12px'
                  }}
                  itemStyle={{ color: '#c2c1ff' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="percentage" 
                  stroke="var(--color-primary)" 
                  strokeWidth={2}
                  fillOpacity={1} 
                  fill="url(#colorPercentage)" 
                  animationDuration={2000}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="w-full flex justify-between pt-4 text-[9px] font-bold tracking-[0.1em] text-outline uppercase opacity-50">
            <span>28 Days Ago</span>
            <span>14 Days Ago</span>
            <span>Present</span>
          </div>
        </div>

        {/* Secondary Metrics */}
        <div className="col-span-12 md:col-span-4 bg-surface-container-low rounded-xl p-6 flex items-center gap-5 border border-white/5">
          <div className="h-12 w-12 rounded-lg bg-tertiary/10 flex items-center justify-center">
            <span className="material-symbols-outlined text-tertiary">task_alt</span>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-widest text-on-surface-variant">Completed Tasks</p>
            <p className="text-2xl font-bold">{completedTasksCount}</p>
          </div>
        </div>
        <div className="col-span-12 md:col-span-4 bg-surface-container-low rounded-xl p-6 flex items-center gap-5 border border-white/5">
          <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
            <span className="material-symbols-outlined text-primary">schedule</span>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-widest text-on-surface-variant">Adherence Nodes</p>
            <p className="text-2xl font-bold">{adherenceData.length}</p>
          </div>
        </div>
        <div className="col-span-12 md:col-span-4 bg-surface-container-low rounded-xl p-6 flex items-center gap-5 border border-white/5">
          <div className="h-12 w-12 rounded-lg bg-error/10 flex items-center justify-center">
            <span className="material-symbols-outlined text-error">priority_high</span>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-widest text-on-surface-variant">Missed Nodes</p>
            <p className="text-2xl font-bold">{missedTasksCount}</p>
          </div>
        </div>
      </div>

      {/* Chronological Log Section */}
      <div className="space-y-8">
        <div className="flex items-center gap-4">
          <h2 className="text-2xl font-bold tracking-tight text-white">Chronological Log</h2>
          <div className="h-[1px] flex-1 bg-white/5"></div>
        </div>

        <div className="space-y-4">
          {Object.entries(data.logs)
            .sort((a, b) => b[0].localeCompare(a[0]))
            .slice(0, 15)
            .map(([date, log]) => {
              const missions = Object.entries(log);
              const completedCount = missions.filter(([_, e]) => e.completed).length;
              const totalCount = missions.length;
              const dailyAdherence = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
              const isPerfect = dailyAdherence === 100;
              const isLow = dailyAdherence < 50;

              return (
                <div 
                  key={date} 
                  className={`group grid grid-cols-12 gap-6 p-6 rounded-xl transition-all duration-300 hover:bg-surface-container-high/40 bg-surface-container-low/40 border-l-2 ${
                    isPerfect ? 'border-tertiary/40' : isLow ? 'border-error/40' : 'border-primary/40'
                  }`}
                >
                  <div className="col-span-12 md:col-span-2 flex flex-col justify-center">
                    <span className="text-xs font-bold text-on-surface-variant uppercase tracking-widest">
                      {format(parseISO(date), 'MMM dd, yyyy')}
                    </span>
                    <span className="text-lg font-bold text-on-surface">{format(parseISO(date), 'EEEE')}</span>
                  </div>
                  
                  <div className="col-span-12 md:col-span-6 flex flex-col justify-center gap-2">
                    <div className="flex flex-wrap gap-2">
                      {missions.map(([taskId, entry]) => {
                        const taskName = data.tasks.find(t => t.id === taskId)?.name || 'Unknown Task';
                        return (
                          <span 
                            key={taskId}
                            className={`px-3 py-1 text-[10px] font-bold uppercase rounded-full border ${
                              entry.completed 
                                ? 'bg-tertiary/10 text-tertiary border-tertiary/20' 
                                : 'bg-error/10 text-error border-error/20'
                            }`}
                          >
                            {taskName} {!entry.completed && '(Missed)'}
                          </span>
                        );
                      })}
                    </div>
                    {missions.some(([_, e]) => e.reflection) && (
                      <div className="mt-2 space-y-2">
                        {missions.filter(([_, e]) => e.reflection).map(([taskId, entry]) => (
                          <p key={taskId} className="text-xs italic text-on-surface-variant mt-2 border-l border-white/10 pl-4 py-1">
                            "{entry.reflection}"
                          </p>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="col-span-12 md:col-span-4 flex items-center justify-end gap-6">
                    <div className="text-right">
                      <p className={`text-xs font-bold uppercase ${isPerfect ? 'text-tertiary' : isLow ? 'text-error' : 'text-primary'}`}>
                        {dailyAdherence}% Adherence
                      </p>
                      <p className="text-[10px] text-on-surface-variant">
                        {isPerfect ? 'Optimal Performance' : isLow ? 'External Friction' : 'Calculated Omission'}
                      </p>
                    </div>
                    <span className={`material-symbols-outlined ${isPerfect ? 'text-tertiary' : isLow ? 'text-error' : 'text-primary'}`} style={{ fontVariationSettings: "'FILL' 1" }}>
                      {isPerfect ? 'check_circle' : isLow ? 'warning' : 'data_exploration'}
                    </span>
                  </div>
                </div>
              );
            })}
        </div>
        
        <div className="flex justify-center pt-8">
          <button className="px-8 py-3 text-[10px] uppercase tracking-[0.2em] font-bold text-muted border border-white/5 rounded-full hover:bg-white/5 transition-all">
            Load Prior History
          </button>
        </div>
      </div>
    </div>
  );
};
