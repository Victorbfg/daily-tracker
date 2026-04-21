/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { format, isSameDay, getDay, subDays, eachDayOfInterval, parseISO } from 'date-fns';
import { Task, DisciplineData, RecurrenceType } from './types';

export const DisciplineLogic = {
  isTaskDueOnDate(task: Task, date: Date): boolean {
    const dayOfWeek = getDay(date); // 0 (Sun) to 6 (Sat)
    
    switch (task.recurrence) {
      case 'daily':
        return true;
      case 'weekdays':
        return dayOfWeek >= 1 && dayOfWeek <= 5;
      case 'weekends':
        return dayOfWeek === 0 || dayOfWeek === 6;
      case 'mon-wed-fri':
        return [1, 3, 5].includes(dayOfWeek);
      case 'custom':
        return task.customDays?.includes(dayOfWeek) ?? false;
      default:
        return false;
    }
  },

  getTasksDueForDate(tasks: Task[], date: Date): Task[] {
    return tasks.filter(task => this.isTaskDueOnDate(task, date));
  },

  calculateAdherence(data: DisciplineData, days: number = 28): { date: string, percentage: number }[] {
    const today = new Date();
    const interval = eachDayOfInterval({
      start: subDays(today, days - 1),
      end: today,
    });

    return interval.map(date => {
      const dateIso = format(date, 'yyyy-MM-dd');
      const dueTasks = this.getTasksDueForDate(data.tasks, date);
      
      if (dueTasks.length === 0) {
        return { date: dateIso, percentage: 100 }; // No tasks due, technically perfect adherence
      }

      const log = data.logs[dateIso] || {};
      const completedCount = dueTasks.filter(task => log[task.id]?.completed).length;
      
      return {
        date: dateIso,
        percentage: Math.round((completedCount / dueTasks.length) * 100),
      };
    });
  }
};
