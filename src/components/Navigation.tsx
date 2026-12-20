import React from 'react';
import type { SectionTab } from '../types';
import { ListCheckIcon, CalendarIcon, ClockIcon, HistoryIcon } from './Icons';

interface BottomNavProps {
  currentTab: SectionTab;
  onTabChange: (tab: SectionTab) => void;
  dailyPendingCount: number;
  weeklyPendingCount: number;
  trackersDueCount: number;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  currentTab,
  onTabChange,
  dailyPendingCount,
  weeklyPendingCount,
  trackersDueCount,
}) => {
  return (
    <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
      <button
        type="button"
        className={`bottom-nav-item ${currentTab === 'daily' ? 'active' : ''}`}
        onClick={() => onTabChange('daily')}
        aria-label={`Daily Todos section, ${dailyPendingCount} pending`}
        aria-pressed={currentTab === 'daily'}
      >
        <div className="icon-badge-wrapper">
          <ListCheckIcon size={21} />
          {dailyPendingCount > 0 && (
            <span className="nav-pill-badge">{dailyPendingCount}</span>
          )}
        </div>
        <span className="nav-item-label">Daily</span>
      </button>

      <button
        type="button"
        className={`bottom-nav-item ${currentTab === 'weekly' ? 'active' : ''}`}
        onClick={() => onTabChange('weekly')}
        aria-label={`Weekly Tasks section, ${weeklyPendingCount} pending`}
        aria-pressed={currentTab === 'weekly'}
      >
        <div className="icon-badge-wrapper">
          <CalendarIcon size={21} />
          {weeklyPendingCount > 0 && (
            <span className="nav-pill-badge">{weeklyPendingCount}</span>
          )}
        </div>
        <span className="nav-item-label">Weekly</span>
      </button>

      <button
        type="button"
        className={`bottom-nav-item ${currentTab === 'tracker' ? 'active' : ''}`}
        onClick={() => onTabChange('tracker')}
        aria-label={`Routine Trackers section, ${trackersDueCount} due`}
        aria-pressed={currentTab === 'tracker'}
      >
        <div className="icon-badge-wrapper">
          <ClockIcon size={21} />
          {trackersDueCount > 0 && (
            <span className="nav-pill-badge alert">{trackersDueCount}</span>
          )}
        </div>
        <span className="nav-item-label">Trackers</span>
      </button>

      <button
        type="button"
        className={`bottom-nav-item ${currentTab === 'history' ? 'active' : ''}`}
        onClick={() => onTabChange('history')}
        aria-label="Completed task history section"
        aria-pressed={currentTab === 'history'}
      >
        <div className="icon-badge-wrapper">
          <HistoryIcon size={21} />
        </div>
        <span className="nav-item-label">History</span>
      </button>
    </nav>
  );
};
