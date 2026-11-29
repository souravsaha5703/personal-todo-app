import React, { useState } from 'react';
import type { WeeklyTask, DayOfWeek } from '../types';
import { CheckIcon, PlusIcon, TrashIcon, EditIcon } from './Icons';

interface WeeklyTasksProps {
  tasks: WeeklyTask[];
  onAddTask: (text: string, day: DayOfWeek) => void;
  onToggleTask: (id: string) => void;
  onDeleteTask: (id: string) => void;
  onEditTask: (id: string, text: string, day: DayOfWeek) => void;
  onClearCompleted: () => void;
}

const DAYS: { key: DayOfWeek; label: string; short: string }[] = [
  { key: 'monday', label: 'Monday', short: 'Mon' },
  { key: 'tuesday', label: 'Tuesday', short: 'Tue' },
  { key: 'wednesday', label: 'Wednesday', short: 'Wed' },
  { key: 'thursday', label: 'Thursday', short: 'Thu' },
  { key: 'friday', label: 'Friday', short: 'Fri' },
  { key: 'saturday', label: 'Saturday', short: 'Sat' },
  { key: 'sunday', label: 'Sunday', short: 'Sun' },
  { key: 'general', label: 'Weekly Goals', short: 'Goals' },
];

export const WeeklyTasks: React.FC<WeeklyTasksProps> = ({
  tasks,
  onAddTask,
  onToggleTask,
  onDeleteTask,
  onEditTask,
  onClearCompleted,
}) => {
  const [selectedDay, setSelectedDay] = useState<DayOfWeek | 'all'>('monday');
  const [inputText, setInputText] = useState('');
  const [taskDay, setTaskDay] = useState<DayOfWeek>('monday');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState('');
  const [editDay, setEditDay] = useState<DayOfWeek>('monday');

  const total = tasks.length;
  const completed = tasks.filter((t) => t.completed).length;
  const progressPercent = total === 0 ? 0 : Math.round((completed / total) * 100);

  const displayedTasks = tasks.filter((t) => {
    if (selectedDay === 'all') return true;
    return t.day === selectedDay;
  });

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    const dayToAssign = selectedDay === 'all' ? taskDay : selectedDay;
    onAddTask(inputText.trim(), dayToAssign);
    setInputText('');
  };

  const startEdit = (task: WeeklyTask) => {
    setEditingId(task.id);
    setEditText(task.text);
    setEditDay(task.day);
  };

  const saveEdit = (id: string) => {
    if (!editText.trim()) return;
    onEditTask(id, editText.trim(), editDay);
    setEditingId(null);
  };

  return (
    <div className="section-container">
      {/* Weekly Progress Overview */}
      <div className="summary-card">
        <div className="summary-header">
          <div>
            <h2 className="section-title">Weekly Schedule</h2>
            <p className="section-desc">
              {completed} of {total} weekly tasks completed
            </p>
          </div>
          <div className="progress-badge" aria-label={`Weekly progress: ${progressPercent} percent`}>
            {progressPercent}%
          </div>
        </div>
        <div className="progress-bar-track">
          <div
            className="progress-bar-fill"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Day Selector Pills */}
      <nav className="day-pill-scroll" aria-label="Select day of week">
        <button
          type="button"
          className={`day-pill ${selectedDay === 'all' ? 'active' : ''}`}
          onClick={() => setSelectedDay('all')}
          aria-pressed={selectedDay === 'all'}
        >
          <span>All Week</span>
          <span className="day-count">{tasks.length}</span>
        </button>

        {DAYS.map((d) => {
          const count = tasks.filter((t) => t.day === d.key && !t.completed).length;
          return (
            <button
              key={d.key}
              type="button"
              className={`day-pill ${selectedDay === d.key ? 'active' : ''}`}
              onClick={() => {
                setSelectedDay(d.key);
                setTaskDay(d.key);
              }}
              aria-pressed={selectedDay === d.key}
              aria-label={`${d.label} (${count} pending tasks)`}
            >
              <span>{d.short}</span>
              {count > 0 && <span className="day-count">{count}</span>}
            </button>
          );
        })}
      </nav>

      {/* Add Task Form */}
      <form onSubmit={handleAdd} className="add-task-form" aria-label="Add weekly task form">
        <div className="input-group">
          <label htmlFor="weekly-task-input" className="sr-only">
            Weekly task description
          </label>
          <input
            id="weekly-task-input"
            type="text"
            className="text-input"
            placeholder={
              selectedDay === 'all'
                ? 'Add task for this week...'
                : `Add task for ${DAYS.find((d) => d.key === selectedDay)?.label}...`
            }
            aria-label="Weekly task description"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
          />
          <button
            type="submit"
            className="primary-button"
            disabled={!inputText.trim()}
            aria-label="Add weekly task"
          >
            <PlusIcon size={18} />
            <span>Add</span>
          </button>
        </div>

        {selectedDay === 'all' && (
          <div className="day-select-row">
            <label htmlFor="assign-day-select" className="field-label">
              Assign to:
            </label>
            <select
              id="assign-day-select"
              className="custom-select"
              value={taskDay}
              onChange={(e) => setTaskDay(e.target.value as DayOfWeek)}
              aria-label="Assign to day of week"
            >
              {DAYS.map((d) => (
                <option key={d.key} value={d.key}>
                  {d.label}
                </option>
              ))}
            </select>
          </div>
        )}
      </form>

      {/* Header for Current Filter & Clear Completed */}
      <div className="filter-bar">
        <div className="current-day-label">
          {selectedDay === 'all'
            ? 'All Weekly Tasks'
            : DAYS.find((d) => d.key === selectedDay)?.label}
          <span className="filter-count ml-2">{displayedTasks.length}</span>
        </div>

        {completed > 0 && (
          <button
            type="button"
            className="text-link-btn"
            onClick={onClearCompleted}
            aria-label="Clear completed weekly tasks"
          >
            Clear completed
          </button>
        )}
      </div>

      {/* Task List */}
      <div className="task-list" role="list">
        {displayedTasks.length === 0 ? (
          <div className="empty-state">
            <p className="empty-title">No tasks for this day</p>
            <p className="empty-subtitle">
              Plan ahead by adding a task above for{' '}
              {selectedDay === 'all' ? 'this week' : DAYS.find((d) => d.key === selectedDay)?.label}.
            </p>
          </div>
        ) : (
          displayedTasks.map((task) => {
            const isEditing = editingId === task.id;

            if (isEditing) {
              return (
                <div key={task.id} className="task-item editing" role="listitem">
                  <div className="edit-form-inline">
                    <label htmlFor={`edit-weekly-${task.id}`} className="sr-only">
                      Edit weekly task
                    </label>
                    <input
                      id={`edit-weekly-${task.id}`}
                      type="text"
                      className="text-input"
                      value={editText}
                      onChange={(e) => setEditText(e.target.value)}
                      aria-label="Edit weekly task text"
                      autoFocus
                    />
                    <label htmlFor={`edit-day-${task.id}`} className="sr-only">
                      Change day
                    </label>
                    <select
                      id={`edit-day-${task.id}`}
                      className="custom-select"
                      value={editDay}
                      onChange={(e) => setEditDay(e.target.value as DayOfWeek)}
                      aria-label="Change day of task"
                    >
                      {DAYS.map((d) => (
                        <option key={d.key} value={d.key}>
                          {d.label}
                        </option>
                      ))}
                    </select>
                    <div className="edit-actions">
                      <button
                        type="button"
                        className="btn-sm btn-primary"
                        onClick={() => saveEdit(task.id)}
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        className="btn-sm btn-secondary"
                        onClick={() => setEditingId(null)}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                </div>
              );
            }

            return (
              <div
                key={task.id}
                className={`task-item ${task.completed ? 'completed' : ''}`}
                role="listitem"
              >
                <button
                  type="button"
                  className={`task-checkbox ${task.completed ? 'checked' : ''}`}
                  onClick={() => onToggleTask(task.id)}
                  aria-label={task.completed ? `Mark "${task.text}" incomplete` : `Mark "${task.text}" complete`}
                >
                  {task.completed && <CheckIcon size={14} />}
                </button>

                <div
                  className="task-content"
                  onClick={() => onToggleTask(task.id)}
                >
                  <span className="task-text">{task.text}</span>
                  {selectedDay === 'all' && (
                    <span className="day-tag">
                      {DAYS.find((d) => d.key === task.day)?.short}
                    </span>
                  )}
                </div>

                <div className="task-actions">
                  <button
                    type="button"
                    className="icon-action-btn"
                    onClick={() => startEdit(task)}
                    aria-label={`Edit task "${task.text}"`}
                    title="Edit task"
                  >
                    <EditIcon size={16} />
                  </button>
                  <button
                    type="button"
                    className="icon-action-btn danger"
                    onClick={() => onDeleteTask(task.id)}
                    aria-label={`Delete task "${task.text}"`}
                    title="Delete task"
                  >
                    <TrashIcon size={16} />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
