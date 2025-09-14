import * as React from 'react';
import { cn } from '@/lib/utils';
import type { CalendarViewMode } from '@/components/atoms/calendar-view-toggle';
import { CalendarDayView } from '@/components/molecules/calendar-day-view';
import { CalendarWeekView } from '@/components/molecules/calendar-week-view';
import { CalendarMonthView } from '@/components/molecules/calendar-month-view';
import { CalendarTaskSidebar } from '@/components/molecules/calendar-task-sidebar';
import { Button } from '@/components/ui/button';
import { useResponsive } from '@/hooks/use-responsive';
import type { Task } from '@/features/models/index.model';
import type { TaskStatus } from '@/features/enums/index.enum';
import { isSameDay } from 'date-fns';
import { SidebarOpen } from 'lucide-react';

interface CalendarViewProps {
  tasks: Task[];
  selectedDate: Date;
  viewMode: CalendarViewMode;
  onTaskStatusChange?: (taskId: string, status: TaskStatus) => void;
  className?: string;
}

export const CalendarView: React.FC<CalendarViewProps> = ({
  tasks,
  selectedDate,
  viewMode,
  onTaskStatusChange,
  className,
}) => {
  const [sidebarOpen, setSidebarOpen] = React.useState<boolean>(false);
  const [internalSelectedDate, setInternalSelectedDate] = React.useState<Date>(selectedDate);
  
  const { isMobile, isTablet } = useResponsive();

  // Update internal selected date when prop changes
  React.useEffect(() => {
    setInternalSelectedDate(selectedDate);
  }, [selectedDate]);

  // Filter tasks for selected date
  const getTasksForDate = React.useCallback((date: Date): Task[] => {
    return tasks.filter(task => {
      if (task.startTime) {
        return isSameDay(new Date(task.startTime), date);
      }
      if (task.deadline) {
        return isSameDay(new Date(task.deadline), date);
      }
      return isSameDay(new Date(task.createdAt), date);
    });
  }, [tasks]);

  const selectedDateTasks = React.useMemo(() => {
    return getTasksForDate(internalSelectedDate);
  }, [getTasksForDate, internalSelectedDate]);

  // Handle date selection
  const handleDateSelect = React.useCallback((date: Date) => {
    setInternalSelectedDate(date);
    // Auto-open sidebar when date is selected on mobile/tablet
    if (isMobile || isTablet) {
      setSidebarOpen(true);
    }
  }, [isMobile, isTablet]);

  // Close sidebar
  const handleSidebarClose = React.useCallback(() => {
    setSidebarOpen(false);
  }, []);

  // Render calendar content based on view mode
  const renderCalendarContent = (): React.ReactNode => {
    const commonProps = {
      selectedDate: internalSelectedDate,
      tasks,
      onTaskStatusChange,
    };

    switch (viewMode) {
      case 'day':
        return (
          <CalendarDayView
            {...commonProps}
            tasks={selectedDateTasks}
            className="flex-1"
          />
        );
      case 'week':
        return (
          <CalendarWeekView
            {...commonProps}
            onDateSelect={handleDateSelect}
            className="flex-1"
          />
        );
      case 'month':
        return (
          <CalendarMonthView
            {...commonProps}
            onDateSelect={handleDateSelect}
            className="flex-1"
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className={cn('flex h-full bg-gray-900 overflow-hidden rounded-lg', className)}>
      {/* Main calendar area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile sidebar toggle */}
        <div className="lg:hidden p-2 sm:p-4 border-b border-gray-700">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setSidebarOpen(true)}
            className="bg-primary/20 border-none text-white hover:bg-gray-700/20 w-full sm:w-auto"
          >
            <SidebarOpen className="h-4 w-4 mr-2" />
            Xem tasks
          </Button>
        </div>

        {/* Calendar content */}
        <div className="flex-1 p-2 sm:p-4 overflow-hidden">
          {renderCalendarContent()}
        </div>
      </div>

      {/* Task sidebar - always visible on desktop, toggle on mobile */}
      <div className={cn(
        'lg:block',
        sidebarOpen ? 'block' : 'hidden'
      )}>
        <CalendarTaskSidebar
          selectedDate={internalSelectedDate}
          tasks={selectedDateTasks}
          isOpen={sidebarOpen}
          onClose={handleSidebarClose}
          onTaskStatusChange={onTaskStatusChange}
        />
      </div>
    </div>
  );
};
