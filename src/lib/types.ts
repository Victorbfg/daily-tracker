/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type RecurrenceType = 'daily' | 'weekdays' | 'weekends' | 'mon-wed-fri' | 'custom';

export interface Task {
  id: string;
  name: string;
  recurrence: RecurrenceType;
  customDays?: number[]; // 0-6 (Sunday-Saturday) if custom
  suggestedTime?: string; // "HH:mm"
  createdAt: number;
}

export interface LogEntry {
  completed: boolean;
  reflection?: string;
  timestamp: number;
}

export interface DailyLog {
  [taskId: string]: LogEntry;
}

export interface DisciplineData {
  tasks: Task[];
  logs: {
    [dateIso: string]: DailyLog; // e.g., "2026-04-21"
  };
}
