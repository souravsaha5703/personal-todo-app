import React, { useState } from 'react';
import type { LastDateTracker as TrackerType } from '../types';
import {
  getTodayString,
  formatReadableDate,
  getRelativeTimeText,
  computeTrackerStatus,
  getDaysDifference,
} from '../utils/dateUtils';
import {
  PlusIcon,
  CheckIcon,
  CalendarIcon,
  TrashIcon,
  EditIcon,
  HistoryIcon,
  CloseIcon,
  AlertCircleIcon,
} from './Icons';

interface LastDateTrackerProps {
  trackers: TrackerType[];
  onAddTracker: (tracker: Omit<TrackerType, 'id' | 'createdAt' | 'history'>) => void;
  onUpdateTrackerDate: (id: string, newDate: string, note?: string) => void;
  onEditTracker: (
    id: string,
    updates: Partial<Omit<TrackerType, 'id' | 'createdAt' | 'history'>>
  ) => void;
  onDeleteTracker: (id: string) => void;
  onDeleteHistoryEntry: (trackerId: string, historyId: string) => void;
}

export const LastDateTrackerComponent: React.FC<LastDateTrackerProps> = ({
  trackers,
  onAddTracker,
  onUpdateTrackerDate,
  onEditTracker,
  onDeleteTracker,
  onDeleteHistoryEntry,
}) => {
  // Modal states
  const [showAddModal, setShowAddModal] = useState(false);
  const [showUpdateModalFor, setShowUpdateModalFor] = useState<TrackerType | null>(null);
  const [showHistoryFor, setShowHistoryFor] = useState<TrackerType | null>(null);
  const [editingTracker, setEditingTracker] = useState<TrackerType | null>(null);

  // New Tracker Form State
  const [newTitle, setNewTitle] = useState('');
  const [newLastDate, setNewLastDate] = useState(getTodayString());
  const [newFrequency, setNewFrequency] = useState<number | ''>(3);
  const [newCategory, setNewCategory] = useState('');
  const [newNotes, setNewNotes] = useState('');

  // Update Date Modal State
  const [customDate, setCustomDate] = useState(getTodayString());
  const [updateNote, setUpdateNote] = useState('');

  // Edit Tracker Form State
  const [editTitle, setEditTitle] = useState('');
  const [editFrequency, setEditFrequency] = useState<number | ''>('');
  const [editCategory, setEditCategory] = useState('');
  const [editNotes, setEditNotes] = useState('');

  const handleCreateTracker = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    onAddTracker({
      title: newTitle.trim(),
      lastDate: newLastDate || getTodayString(),
      frequencyDays: typeof newFrequency === 'number' && newFrequency > 0 ? newFrequency : undefined,
      category: newCategory.trim() || undefined,
      notes: newNotes.trim() || undefined,
    });

    setNewTitle('');
    setNewLastDate(getTodayString());
    setNewFrequency(3);
    setNewCategory('');
    setNewNotes('');
    setShowAddModal(false);
  };

  const handleQuickMarkToday = (tracker: TrackerType) => {
    onUpdateTrackerDate(tracker.id, getTodayString(), 'Marked done today');
  };

  const openUpdateModal = (tracker: TrackerType) => {
    setShowUpdateModalFor(tracker);
    setCustomDate(getTodayString());
    setUpdateNote('');
  };

  const submitCustomDateUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!showUpdateModalFor || !customDate) return;
    onUpdateTrackerDate(showUpdateModalFor.id, customDate, updateNote.trim() || undefined);
    setShowUpdateModalFor(null);
  };

  const openEditModal = (tracker: TrackerType) => {
    setEditingTracker(tracker);
    setEditTitle(tracker.title);
    setEditFrequency(tracker.frequencyDays ?? '');
    setEditCategory(tracker.category || '');
    setEditNotes(tracker.notes || '');
  };

  const submitEditTracker = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTracker || !editTitle.trim()) return;
    onEditTracker(editingTracker.id, {
      title: editTitle.trim(),
      frequencyDays: typeof editFrequency === 'number' && editFrequency > 0 ? editFrequency : undefined,
      category: editCategory.trim() || undefined,
      notes: editNotes.trim() || undefined,
    });
    setEditingTracker(null);
  };

  const overdueCount = trackers.filter(
    (t) => computeTrackerStatus(t.lastDate, t.frequencyDays).state === 'danger'
  ).length;

  const dueSoonCount = trackers.filter(
    (t) => computeTrackerStatus(t.lastDate, t.frequencyDays).state === 'warning'
  ).length;

  return (
    <div className="section-container">
      {/* Header & Overview */}
      <div className="summary-card">
        <div className="summary-header">
          <div>
            <h2 className="section-title">Last Date Tracker</h2>
            <p className="section-desc">
              Track recurring maintenance & tasks you often forget when you last did (e.g. pump, filters, car wash)
            </p>
          </div>
          <button
            type="button"
            className="primary-button"
            onClick={() => setShowAddModal(true)}
            aria-label="Create new routine tracker"
          >
            <PlusIcon size={18} />
            <span>New Tracker</span>
          </button>
        </div>

        <div className="tracker-stat-pills" role="status">
          <div className="stat-pill">
            <span className="stat-num">{trackers.length}</span>
            <span className="stat-lbl">Trackers</span>
          </div>
          {overdueCount > 0 && (
            <div className="stat-pill danger">
              <span className="stat-num">{overdueCount}</span>
              <span className="stat-lbl">Overdue</span>
            </div>
          )}
          {dueSoonCount > 0 && (
            <div className="stat-pill warning">
              <span className="stat-num">{dueSoonCount}</span>
              <span className="stat-lbl">Due Soon</span>
            </div>
          )}
        </div>
      </div>

      {/* Tracker Cards List */}
      <div className="tracker-grid" role="list">
        {trackers.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon-box">
              <CalendarIcon size={32} />
            </div>
            <p className="empty-title">No activity trackers yet</p>
            <p className="empty-subtitle">
              Add your first recurring routine like "House Water Pump" to easily remember when you last ran it.
            </p>
            <button
              type="button"
              className="primary-button mt-4"
              onClick={() => setShowAddModal(true)}
              aria-label="Create your first tracker"
            >
              <PlusIcon size={18} />
              <span>Create Tracker</span>
            </button>
          </div>
        ) : (
          trackers.map((tracker) => {
            const status = computeTrackerStatus(tracker.lastDate, tracker.frequencyDays);
            const relativeTime = getRelativeTimeText(tracker.lastDate);
            const formattedDate = formatReadableDate(tracker.lastDate);
            const isDoneToday = getDaysDifference(tracker.lastDate) === 0;

            return (
              <div
                key={tracker.id}
                className={`tracker-card status-${status.state}`}
                role="listitem"
              >
                <div className="tracker-card-header">
                  <div className="tracker-title-group">
                    {tracker.category && (
                      <span className="category-badge">{tracker.category}</span>
                    )}
                    <h3 className="tracker-title">{tracker.title}</h3>
                  </div>

                  <span className={`status-badge ${status.state}`} role="status">
                    {status.state === 'danger' && <AlertCircleIcon size={13} />}
                    {status.label}
                  </span>
                </div>

                {tracker.notes && (
                  <p className="tracker-notes">{tracker.notes}</p>
                )}

                <div className="tracker-meta-panel">
                  <div className="meta-box">
                    <span className="meta-label">Last Performed</span>
                    <div className="meta-value-row">
                      <span className="meta-relative">{relativeTime}</span>
                      <span className="meta-date">({formattedDate})</span>
                    </div>
                  </div>

                  {tracker.frequencyDays && (
                    <div className="meta-box right">
                      <span className="meta-label">Target Frequency</span>
                      <span className="meta-frequency">
                        Every {tracker.frequencyDays} days
                      </span>
                    </div>
                  )}
                </div>

                {/* Primary Action Row */}
                <div className="tracker-actions-row">
                  <button
                    type="button"
                    className={`btn-action-primary ${isDoneToday ? 'done-today' : ''}`}
                    onClick={() => handleQuickMarkToday(tracker)}
                    aria-label={`Mark ${tracker.title} as completed today`}
                    title="Mark as completed today"
                  >
                    <CheckIcon size={16} />
                    <span>{isDoneToday ? 'Ran Today ✓' : 'Done Today'}</span>
                  </button>

                  <button
                    type="button"
                    className="btn-action-secondary"
                    onClick={() => openUpdateModal(tracker)}
                    aria-label={`Set custom date for ${tracker.title}`}
                    title="Change or set custom date"
                  >
                    <CalendarIcon size={15} />
                    <span>Set Date</span>
                  </button>

                  <button
                    type="button"
                    className="btn-action-icon"
                    onClick={() => setShowHistoryFor(tracker)}
                    aria-label={`View history for ${tracker.title}`}
                    title="View history logs"
                  >
                    <HistoryIcon size={16} />
                  </button>

                  <button
                    type="button"
                    className="btn-action-icon"
                    onClick={() => openEditModal(tracker)}
                    aria-label={`Edit ${tracker.title}`}
                    title="Edit tracker details"
                  >
                    <EditIcon size={16} />
                  </button>

                  <button
                    type="button"
                    className="btn-action-icon danger"
                    onClick={() => onDeleteTracker(tracker.id)}
                    aria-label={`Delete ${tracker.title}`}
                    title="Delete tracker"
                  >
                    <TrashIcon size={16} />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* MODAL: ADD TRACKER */}
      {showAddModal && (
        <div
          className="modal-backdrop"
          onClick={() => setShowAddModal(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-tracker-title"
        >
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 id="add-tracker-title" className="modal-title">New Last Date Tracker</h3>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setShowAddModal(false)}
                aria-label="Close modal"
              >
                <CloseIcon size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateTracker} className="modal-form">
              <div className="form-field">
                <label htmlFor="new-tracker-title" className="field-label">Activity Name *</label>
                <input
                  id="new-tracker-title"
                  type="text"
                  className="text-input"
                  placeholder="e.g. House Water Pump, Car Wash, AC Filter"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  autoFocus
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-field">
                  <label htmlFor="new-tracker-date" className="field-label">Last Run Date *</label>
                  <input
                    id="new-tracker-date"
                    type="date"
                    className="text-input"
                    value={newLastDate}
                    onChange={(e) => setNewLastDate(e.target.value)}
                    required
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="new-tracker-freq" className="field-label">Repeat Every (Days)</label>
                  <input
                    id="new-tracker-freq"
                    type="number"
                    min="1"
                    className="text-input"
                    placeholder="e.g. 3 or 4"
                    value={newFrequency}
                    onChange={(e) =>
                      setNewFrequency(e.target.value ? Number(e.target.value) : '')
                    }
                  />
                </div>
              </div>

              <div className="form-field">
                <label htmlFor="new-tracker-cat" className="field-label">Category (optional)</label>
                <input
                  id="new-tracker-cat"
                  type="text"
                  className="text-input"
                  placeholder="e.g. Home, Vehicle, Health"
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                />
              </div>

              <div className="form-field">
                <label htmlFor="new-tracker-notes" className="field-label">Notes or Instructions (optional)</label>
                <textarea
                  id="new-tracker-notes"
                  className="text-input textarea"
                  rows={2}
                  placeholder="e.g. Run for 20 mins until overhead tank fills up"
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                />
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setShowAddModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="primary-button"
                  disabled={!newTitle.trim()}
                >
                  Save Tracker
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: UPDATE DATE */}
      {showUpdateModalFor && (
        <div
          className="modal-backdrop"
          onClick={() => setShowUpdateModalFor(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="update-date-title"
        >
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 id="update-date-title" className="modal-title">
                Update Date: {showUpdateModalFor.title}
              </h3>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setShowUpdateModalFor(null)}
                aria-label="Close modal"
              >
                <CloseIcon size={18} />
              </button>
            </div>

            <form onSubmit={submitCustomDateUpdate} className="modal-form">
              <div className="form-field">
                <label htmlFor="update-date-input" className="field-label">Date Performed</label>
                <input
                  id="update-date-input"
                  type="date"
                  className="text-input"
                  value={customDate}
                  onChange={(e) => setCustomDate(e.target.value)}
                  required
                />
              </div>

              <div className="form-field">
                <label htmlFor="update-note-input" className="field-label">Note (optional)</label>
                <input
                  id="update-note-input"
                  type="text"
                  className="text-input"
                  placeholder="e.g. Ran pump for 25 mins, water filled completely"
                  value={updateNote}
                  onChange={(e) => setUpdateNote(e.target.value)}
                />
              </div>

              <div className="quick-date-buttons">
                <button
                  type="button"
                  className="quick-chip"
                  onClick={() => setCustomDate(getTodayString())}
                >
                  Today
                </button>
                <button
                  type="button"
                  className="quick-chip"
                  onClick={() => {
                    const d = new Date();
                    d.setDate(d.getDate() - 1);
                    setCustomDate(
                      `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
                        d.getDate()
                      ).padStart(2, '0')}`
                    );
                  }}
                >
                  Yesterday
                </button>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setShowUpdateModalFor(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="primary-button">
                  Save Date
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: HISTORY LOGS */}
      {showHistoryFor && (
        <div
          className="modal-backdrop"
          onClick={() => setShowHistoryFor(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="history-title"
        >
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h3 id="history-title" className="modal-title">{showHistoryFor.title} History</h3>
                <span className="modal-subtitle">Log of past runs</span>
              </div>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setShowHistoryFor(null)}
                aria-label="Close history modal"
              >
                <CloseIcon size={18} />
              </button>
            </div>

            <div className="history-list" role="list">
              {!showHistoryFor.history || showHistoryFor.history.length === 0 ? (
                <p className="empty-subtitle py-4">No past history recorded yet.</p>
              ) : (
                showHistoryFor.history
                  .slice()
                  .reverse()
                  .map((entry) => (
                    <div key={entry.id} className="history-item" role="listitem">
                      <div className="history-info">
                        <span className="history-date">
                          {formatReadableDate(entry.date)}
                        </span>
                        <span className="history-relative">
                          ({getRelativeTimeText(entry.date)})
                        </span>
                        {entry.note && (
                          <p className="history-note">{entry.note}</p>
                        )}
                      </div>
                      <button
                        type="button"
                        className="btn-action-icon danger"
                        onClick={() =>
                          onDeleteHistoryEntry(showHistoryFor.id, entry.id)
                        }
                        aria-label={`Delete history entry for ${entry.date}`}
                        title="Delete log"
                      >
                        <TrashIcon size={14} />
                      </button>
                    </div>
                  ))
              )}
            </div>

            <div className="modal-actions">
              <button
                type="button"
                className="primary-button w-full"
                onClick={() => setShowHistoryFor(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: EDIT TRACKER DETAILS */}
      {editingTracker && (
        <div
          className="modal-backdrop"
          onClick={() => setEditingTracker(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-tracker-title"
        >
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 id="edit-tracker-title" className="modal-title">Edit Tracker</h3>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setEditingTracker(null)}
                aria-label="Close edit modal"
              >
                <CloseIcon size={18} />
              </button>
            </div>

            <form onSubmit={submitEditTracker} className="modal-form">
              <div className="form-field">
                <label htmlFor="edit-title-input" className="field-label">Activity Name *</label>
                <input
                  id="edit-title-input"
                  type="text"
                  className="text-input"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-field">
                  <label htmlFor="edit-freq-input" className="field-label">Repeat Every (Days)</label>
                  <input
                    id="edit-freq-input"
                    type="number"
                    min="1"
                    className="text-input"
                    value={editFrequency}
                    onChange={(e) =>
                      setEditFrequency(e.target.value ? Number(e.target.value) : '')
                    }
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="edit-cat-input" className="field-label">Category</label>
                  <input
                    id="edit-cat-input"
                    type="text"
                    className="text-input"
                    value={editCategory}
                    onChange={(e) => setEditCategory(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-field">
                <label htmlFor="edit-notes-input" className="field-label">Notes</label>
                <textarea
                  id="edit-notes-input"
                  className="text-input textarea"
                  rows={2}
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                />
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setEditingTracker(null)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="primary-button"
                  disabled={!editTitle.trim()}
                >
                  Update
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
