import { 
  startOfWeek, 
  endOfWeek, 
  startOfMonth, 
  endOfMonth, 
  addDays, 
  isSameDay,
  isSameMonth,
  isToday as dateFnsIsToday,
  format,
  differenceInDays,
} from 'date-fns';
import { vi } from 'date-fns/locale';
import type { Task } from '@/features/models/index.model';

export interface CalendarDay {
  date: Date;
  isCurrentMonth: boolean;
  isToday: boolean;
  isSelected: boolean;
  tasks: Task[];
}

export interface CalendarWeek {
  days: CalendarDay[];
  weekNumber: number;
}

/**
 * Get calendar days for month view
 */
export const getMonthCalendarDays = (
  currentDate: Date,
  selectedDate: Date,
  tasks: Task[]
): CalendarDay[] => {
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const calendarStart = startOfWeek(monthStart, { weekStartsOn: 1 });
  const calendarEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });

  const days: CalendarDay[] = [];
  let day = calendarStart;

  while (day <= calendarEnd) {
    const dayTasks = getTasksForDate(day, tasks);
    
    days.push({
      date: new Date(day),
      isCurrentMonth: isSameMonth(day, currentDate),
      isToday: dateFnsIsToday(day),
      isSelected: isSameDay(day, selectedDate),
      tasks: dayTasks,
    });

    day = addDays(day, 1);
  }

  return days;
};

/**
 * Get calendar days for week view
 */
export const getWeekCalendarDays = (
  currentDate: Date,
  selectedDate: Date,
  tasks: Task[]
): CalendarDay[] => {
  const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 });
  const days: CalendarDay[] = [];

  for (let i = 0; i < 7; i++) {
    const day = addDays(weekStart, i);
    const dayTasks = getTasksForDate(day, tasks);

    days.push({
      date: day,
      isCurrentMonth: true, // All days in week view are considered current
      isToday: dateFnsIsToday(day),
      isSelected: isSameDay(day, selectedDate),
      tasks: dayTasks,
    });
  }

  return days;
};

/**
 * Get tasks for a specific date
 */
export const getTasksForDate = (date: Date, tasks: Task[]): Task[] => {
  return tasks.filter(task => {
    // Priority: startTime > deadline > createdAt
    if (task.startTime) {
      return isSameDay(new Date(task.startTime), date);
    }
    if (task.deadline) {
      return isSameDay(new Date(task.deadline), date);
    }
    return isSameDay(new Date(task.createdAt), date);
  });
};

/**
 * Format date for display based on view mode
 */
export const formatDateForView = (
  date: Date,
  viewMode: 'day' | 'week' | 'month'
): string => {
  switch (viewMode) {
    case 'day':
      return format(date, 'EEEE, dd MMMM yyyy', { locale: vi });
    case 'week': {
      const weekStart = startOfWeek(date, { weekStartsOn: 1 });
      const weekEnd = endOfWeek(date, { weekStartsOn: 1 });
      return `${format(weekStart, 'dd MMM', { locale: vi })} - ${format(weekEnd, 'dd MMM yyyy', { locale: vi })}`;
    }
    case 'month':
      return format(date, 'MMMM yyyy', { locale: vi });
    default:
      return '';
  }
};

/**
 * Get task priority colors
 */
export const getTaskPriorityColor = (priority: string): string => {
  const colors = {
    LOW: 'bg-gray-500',
    MEDIUM: 'bg-yellow-500',
    HIGH: 'bg-orange-500',
    URGENT: 'bg-red-500',
  };
  return colors[priority as keyof typeof colors] || 'bg-gray-500';
};

/**
 * Group tasks by priority
 */
export const groupTasksByPriority = (tasks: Task[]): Record<string, Task[]> => {
  return tasks.reduce((groups, task) => {
    const priority = task.priority;
    if (!groups[priority]) {
      groups[priority] = [];
    }
    groups[priority].push(task);
    return groups;
  }, {} as Record<string, Task[]>);
};

/**
 * Get task statistics for a date
 */
export const getTaskStats = (tasks: Task[]) => {
  const total = tasks.length;
  const completed = tasks.filter(task => task.status === 'COMPLETED').length;
  const inProgress = tasks.filter(task => task.status === 'IN_PROGRESS').length;
  const pending = tasks.filter(task => task.status === 'PENDING').length;
  const cancelled = tasks.filter(task => task.status === 'CANCELLED').length;

  return {
    total,
    completed,
    inProgress,
    pending,
    cancelled,
    completionRate: total > 0 ? Math.round((completed / total) * 100) : 0,
  };
};

/**
 * Check if date is in the past
 */
export const isPastDate = (date: Date): boolean => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const compareDate = new Date(date);
  compareDate.setHours(0, 0, 0, 0);
  return compareDate < today;
};

/**
 * Get relative time string
 */
export const getRelativeTimeString = (date: Date): string => {
  const today = new Date();
  const diffDays = differenceInDays(date, today);

  if (diffDays === 0) return 'Hôm nay';
  if (diffDays === 1) return 'Ngày mai';
  if (diffDays === -1) return 'Hôm qua';
  if (diffDays > 1 && diffDays <= 7) return `${diffDays} ngày nữa`;
  if (diffDays < -1 && diffDays >= -7) return `${Math.abs(diffDays)} ngày trước`;
  
  return format(date, 'dd/MM/yyyy');
};
