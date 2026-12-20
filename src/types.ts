export type Priority = 'low' | 'medium' | 'high';

export interface DailyTodo {
  id: string;
  text: string;
  completed: boolean;
  priority: Priority;
  targetDate: string; // YYYY-MM-DD
  createdAt: string;
}

export type DayOfWeek =
  | 'monday'
  | 'tuesday'
  | 'wednesday'
  | 'thursday'
  | 'friday'
  | 'saturday'
  | 'sunday'
  | 'general';

export interface WeeklyTask {
  id: string;
  text: string;
  completed: boolean;
  day: DayOfWeek;
  createdAt: string;
}

export interface TrackerHistoryEntry {
  id: string;
  date: string; // YYYY-MM-DD
  note?: string;
  timestamp: number;
}

export interface LastDateTracker {
  id: string;
  title: string;
  lastDate: string; // YYYY-MM-DD
  frequencyDays?: number; // e.g., 3 or 4 days
  notes?: string;
  category?: string;
  createdAt: string;
  history: TrackerHistoryEntry[];
}

export type SectionTab = 'daily' | 'weekly' | 'tracker' | 'history';
export type ThemeMode = 'light' | 'dark';
