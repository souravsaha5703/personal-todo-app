import { useState, useEffect } from 'react';
import type { SectionTab, ThemeMode, DailyTodo, WeeklyTask, LastDateTracker, Priority, DayOfWeek } from './types';
import {
  getStoredDailyTodos,
  saveStoredDailyTodos,
  getStoredWeeklyTasks,
  saveStoredWeeklyTasks,
  getStoredTrackers,
  saveStoredTrackers,
  getStoredTheme,
  saveStoredTheme,
  getStoredTab,
  saveStoredTab,
} from './utils/storage';
import { computeTrackerStatus, getDaysDifference } from './utils/dateUtils';
import { Header } from './components/Header';
import { BottomNav } from './components/Navigation';
import { DailyTodos } from './components/DailyTodos';
import { WeeklyTasks } from './components/WeeklyTasks';
import { LastDateTrackerComponent } from './components/LastDateTracker';
import { TaskHistory } from './components/TaskHistory';
import { InstallPrompt } from './components/InstallPrompt';
import './App.css';

export function App() {
  const [theme, setTheme] = useState<ThemeMode>(getStoredTheme);
  const [currentTab, setCurrentTab] = useState<SectionTab>(getStoredTab);
  const [dailyTodos, setDailyTodos] = useState<DailyTodo[]>(getStoredDailyTodos);
  const [weeklyTasks, setWeeklyTasks] = useState<WeeklyTask[]>(getStoredWeeklyTasks);
  const [trackers, setTrackers] = useState<LastDateTracker[]>(getStoredTrackers);

  // Sync theme to HTML attribute, storage, and mobile browser status bar
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    saveStoredTheme(theme);
    const metaThemeColor = document.querySelector('meta[name="theme-color"]');
    if (metaThemeColor) {
      metaThemeColor.setAttribute('content', theme === 'dark' ? '#000000' : '#ffffff');
    }
  }, [theme]);

  // Sync tab to storage
  const handleTabChange = (tab: SectionTab) => {
    setCurrentTab(tab);
    saveStoredTab(tab);
  };

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  // --- Daily Todo Handlers ---
  const handleAddDailyTodo = (text: string, priority: Priority, targetDate: string) => {
    const newTodo: DailyTodo = {
      id: 'd_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      text,
      completed: false,
      priority,
      targetDate,
      createdAt: new Date().toISOString(),
    };
    const updated = [newTodo, ...dailyTodos];
    setDailyTodos(updated);
    saveStoredDailyTodos(updated);
  };

  const handleToggleDailyTodo = (id: string) => {
    const updated = dailyTodos.map((todo) =>
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    );
    setDailyTodos(updated);
    saveStoredDailyTodos(updated);
  };

  const handleDeleteDailyTodo = (id: string) => {
    const updated = dailyTodos.filter((todo) => todo.id !== id);
    setDailyTodos(updated);
    saveStoredDailyTodos(updated);
  };

  const handleEditDailyTodo = (
    id: string,
    newText: string,
    priority: Priority,
    targetDate: string
  ) => {
    const updated = dailyTodos.map((todo) =>
      todo.id === id ? { ...todo, text: newText, priority, targetDate } : todo
    );
    setDailyTodos(updated);
    saveStoredDailyTodos(updated);
  };

  const handleClearCompletedDaily = (ids: string[]) => {
    const idSet = new Set(ids);
    const updated = dailyTodos.filter((todo) => !idSet.has(todo.id));
    setDailyTodos(updated);
    saveStoredDailyTodos(updated);
  };

  const handleClearHistory = () => {
    const updated = dailyTodos.filter(
      (todo) => !(todo.completed && getDaysDifference(todo.targetDate) > 0)
    );
    setDailyTodos(updated);
    saveStoredDailyTodos(updated);
  };

  // --- Weekly Task Handlers ---
  const handleAddWeeklyTask = (text: string, day: DayOfWeek) => {
    const newTask: WeeklyTask = {
      id: 'w_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      text,
      completed: false,
      day,
      createdAt: new Date().toISOString(),
    };
    const updated = [newTask, ...weeklyTasks];
    setWeeklyTasks(updated);
    saveStoredWeeklyTasks(updated);
  };

  const handleToggleWeeklyTask = (id: string) => {
    const updated = weeklyTasks.map((task) =>
      task.id === id ? { ...task, completed: !task.completed } : task
    );
    setWeeklyTasks(updated);
    saveStoredWeeklyTasks(updated);
  };

  const handleDeleteWeeklyTask = (id: string) => {
    const updated = weeklyTasks.filter((task) => task.id !== id);
    setWeeklyTasks(updated);
    saveStoredWeeklyTasks(updated);
  };

  const handleEditWeeklyTask = (id: string, text: string, day: DayOfWeek) => {
    const updated = weeklyTasks.map((task) =>
      task.id === id ? { ...task, text, day } : task
    );
    setWeeklyTasks(updated);
    saveStoredWeeklyTasks(updated);
  };

  const handleClearCompletedWeekly = () => {
    const updated = weeklyTasks.filter((task) => !task.completed);
    setWeeklyTasks(updated);
    saveStoredWeeklyTasks(updated);
  };

  // --- Tracker Handlers ---
  const handleAddTracker = (
    trackerData: Omit<LastDateTracker, 'id' | 'createdAt' | 'history'>
  ) => {
    const newTracker: LastDateTracker = {
      ...trackerData,
      id: 't_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      createdAt: new Date().toISOString(),
      history: [
        {
          id: 'h_' + Date.now().toString(36),
          date: trackerData.lastDate,
          note: 'Initial entry',
          timestamp: Date.now(),
        },
      ],
    };
    const updated = [newTracker, ...trackers];
    setTrackers(updated);
    saveStoredTrackers(updated);
  };

  const handleUpdateTrackerDate = (id: string, newDate: string, note?: string) => {
    const updated = trackers.map((t) => {
      if (t.id !== id) return t;
      const historyEntry = {
        id: 'h_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
        date: newDate,
        note: note || 'Updated date',
        timestamp: Date.now(),
      };
      return {
        ...t,
        lastDate: newDate,
        history: [...(t.history || []), historyEntry],
      };
    });
    setTrackers(updated);
    saveStoredTrackers(updated);
  };

  const handleEditTracker = (
    id: string,
    updates: Partial<Omit<LastDateTracker, 'id' | 'createdAt' | 'history'>>
  ) => {
    const updated = trackers.map((t) => (t.id === id ? { ...t, ...updates } : t));
    setTrackers(updated);
    saveStoredTrackers(updated);
  };

  const handleDeleteTracker = (id: string) => {
    const updated = trackers.filter((t) => t.id !== id);
    setTrackers(updated);
    saveStoredTrackers(updated);
  };

  const handleDeleteHistoryEntry = (trackerId: string, historyId: string) => {
    const updated = trackers.map((t) => {
      if (t.id !== trackerId) return t;
      return {
        ...t,
        history: t.history.filter((h) => h.id !== historyId),
      };
    });
    setTrackers(updated);
    saveStoredTrackers(updated);
  };

  // Previously completed tasks (shown in History tab)
  const historyTodos = dailyTodos.filter(
    (t) => t.completed && getDaysDifference(t.targetDate) > 0
  );

  // Badge counts
  // Count daily tasks due today or overdue
  const dailyPendingCount = dailyTodos.filter(
    (t) => !t.completed && getDaysDifference(t.targetDate) >= 0
  ).length;

  const weeklyPendingCount = weeklyTasks.filter((t) => !t.completed).length;

  const trackersDueCount = trackers.filter((t) => {
    const status = computeTrackerStatus(t.lastDate, t.frequencyDays);
    return status.state === 'danger' || status.state === 'warning';
  }).length;

  return (
    <div className="app-shell">
      <Header
        currentTab={currentTab}
        onTabChange={handleTabChange}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        dailyPendingCount={dailyPendingCount}
        weeklyPendingCount={weeklyPendingCount}
        trackersDueCount={trackersDueCount}
      />

      <InstallPrompt />

      <main className="main-viewport">
        {currentTab === 'daily' && (
          <DailyTodos
            todos={dailyTodos}
            onAddTodo={handleAddDailyTodo}
            onToggleTodo={handleToggleDailyTodo}
            onDeleteTodo={handleDeleteDailyTodo}
            onEditTodo={handleEditDailyTodo}
            onClearCompleted={handleClearCompletedDaily}
          />
        )}

        {currentTab === 'weekly' && (
          <WeeklyTasks
            tasks={weeklyTasks}
            onAddTask={handleAddWeeklyTask}
            onToggleTask={handleToggleWeeklyTask}
            onDeleteTask={handleDeleteWeeklyTask}
            onEditTask={handleEditWeeklyTask}
            onClearCompleted={handleClearCompletedWeekly}
          />
        )}

        {currentTab === 'tracker' && (
          <LastDateTrackerComponent
            trackers={trackers}
            onAddTracker={handleAddTracker}
            onUpdateTrackerDate={handleUpdateTrackerDate}
            onEditTracker={handleEditTracker}
            onDeleteTracker={handleDeleteTracker}
            onDeleteHistoryEntry={handleDeleteHistoryEntry}
          />
        )}

        {currentTab === 'history' && (
          <TaskHistory
            todos={historyTodos}
            onRestoreTodo={handleToggleDailyTodo}
            onDeleteTodo={handleDeleteDailyTodo}
            onClearHistory={handleClearHistory}
          />
        )}
      </main>

      <BottomNav
        currentTab={currentTab}
        onTabChange={handleTabChange}
        dailyPendingCount={dailyPendingCount}
        weeklyPendingCount={weeklyPendingCount}
        trackersDueCount={trackersDueCount}
      />
    </div>
  );
}

export default App;
