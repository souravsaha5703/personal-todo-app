import type { DailyTodo, WeeklyTask, LastDateTracker, ThemeMode, SectionTab } from '../types';
import { getTodayString, getTomorrowString, getDayAfterTomorrowString } from './dateUtils';

const KEYS = {
  DAILY: 'allinone_daily_todos',
  WEEKLY: 'allinone_weekly_todos',
  TRACKERS: 'allinone_trackers',
  THEME: 'allinone_theme',
  TAB: 'allinone_active_tab',
};

// Compute dates relative to today for realistic seed data
function getPastDate(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

const DEFAULT_DAILY_TODOS: DailyTodo[] = [
  {
    id: 'd1',
    text: 'Inspect house water pump & tank level',
    completed: false,
    priority: 'high',
    targetDate: getTodayString(),
    createdAt: new Date().toISOString(),
  },
  {
    id: 'd2',
    text: 'Review daily priorities & work items',
    completed: true,
    priority: 'medium',
    targetDate: getTodayString(),
    createdAt: new Date().toISOString(),
  },
  {
    id: 'd3',
    text: 'Evening 30-minute walk',
    completed: false,
    priority: 'low',
    targetDate: getTodayString(),
    createdAt: new Date().toISOString(),
  },
  {
    id: 'd4',
    text: 'Pay water & electricity utility bill',
    completed: false,
    priority: 'medium',
    targetDate: getTomorrowString(),
    createdAt: new Date().toISOString(),
  },
  {
    id: 'd5',
    text: 'Clean air conditioning filter mesh',
    completed: false,
    priority: 'high',
    targetDate: getDayAfterTomorrowString(),
    createdAt: new Date().toISOString(),
  },
];

const DEFAULT_WEEKLY_TASKS: WeeklyTask[] = [
  {
    id: 'w1',
    text: 'Plan schedule and weekly review',
    completed: true,
    day: 'monday',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'w2',
    text: 'Check inverter / backup battery water level',
    completed: false,
    day: 'wednesday',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'w3',
    text: 'Grocery shopping & restock essentials',
    completed: false,
    day: 'saturday',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'w4',
    text: 'House cleaning & laundry',
    completed: false,
    day: 'sunday',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'w5',
    text: 'Review monthly utility bills',
    completed: false,
    day: 'general',
    createdAt: new Date().toISOString(),
  },
];

const DEFAULT_TRACKERS: LastDateTracker[] = [
  {
    id: 't1',
    title: 'House Water Pump',
    lastDate: getPastDate(2),
    frequencyDays: 3,
    notes: 'Run for 20-25 mins to refill overhead tank',
    category: 'Home Care',
    createdAt: new Date().toISOString(),
    history: [
      {
        id: 'h1',
        date: getPastDate(5),
        note: 'Ran 25 mins',
        timestamp: Date.now() - 5 * 86400000,
      },
      {
        id: 'h2',
        date: getPastDate(2),
        note: 'Tank full',
        timestamp: Date.now() - 2 * 86400000,
      },
    ],
  },
  {
    id: 't2',
    title: 'Water Purifier Filter Clean',
    lastDate: getPastDate(12),
    frequencyDays: 14,
    notes: 'Wash sediment candle filter with fresh water',
    category: 'Maintenance',
    createdAt: new Date().toISOString(),
    history: [
      {
        id: 'h3',
        date: getPastDate(12),
        note: 'Cleaned sediment candle',
        timestamp: Date.now() - 12 * 86400000,
      },
    ],
  },
  {
    id: 't3',
    title: 'Balcony & Indoor Plants',
    lastDate: getPastDate(1),
    frequencyDays: 2,
    notes: 'Check soil moisture first',
    category: 'Gardening',
    createdAt: new Date().toISOString(),
    history: [
      {
        id: 'h4',
        date: getPastDate(3),
        note: 'Regular watering',
        timestamp: Date.now() - 3 * 86400000,
      },
      {
        id: 'h5',
        date: getPastDate(1),
        note: 'Added compost & water',
        timestamp: Date.now() - 1 * 86400000,
      },
    ],
  },
];

export function getStoredDailyTodos(): DailyTodo[] {
  try {
    const raw = localStorage.getItem(KEYS.DAILY);
    if (!raw) {
      saveStoredDailyTodos(DEFAULT_DAILY_TODOS);
      return DEFAULT_DAILY_TODOS;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return DEFAULT_DAILY_TODOS;
    // Backfill targetDate if older items lack it
    return parsed.map((item: any) => ({
      ...item,
      targetDate: item.targetDate || (item.dueDate ? item.dueDate : getTodayString()),
    }));
  } catch {
    return DEFAULT_DAILY_TODOS;
  }
}

export function saveStoredDailyTodos(todos: DailyTodo[]): void {
  try {
    localStorage.setItem(KEYS.DAILY, JSON.stringify(todos));
  } catch (err) {
    console.error('Failed to save daily todos', err);
  }
}

export function getStoredWeeklyTasks(): WeeklyTask[] {
  try {
    const raw = localStorage.getItem(KEYS.WEEKLY);
    if (!raw) {
      saveStoredWeeklyTasks(DEFAULT_WEEKLY_TASKS);
      return DEFAULT_WEEKLY_TASKS;
    }
    return JSON.parse(raw);
  } catch {
    return DEFAULT_WEEKLY_TASKS;
  }
}

export function saveStoredWeeklyTasks(tasks: WeeklyTask[]): void {
  try {
    localStorage.setItem(KEYS.WEEKLY, JSON.stringify(tasks));
  } catch (err) {
    console.error('Failed to save weekly tasks', err);
  }
}

export function getStoredTrackers(): LastDateTracker[] {
  try {
    const raw = localStorage.getItem(KEYS.TRACKERS);
    if (!raw) {
      saveStoredTrackers(DEFAULT_TRACKERS);
      return DEFAULT_TRACKERS;
    }
    return JSON.parse(raw);
  } catch {
    return DEFAULT_TRACKERS;
  }
}

export function saveStoredTrackers(trackers: LastDateTracker[]): void {
  try {
    localStorage.setItem(KEYS.TRACKERS, JSON.stringify(trackers));
  } catch (err) {
    console.error('Failed to save trackers', err);
  }
}

export function getStoredTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(KEYS.THEME) as ThemeMode | null;
    if (saved === 'dark' || saved === 'light') return saved;
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
    return 'light';
  } catch {
    return 'light';
  }
}

export function saveStoredTheme(theme: ThemeMode): void {
  try {
    localStorage.setItem(KEYS.THEME, theme);
  } catch (err) {
    console.error('Failed to save theme', err);
  }
}

export function getStoredTab(): SectionTab {
  try {
    const saved = localStorage.getItem(KEYS.TAB) as SectionTab | null;
    if (saved === 'daily' || saved === 'weekly' || saved === 'tracker' || saved === 'history') {
      return saved;
    }
    return 'daily';
  } catch {
    return 'daily';
  }
}

export function saveStoredTab(tab: SectionTab): void {
  try {
    localStorage.setItem(KEYS.TAB, tab);
  } catch (err) {
    console.error('Failed to save tab', err);
  }
}
