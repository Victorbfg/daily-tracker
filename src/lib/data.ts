/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { DisciplineData, Task, LogEntry, DailyLog } from './types';

const STORAGE_KEY = 'discipline_core_data';

export const DataStore = {
  load(): DisciplineData {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { tasks: [], logs: {} };
    }
    try {
      return JSON.parse(raw);
    } catch (e) {
      console.error('Failed to parse DisciplineCore data', e);
      return { tasks: [], logs: {} };
    }
  },

  save(data: DisciplineData) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  },

  addTask(task: Task) {
    const data = this.load();
    data.tasks.push(task);
    this.save(data);
  },

  deleteTask(taskId: string) {
    const data = this.load();
    data.tasks = data.tasks.filter(t => t.id !== taskId);
    // Optional: could clean up logs too, but keeping history is usually better
    this.save(data);
  },

  logTask(dateIso: string, taskId: string, entry: LogEntry) {
    const data = this.load();
    if (!data.logs[dateIso]) {
      data.logs[dateIso] = {};
    }
    data.logs[dateIso][taskId] = entry;
    this.save(data);
  }
};
