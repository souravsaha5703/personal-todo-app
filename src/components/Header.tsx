import React from 'react';
import type { SectionTab, ThemeMode } from '../types';
import { formatHeaderDate } from '../utils/dateUtils';
import { SunIcon, MoonIcon, ListCheckIcon, CalendarIcon, ClockIcon, HistoryIcon } from './Icons';

interface HeaderProps {
  currentTab: SectionTab;
  onTabChange: (tab: SectionTab) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  dailyPendingCount: number;
  weeklyPendingCount: number;
  trackersDueCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  currentTab,
  onTabChange,
  theme,
  onToggleTheme,
  dailyPendingCount,
  weeklyPendingCount,
  trackersDueCount,
}) => {
  return (
    <header className="app-header">
      <div className="header-top">
        <div className="header-brand">
          <div className="brand-icon-wrapper" aria-hidden="true">
            <ListCheckIcon size={22} className="brand-icon" />
          </div>
          <div>
            <h1 className="brand-title">FlowDo</h1>
            <span className="brand-subtitle">{formatHeaderDate()}</span>
          </div>
        </div>

        <div className="header-actions">
          <button
            type="button"
            className="theme-toggle-btn"
            onClick={onToggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          >
            {theme === 'dark' ? <SunIcon size={19} /> : <MoonIcon size={19} />}
          </button>
        </div>
      </div>

      {/* Web & Desktop Section Navigation */}
      <nav className="desktop-section-nav" aria-label="Desktop section navigation">
        <button
          type="button"
          className={`desktop-tab-btn ${currentTab === 'daily' ? 'active' : ''}`}
          onClick={() => onTabChange('daily')}
          aria-label={`Daily Todos section (${dailyPendingCount} pending)`}
          aria-pressed={currentTab === 'daily'}
        >
          <ListCheckIcon size={17} />
          <span>Daily</span>
          {dailyPendingCount > 0 && (
            <span className="nav-badge count-badge">{dailyPendingCount}</span>
          )}
        </button>

        <button
          type="button"
          className={`desktop-tab-btn ${currentTab === 'weekly' ? 'active' : ''}`}
          onClick={() => onTabChange('weekly')}
          aria-label={`Weekly Tasks section (${weeklyPendingCount} pending)`}
          aria-pressed={currentTab === 'weekly'}
        >
          <CalendarIcon size={17} />
          <span>Weekly</span>
          {weeklyPendingCount > 0 && (
            <span className="nav-badge count-badge">{weeklyPendingCount}</span>
          )}
        </button>

        <button
          type="button"
          className={`desktop-tab-btn ${currentTab === 'tracker' ? 'active' : ''}`}
          onClick={() => onTabChange('tracker')}
          aria-label={`Last Date Tracker section (${trackersDueCount} due)`}
          aria-pressed={currentTab === 'tracker'}
        >
          <ClockIcon size={17} />
          <span>Trackers</span>
          {trackersDueCount > 0 && (
            <span className="nav-badge alert-badge">{trackersDueCount}</span>
          )}
        </button>

        <button
          type="button"
          className={`desktop-tab-btn ${currentTab === 'history' ? 'active' : ''}`}
          onClick={() => onTabChange('history')}
          aria-label="Completed task history section"
          aria-pressed={currentTab === 'history'}
        >
          <HistoryIcon size={17} />
          <span>History</span>
        </button>
      </nav>
    </header>
  );
};
