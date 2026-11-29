export function getTodayString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getDateOffsetString(offsetDays: number): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getTomorrowString(): string {
  return getDateOffsetString(1);
}

export function getDayAfterTomorrowString(): string {
  return getDateOffsetString(2);
}

export function formatReadableDate(dateString: string): string {
  if (!dateString) return '';
  const [year, month, day] = dateString.split('-').map(Number);
  if (!year || !month || !day) return dateString;
  const d = new Date(year, month - 1, day);
  return d.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatHeaderDate(): string {
  const now = new Date();
  return now.toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });
}

export function getDaysDifference(fromDateStr: string, toDateStr = getTodayString()): number {
  if (!fromDateStr) return 0;
  const [y1, m1, d1] = fromDateStr.split('-').map(Number);
  const [y2, m2, d2] = toDateStr.split('-').map(Number);
  
  const date1 = new Date(y1, m1 - 1, d1);
  const date2 = new Date(y2, m2 - 1, d2);
  
  const diffTime = date2.getTime() - date1.getTime();
  return Math.round(diffTime / (1000 * 60 * 60 * 24));
}

export function getRelativeTimeText(dateStr: string): string {
  const diff = getDaysDifference(dateStr);
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Yesterday';
  if (diff > 1) return `${diff} days ago`;
  if (diff === -1) return 'Tomorrow';
  return `In ${Math.abs(diff)} days`;
}

export interface TodoDateBadgeInfo {
  label: string;
  type: 'today' | 'tomorrow' | 'day-after' | 'upcoming' | 'overdue';
}

export function formatTodoDateBadge(targetDateStr: string): TodoDateBadgeInfo {
  const diff = getDaysDifference(targetDateStr); // today - targetDate
  
  if (diff === 0) {
    return { label: 'Today', type: 'today' };
  }
  if (diff === -1) {
    return { label: 'Tomorrow', type: 'tomorrow' };
  }
  if (diff === -2) {
    return { label: 'In 2 days', type: 'day-after' };
  }
  if (diff > 0) {
    return { label: `${diff}d overdue`, type: 'overdue' };
  }
  
  // Further in future
  const [year, month, day] = targetDateStr.split('-').map(Number);
  const d = new Date(year, month - 1, day);
  const formatted = d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  return { label: formatted, type: 'upcoming' };
}

export interface TrackerStatus {
  state: 'good' | 'warning' | 'danger' | 'info';
  label: string;
  daysRemaining?: number;
}

export function computeTrackerStatus(lastDateStr: string, frequencyDays?: number): TrackerStatus {
  const diff = getDaysDifference(lastDateStr);

  if (!frequencyDays || frequencyDays <= 0) {
    return {
      state: 'info',
      label: diff === 0 ? 'Done today' : `${diff}d ago`,
    };
  }

  const daysRemaining = frequencyDays - diff;

  if (daysRemaining < 0) {
    return {
      state: 'danger',
      label: `Overdue by ${Math.abs(daysRemaining)}d`,
      daysRemaining,
    };
  } else if (daysRemaining === 0) {
    return {
      state: 'warning',
      label: 'Due today',
      daysRemaining: 0,
    };
  } else if (daysRemaining === 1) {
    return {
      state: 'warning',
      label: 'Due tomorrow',
      daysRemaining: 1,
    };
  } else {
    return {
      state: 'good',
      label: `Due in ${daysRemaining}d`,
      daysRemaining,
    };
  }
}
