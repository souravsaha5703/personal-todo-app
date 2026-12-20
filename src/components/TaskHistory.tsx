import React from 'react';
import type { DailyTodo } from '../types';
import {
  formatReadableDate,
  getRelativeTimeText,
} from '../utils/dateUtils';
import { CheckIcon, TrashIcon, HistoryIcon, CalendarIcon } from './Icons';

interface TaskHistoryProps {
  todos: DailyTodo[];
  onRestoreTodo: (id: string) => void;
  onDeleteTodo: (id: string) => void;
  onClearHistory: () => void;
}

export const TaskHistory: React.FC<TaskHistoryProps> = ({
  todos,
  onRestoreTodo,
  onDeleteTodo,
  onClearHistory,
}) => {
  // Group previously completed tasks by targetDate, newest date first
  const groupedByDate = todos.reduce<Record<string, DailyTodo[]>>((acc, todo) => {
    const key = todo.targetDate;
    if (!acc[key]) {
      acc[key] = [];
    }
    acc[key].push(todo);
    return acc;
  }, {});

  const sortedDates = Object.keys(groupedByDate).sort((a, b) => b.localeCompare(a));

  return (
    <div className="section-container">
      {/* Overview Card */}
      <div className="summary-card">
        <div className="summary-header">
          <div>
            <h2 className="section-title">Task History</h2>
            <p className="section-desc">
              {todos.length === 0
                ? 'No previously completed tasks yet'
                : `${todos.length} previously completed task${todos.length === 1 ? '' : 's'}`}
            </p>
          </div>
          {todos.length > 0 && (
            <button
              type="button"
              className="text-link-btn history-clear-btn"
              onClick={onClearHistory}
              aria-label="Clear all task history"
            >
              Clear history
            </button>
          )}
        </div>
      </div>

      {/* Grouped History List */}
      {sortedDates.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon-box" aria-hidden="true">
            <HistoryIcon size={28} />
          </div>
          <p className="empty-title">No past completed tasks</p>
          <p className="empty-subtitle">
            Completed tasks from previous days will appear here automatically.
          </p>
        </div>
      ) : (
        <div className="history-groups">
          {sortedDates.map((dateStr) => {
            const items = groupedByDate[dateStr];
            return (
              <section key={dateStr} className="history-group" aria-label={`Completed tasks for ${formatReadableDate(dateStr)}`}>
                <div className="history-group-header">
                  <div className="history-group-title-wrap">
                    <CalendarIcon size={13} />
                    <h3 className="history-group-title">{getRelativeTimeText(dateStr)}</h3>
                    <span className="history-group-date">{formatReadableDate(dateStr)}</span>
                  </div>
                  <span className="history-group-count">{items.length}</span>
                </div>

                <div className="task-list" role="list">
                  {items.map((todo) => (
                    <div
                      key={todo.id}
                      className="task-item completed"
                      role="listitem"
                    >
                      <button
                        type="button"
                        className="task-checkbox checked"
                        onClick={() => onRestoreTodo(todo.id)}
                        aria-label={`Mark "${todo.text}" incomplete and restore`}
                        title="Restore to active"
                      >
                        <CheckIcon size={14} />
                      </button>

                      <div
                        className="task-content"
                        onClick={() => onRestoreTodo(todo.id)}
                      >
                        <span className="task-text">{todo.text}</span>
                        <div className="task-meta-tags">
                          <span className={`priority-tag ${todo.priority}`}>
                            {todo.priority}
                          </span>
                        </div>
                      </div>

                      <div className="task-actions">
                        <button
                          type="button"
                          className="icon-action-btn danger"
                          onClick={() => onDeleteTodo(todo.id)}
                          aria-label={`Delete task "${todo.text}" from history`}
                          title="Delete permanently"
                        >
                          <TrashIcon size={16} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
};
