import React, { useState, useRef } from 'react';
import type { DailyTodo, Priority } from '../types';
import {
  getTodayString,
  getTomorrowString,
  getDayAfterTomorrowString,
  formatReadableDate,
  formatTodoDateBadge,
  getDaysDifference,
} from '../utils/dateUtils';
import { CheckIcon, PlusIcon, TrashIcon, EditIcon, CalendarIcon } from './Icons';

interface DailyTodosProps {
  todos: DailyTodo[];
  onAddTodo: (text: string, priority: Priority, targetDate: string) => void;
  onToggleTodo: (id: string) => void;
  onDeleteTodo: (id: string) => void;
  onEditTodo: (id: string, newText: string, priority: Priority, targetDate: string) => void;
  onClearCompleted: (ids: string[]) => void;
}

type DateViewFilter = 'today' | 'overdue' | 'tomorrow' | 'upcoming' | 'all';

export const DailyTodos: React.FC<DailyTodosProps> = ({
  todos,
  onAddTodo,
  onToggleTodo,
  onDeleteTodo,
  onEditTodo,
  onClearCompleted,
}) => {
  const todayStr = getTodayString();
  const tomorrowStr = getTomorrowString();
  const dayAfterStr = getDayAfterTomorrowString();

  // Date input refs for reliable programmatic showPicker()
  const addDateInputRef = useRef<HTMLInputElement>(null);
  const editDateInputRef = useRef<HTMLInputElement>(null);

  // Add Form State
  const [inputText, setInputText] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [targetDate, setTargetDate] = useState<string>(todayStr);

  // View Filtering States
  const [dateView, setDateView] = useState<DateViewFilter>('today');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'completed'>('all');

  // Edit State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState('');
  const [editPriority, setEditPriority] = useState<Priority>('medium');
  const [editTargetDate, setEditTargetDate] = useState(todayStr);

  const datePresets = [
    { label: 'Today', value: todayStr },
    { label: 'Tomorrow', value: tomorrowStr },
    { label: 'Day After', value: dayAfterStr },
  ];

  const isCustomDate =
    targetDate !== todayStr &&
    targetDate !== tomorrowStr &&
    targetDate !== dayAfterStr;

  const isEditCustomDate =
    editTargetDate !== todayStr &&
    editTargetDate !== tomorrowStr &&
    editTargetDate !== dayAfterStr;

  // 100% reliable native picker trigger
  const triggerDatePicker = (inputRef: React.RefObject<HTMLInputElement | null>) => {
    const el = inputRef.current;
    if (!el) return;
    if ('showPicker' in HTMLInputElement.prototype) {
      try {
        el.showPicker();
        return;
      } catch {
        // Fallback if browser security or context restricts showPicker
      }
    }
    el.focus();
    el.click();
  };

  const matchesDateView = (todo: DailyTodo, view: DateViewFilter) => {
    const diff = getDaysDifference(todo.targetDate);
    if (view === 'today') return diff === 0;
    if (view === 'overdue') return diff > 0 && !todo.completed;
    if (view === 'tomorrow') return diff === -1;
    if (view === 'upcoming') return diff < -1;
    return diff <= 0; // 'all': today + future only (excludes history & previously due)
  };

  const dateFilteredTodos = todos.filter((t) => matchesDateView(t, dateView));
  const sortedDateFilteredTodos =
    dateView === 'overdue'
      ? [...dateFilteredTodos].sort((a, b) => a.targetDate.localeCompare(b.targetDate))
      : dateFilteredTodos;

  const todayActiveCount = todos.filter((t) => matchesDateView(t, 'today') && !t.completed).length;
  const overdueActiveCount = todos.filter((t) => matchesDateView(t, 'overdue')).length;
  const tomorrowActiveCount = todos.filter((t) => matchesDateView(t, 'tomorrow') && !t.completed).length;
  const upcomingActiveCount = todos.filter((t) => matchesDateView(t, 'upcoming') && !t.completed).length;
  const totalActiveCount = todos.filter((t) => matchesDateView(t, 'all') && !t.completed).length;

  const currentViewTotal = dateFilteredTodos.length;
  const currentViewCompleted = dateFilteredTodos.filter((t) => t.completed).length;
  const currentViewActive = currentViewTotal - currentViewCompleted;
  const progressPercent = currentViewTotal === 0 ? 0 : Math.round((currentViewCompleted / currentViewTotal) * 100);

  const displayedTodos = sortedDateFilteredTodos.filter((t) => {
    if (dateView === 'overdue') return true;
    if (statusFilter === 'active') return !t.completed;
    if (statusFilter === 'completed') return t.completed;
    return true;
  });

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    onAddTodo(inputText.trim(), priority, targetDate || todayStr);
    setInputText('');
  };

  const startEdit = (todo: DailyTodo) => {
    setEditingId(todo.id);
    setEditText(todo.text);
    setEditPriority(todo.priority);
    setEditTargetDate(todo.targetDate || todayStr);
  };

  const saveEdit = (id: string) => {
    if (!editText.trim()) return;
    onEditTodo(id, editText.trim(), editPriority, editTargetDate || todayStr);
    setEditingId(null);
  };

  const handleQuickRescheduleToToday = (todo: DailyTodo, e: React.MouseEvent) => {
    e.stopPropagation();
    onEditTodo(todo.id, todo.text, todo.priority, todayStr);
  };

  const handleQuickRescheduleToTomorrow = (todo: DailyTodo, e: React.MouseEvent) => {
    e.stopPropagation();
    onEditTodo(todo.id, todo.text, todo.priority, tomorrowStr);
  };

  const handleClearCurrentViewCompleted = () => {
    const idsToClear = dateFilteredTodos.filter((t) => t.completed).map((t) => t.id);
    if (idsToClear.length > 0) {
      onClearCompleted(idsToClear);
    }
  };

  return (
    <div className="section-container">
      {/* Overview & Progress Card */}
      <div className="summary-card">
        <div className="summary-header">
          <div>
            <h2 className="section-title">
              {dateView === 'today'
                ? "Today's Schedule"
                : dateView === 'overdue'
                ? 'Previously Due'
                : dateView === 'tomorrow'
                ? 'Tomorrow’s Tasks'
                : dateView === 'upcoming'
                ? 'Upcoming Tasks'
                : 'All Scheduled Todos'}
            </h2>
            <p className="section-desc">
              {dateView === 'overdue'
                ? currentViewActive === 0
                  ? 'All caught up — no overdue tasks!'
                  : `${currentViewActive} overdue task${currentViewActive === 1 ? '' : 's'} from previous days`
                : currentViewActive === 0 && currentViewTotal > 0
                ? 'All tasks completed for this view! 🎉'
                : `${currentViewActive} task${currentViewActive === 1 ? '' : 's'} remaining`}
            </p>
          </div>
          {dateView !== 'overdue' && (
            <div className="progress-badge" aria-label={`Progress: ${progressPercent} percent`}>
              {progressPercent}%
            </div>
          )}
        </div>
        {dateView !== 'overdue' && (
          <div className="progress-bar-track">
            <div
              className="progress-bar-fill"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        )}
      </div>

      {/* Date View Switcher Tabs */}
      <nav className="date-view-pills" aria-label="Filter tasks by date">
        <button
          type="button"
          className={`date-view-pill ${dateView === 'today' ? 'active' : ''}`}
          onClick={() => setDateView('today')}
          aria-pressed={dateView === 'today'}
        >
          <span>Today</span>
          {todayActiveCount > 0 && (
            <span className="pill-counter">{todayActiveCount}</span>
          )}
        </button>

        <button
          type="button"
          className={`date-view-pill ${dateView === 'overdue' ? 'active' : ''}`}
          onClick={() => setDateView('overdue')}
          aria-pressed={dateView === 'overdue'}
        >
          <span>Previously Due</span>
          {overdueActiveCount > 0 && (
            <span className="pill-counter alert">{overdueActiveCount}</span>
          )}
        </button>

        <button
          type="button"
          className={`date-view-pill ${dateView === 'tomorrow' ? 'active' : ''}`}
          onClick={() => setDateView('tomorrow')}
          aria-pressed={dateView === 'tomorrow'}
        >
          <span>Tomorrow</span>
          {tomorrowActiveCount > 0 && (
            <span className="pill-counter">{tomorrowActiveCount}</span>
          )}
        </button>

        <button
          type="button"
          className={`date-view-pill ${dateView === 'upcoming' ? 'active' : ''}`}
          onClick={() => setDateView('upcoming')}
          aria-pressed={dateView === 'upcoming'}
        >
          <span>Upcoming</span>
          {upcomingActiveCount > 0 && (
            <span className="pill-counter">{upcomingActiveCount}</span>
          )}
        </button>

        <button
          type="button"
          className={`date-view-pill ${dateView === 'all' ? 'active' : ''}`}
          onClick={() => setDateView('all')}
          aria-pressed={dateView === 'all'}
        >
          <span>All Dates</span>
          {totalActiveCount > 0 && (
            <span className="pill-counter">{totalActiveCount}</span>
          )}
        </button>
      </nav>

      {/* Add Todo Form with Mobile-Optimized Date Chooser */}
      {dateView !== 'overdue' && (
        <form onSubmit={handleAdd} className="add-task-form" aria-label="Add task form">
        <div className="input-group">
          <label htmlFor="daily-task-input" className="sr-only">
            Task description
          </label>
          <input
            id="daily-task-input"
            type="text"
            className="text-input"
            placeholder={
              targetDate === todayStr
                ? 'Add task for today...'
                : targetDate === tomorrowStr
                ? 'Add task for tomorrow...'
                : `Add task for ${formatReadableDate(targetDate)}...`
            }
            aria-label="New task description"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
          />
          <button
            type="submit"
            className="primary-button"
            disabled={!inputText.trim()}
            aria-label="Add task"
          >
            <PlusIcon size={18} />
            <span>Add</span>
          </button>
        </div>

        {/* Date & Priority Sub-Controls */}
        <div className="form-sub-controls">
          <div className="control-group">
            <div className="control-header">
              <span className="field-label" id="date-label">Schedule Date:</span>
              <span className="selected-date-indicator">
                {targetDate === todayStr
                  ? 'Today'
                  : targetDate === tomorrowStr
                  ? 'Tomorrow'
                  : targetDate === dayAfterStr
                  ? 'Day After Tomorrow'
                  : formatReadableDate(targetDate)}
              </span>
            </div>

            <div className="date-quick-chips" role="group" aria-labelledby="date-label">
              {datePresets.map((preset) => (
                <button
                  key={preset.value}
                  type="button"
                  className={`quick-chip ${targetDate === preset.value ? 'selected' : ''}`}
                  onClick={() => setTargetDate(preset.value)}
                  aria-pressed={targetDate === preset.value}
                >
                  {preset.label}
                </button>
              ))}

              {/* 100% Reliable Button with showPicker() */}
              <button
                type="button"
                className={`quick-chip date-picker-chip ${isCustomDate ? 'selected' : ''}`}
                onClick={() => triggerDatePicker(addDateInputRef)}
                aria-label="Choose custom date"
                title="Tap to select custom date"
              >
                <CalendarIcon size={13} />
                <span>{isCustomDate ? formatReadableDate(targetDate) : 'Pick Date'}</span>
                <input
                  ref={addDateInputRef}
                  id="custom-date-picker"
                  type="date"
                  className="hidden-date-input"
                  value={targetDate}
                  onChange={(e) => {
                    if (e.target.value) setTargetDate(e.target.value);
                  }}
                  tabIndex={-1}
                  aria-hidden="true"
                />
              </button>
            </div>
          </div>

          <div className="control-group">
            <span className="field-label" id="priority-label">Priority:</span>
            <div className="priority-chips-mini" role="group" aria-labelledby="priority-label">
              {(['low', 'medium', 'high'] as Priority[]).map((p) => (
                <button
                  key={p}
                  type="button"
                  className={`priority-chip ${p} ${priority === p ? 'selected' : ''}`}
                  onClick={() => setPriority(p)}
                  aria-pressed={priority === p}
                  aria-label={`${p} priority`}
                >
                  {p.charAt(0).toUpperCase() + p.slice(1)}
                </button>
              ))}
            </div>
          </div>
        </div>
      </form>
      )}

      {/* Secondary Filter Bar */}
      {dateView !== 'overdue' && (
        <div className="filter-bar">
          <div className="filter-chips" role="group" aria-label="Filter tasks by completion status">
            {(['all', 'active', 'completed'] as const).map((f) => (
              <button
                key={f}
                type="button"
                className={`filter-btn ${statusFilter === f ? 'active' : ''}`}
                onClick={() => setStatusFilter(f)}
                aria-pressed={statusFilter === f}
              >
                {f.charAt(0).toUpperCase() + f.slice(1)}
                <span className="filter-count">
                  {f === 'all'
                    ? currentViewTotal
                    : f === 'active'
                    ? currentViewActive
                    : currentViewCompleted}
                </span>
              </button>
            ))}
          </div>

          {currentViewCompleted > 0 && (
            <button
              type="button"
              className="text-link-btn"
              onClick={handleClearCurrentViewCompleted}
              aria-label="Clear completed tasks in this view"
            >
              Clear completed
            </button>
          )}
        </div>
      )}

      {/* Tasks List */}
      <div className="task-list" role="list">
        {displayedTodos.length === 0 ? (
          <div className="empty-state">
            <p className="empty-title">
              {dateView === 'overdue'
                ? 'No previously due tasks'
                : statusFilter === 'completed'
                ? 'No completed tasks'
                : statusFilter === 'active'
                ? 'No pending tasks in this view'
                : dateView === 'today'
                ? 'No tasks for today'
                : dateView === 'tomorrow'
                ? 'No tasks scheduled for tomorrow'
                : 'No tasks scheduled'}
            </p>
            <p className="empty-subtitle">
              {dateView === 'overdue'
                ? 'You are all caught up on tasks from previous days.'
                : dateView === 'today'
                ? 'Add your daily goals above or schedule for tomorrow.'
                : 'Plan in advance by assigning todos to any upcoming date.'}
            </p>
          </div>
        ) : (
          displayedTodos.map((todo) => {
            const isEditing = editingId === todo.id;
            const dateBadge = formatTodoDateBadge(todo.targetDate);
            const daysDiff = getDaysDifference(todo.targetDate);
            const isScheduledForToday = daysDiff === 0;
            const isOverdue = daysDiff > 0 && !todo.completed;

            if (isEditing) {
              return (
                <div key={todo.id} className="task-item editing" role="listitem">
                  <div className="edit-form-inline">
                    <label htmlFor={`edit-task-${todo.id}`} className="sr-only">
                      Edit task text
                    </label>
                    <input
                      id={`edit-task-${todo.id}`}
                      type="text"
                      className="text-input"
                      value={editText}
                      onChange={(e) => setEditText(e.target.value)}
                      aria-label="Edit task text"
                      autoFocus
                    />

                    <div className="form-sub-controls edit-mode">
                      <div className="control-group">
                        <div className="control-header">
                          <span className="field-label">Schedule Date:</span>
                          <span className="selected-date-indicator">
                            {editTargetDate === todayStr
                              ? 'Today'
                              : editTargetDate === tomorrowStr
                              ? 'Tomorrow'
                              : editTargetDate === dayAfterStr
                              ? 'Day After Tomorrow'
                              : formatReadableDate(editTargetDate)}
                          </span>
                        </div>

                        <div className="date-quick-chips">
                          {datePresets.map((preset) => (
                            <button
                              key={preset.value}
                              type="button"
                              className={`quick-chip ${
                                editTargetDate === preset.value ? 'selected' : ''
                              }`}
                              onClick={() => setEditTargetDate(preset.value)}
                            >
                              {preset.label}
                            </button>
                          ))}

                          <button
                            type="button"
                            className={`quick-chip date-picker-chip ${
                              isEditCustomDate ? 'selected' : ''
                            }`}
                            onClick={() => triggerDatePicker(editDateInputRef)}
                            aria-label="Choose custom date"
                            title="Tap to select custom date"
                          >
                            <CalendarIcon size={13} />
                            <span>
                              {isEditCustomDate
                                ? formatReadableDate(editTargetDate)
                                : 'Pick Date'}
                            </span>
                            <input
                              ref={editDateInputRef}
                              id={`edit-date-${todo.id}`}
                              type="date"
                              className="hidden-date-input"
                              value={editTargetDate}
                              onChange={(e) => {
                                if (e.target.value) setEditTargetDate(e.target.value);
                              }}
                              tabIndex={-1}
                              aria-hidden="true"
                            />
                          </button>
                        </div>
                      </div>

                      <div className="control-group">
                        <span className="field-label">Priority:</span>
                        <div className="priority-chips-mini">
                          {(['low', 'medium', 'high'] as Priority[]).map((p) => (
                            <button
                              key={p}
                              type="button"
                              className={`priority-chip ${p} ${
                                editPriority === p ? 'selected' : ''
                              }`}
                              onClick={() => setEditPriority(p)}
                              aria-label={`Set priority to ${p}`}
                            >
                              {p.charAt(0).toUpperCase() + p.slice(1)}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="edit-actions">
                      <button
                        type="button"
                        className="btn-sm btn-primary"
                        onClick={() => saveEdit(todo.id)}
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
                key={todo.id}
                className={`task-item ${todo.completed ? 'completed' : ''}`}
                role="listitem"
              >
                <button
                  type="button"
                  className={`task-checkbox ${todo.completed ? 'checked' : ''}`}
                  onClick={() => onToggleTodo(todo.id)}
                  aria-label={todo.completed ? `Mark "${todo.text}" incomplete` : `Mark "${todo.text}" complete`}
                >
                  {todo.completed && <CheckIcon size={14} />}
                </button>

                <div
                  className="task-content"
                  onClick={() => onToggleTodo(todo.id)}
                >
                  <span className="task-text">{todo.text}</span>

                  <div className="task-meta-tags">
                    <span className={`date-badge ${dateBadge.type}`}>
                      <CalendarIcon size={12} />
                      <span>{dateBadge.label}</span>
                    </span>

                    <span className={`priority-tag ${todo.priority}`}>
                      {todo.priority}
                    </span>
                  </div>
                </div>

                <div className="task-actions">
                  {isOverdue && (
                    <button
                      type="button"
                      className="quick-move-btn"
                      onClick={(e) => handleQuickRescheduleToToday(todo, e)}
                      title="Move to today"
                      aria-label={`Move "${todo.text}" to today`}
                    >
                      Today
                    </button>
                  )}

                  {!todo.completed && isScheduledForToday && (
                    <button
                      type="button"
                      className="icon-action-btn"
                      onClick={(e) => handleQuickRescheduleToTomorrow(todo, e)}
                      title="Postpone to tomorrow"
                      aria-label="Postpone to tomorrow"
                    >
                      <span className="reschedule-icon">→+1d</span>
                    </button>
                  )}

                  <button
                    type="button"
                    className="icon-action-btn"
                    onClick={() => startEdit(todo)}
                    aria-label={`Edit task "${todo.text}"`}
                    title="Edit task & date"
                  >
                    <EditIcon size={16} />
                  </button>

                  <button
                    type="button"
                    className="icon-action-btn danger"
                    onClick={() => onDeleteTodo(todo.id)}
                    aria-label={`Delete task "${todo.text}"`}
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
