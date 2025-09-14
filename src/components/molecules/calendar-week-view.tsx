import * as React from "react";
import { cn } from "@/lib/utils";
import { useResponsive } from "@/hooks/use-responsive";
import type { Task } from "@/features/models/index.model";
import { format, startOfWeek, addDays, isSameDay } from "date-fns";
import { vi } from "date-fns/locale";

interface CalendarWeekViewProps {
  selectedDate: Date;
  tasks: Task[];
  onDateSelect: (date: Date) => void;
  onTaskEdit?: (task: Task) => void;
  className?: string;
}

export const CalendarWeekView: React.FC<CalendarWeekViewProps> = ({
  selectedDate,
  tasks,
  onDateSelect,
  onTaskEdit,
  className,
}) => {
  const { isMobile, isTablet } = useResponsive();
  const isMobileView = isMobile || isTablet;
  const weekStart = startOfWeek(selectedDate, { weekStartsOn: 1 }); // Monday start
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  const getTasksForDate = (date: Date): Task[] => {
    return tasks.filter((task) => {
      if (task.startTime) {
        return isSameDay(new Date(task.startTime), date);
      }
      if (task.deadline) {
        return isSameDay(new Date(task.deadline), date);
      }
      return isSameDay(new Date(task.createdAt), date);
    });
  };

  // Group tasks by hour for each day
  const groupTasksByHour = (tasks: Task[]): Record<number, Task[]> => {
    const grouped: Record<number, Task[]> = {};

    // Initialize all hours
    for (let i = 0; i < 24; i++) {
      grouped[i] = [];
    }

    tasks.forEach((task) => {
      if (task.startTime) {
        const hour = new Date(task.startTime).getHours();
        grouped[hour].push(task);
      } else {
        // Tasks without specific time go to 9 AM as default
        const defaultHour = 9;
        grouped[defaultHour].push(task);
      }
    });

    return grouped;
  };

  const isToday = (date: Date): boolean => {
    return isSameDay(date, new Date());
  };

  const isSelected = (date: Date): boolean => {
    return isSameDay(date, selectedDate);
  };

  const currentHour = new Date().getHours();

  // Mobile Timeline Layout
  const renderMobileTimeline = () => {
    const selectedDayTasks = getTasksForDate(selectedDate);
    const groupedTasks = groupTasksByHour(selectedDayTasks);

    return (
      <div className={cn("h-full flex flex-col bg-gray-900", className)}>
        {/* Mobile day selector */}
        <div className="flex-shrink-0 p-3 border-b border-gray-700 bg-gray-800/50">
          <div className="flex space-x-2 overflow-x-auto pb-1">
            {weekDays.map((day) => {
              const dayTasks = getTasksForDate(day);
              return (
                <div
                  key={day.toISOString()}
                  className={cn(
                    "flex-shrink-0 px-1.5 py-1 rounded-lg cursor-pointer transition-colors text-center border flex-1",
                    isToday(day) && "bg-primary text-white border-primary",
                    isSelected(day) &&
                      !isToday(day) &&
                      "bg-primary/20 text-primary border-primary/50",
                    !isToday(day) &&
                      !isSelected(day) &&
                      "bg-gray-700/30 text-gray-300 border-gray-600 hover:bg-gray-600/50"
                  )}
                  onClick={() => onDateSelect(day)}
                >
                  <div className="text-[10px] font-medium mb-1">
                    {format(day, "EE", { locale: vi })}
                  </div>
                  <div className="text-sm font-bold">{format(day, "d")}</div>
                  {dayTasks.length > 0 && (
                    <div className="text-[10px] opacity-75 mt-1">
                      {dayTasks.length}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Selected day info */}
        <div className="flex-shrink-0 p-3 border-b border-gray-700 bg-gray-800/30">
          <h3 className="text-base font-semibold text-white">
            {format(selectedDate, "EEEE, dd/MM/yyyy", { locale: vi })}
          </h3>
          <p className="text-xs text-gray-400 mt-1">
            {selectedDayTasks.length} task
            {selectedDayTasks.length !== 1 ? "s" : ""}
          </p>
        </div>

        {/* Mobile timeline for selected day */}
        <div className="flex-1 overflow-auto">
          {selectedDayTasks.length > 0 ? (
            <div className="p-3 space-y-2">
              {Array.from({ length: 24 }, (_, hour) => {
                const hourTasks = groupedTasks[hour];
                const isCurrentHour =
                  hour === currentHour && isToday(selectedDate);

                if (hourTasks.length === 0) return null;

                return (
                  <div
                    key={hour}
                    className={cn(
                      "flex items-start space-x-3 p-3 rounded-lg border",
                      isCurrentHour
                        ? "bg-primary/10 border-primary/30"
                        : "bg-gray-800/30 border-gray-700"
                    )}
                  >
                    <div className="flex-shrink-0 w-12 text-right">
                      <span
                        className={cn(
                          "text-xs font-medium",
                          isCurrentHour ? "text-primary" : "text-gray-400"
                        )}
                      >
                        {hour.toString().padStart(2, "0")}:00
                      </span>
                    </div>

                    <div className="flex-1 space-y-2 min-w-0">
                      {hourTasks.map((task) => (
                        <div
                          key={task.id}
                          onClick={() => onTaskEdit?.(task)}
                          className="bg-gray-700/40 text-gray-300 p-2.5 rounded-md cursor-pointer hover:bg-gray-600/50 transition-colors border border-gray-600/50"
                        >
                          <div className="font-medium text-sm mb-1 truncate">
                            {task.title}
                          </div>
                          <div className="text-xs text-gray-400 line-clamp-2">
                            {task.description}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-center p-6">
              <div className="w-16 h-16 bg-gray-700/50 rounded-full flex items-center justify-center mb-4">
                <svg
                  className="w-8 h-8 text-gray-500"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
              </div>
              <div className="text-gray-400 text-base font-medium mb-2">
                Không có task nào
              </div>
              <div className="text-gray-500 text-sm">
                Hãy tạo task cho ngày này
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  // Desktop Grid Layout
  const renderDesktopGrid = () => {
    return (
      <div className={cn("h-full flex flex-col", className)}>
        {/* Week header with day names and dates */}
        <div className="flex border-b border-gray-700 flex-shrink-0 mr-0 sm:mr-2">
          {/* Time column header */}
          <div className="w-12 sm:w-16 flex-shrink-0 p-1 sm:p-2 border-r border-gray-700">
            <span className="text-xs text-gray-400 font-medium">Giờ</span>
          </div>

          {/* Day headers */}
          {weekDays.map((day) => {
            const dayTasks = getTasksForDate(day);
            return (
              <div
                key={day.toISOString()}
                className={cn(
                  "flex-1 p-1 sm:p-0.5 text-center cursor-pointer hover:bg-gray-700/50 transition-colors border-r border-gray-700/50 last:border-r-0 min-w-0 ",
                  isToday(day) && "bg-primary/10 text-primary",
                  isSelected(day) && "bg-primary/20 border-primary"
                )}
                onClick={() => onDateSelect(day)}
              >
                <div className="text-xs text-gray-400 mb-1">
                  {format(day, "EEE", { locale: vi })}
                </div>
                <div
                  className={cn(
                    "text-sm font-semibold",
                    isToday(day) ? "text-primary" : "text-white"
                  )}
                >
                  {format(day, "d")}
                </div>
                {dayTasks.length > 0 && (
                  <div className="text-xs text-gray-400 mt-1 hidden sm:block">
                    {dayTasks.length} tasks
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Time grid */}
        <div className="flex-1 overflow-auto custom-scrollbar">
          {Array.from({ length: 24 }, (_, hour) => {
            const isCurrentHour = hour === currentHour;

            return (
              <div
                key={hour}
                className={cn(
                  "flex h-[60px] border-b border-gray-700/50",
                  isCurrentHour && "bg-primary/5"
                )}
              >
                {/* Time label */}
                <div className="w-12 sm:w-16 flex-shrink-0 p-1 sm:p-2 text-right border-r border-gray-700">
                  <span
                    className={cn(
                      "text-xs font-medium",
                      isCurrentHour ? "text-primary" : "text-gray-400"
                    )}
                  >
                    {hour.toString().padStart(2, "0")}:00
                  </span>
                </div>

                {/* Day columns */}
                {weekDays.map((day) => {
                  const dayTasks = getTasksForDate(day);
                  const groupedTasks = groupTasksByHour(dayTasks);
                  const hourTasks = groupedTasks[hour];
                  const isDayToday = isToday(day);
                  const isDaySelected = isSelected(day);

                  return (
                    <div
                      key={`${day.toISOString()}-${hour}`}
                      className={cn(
                        "flex-1 p-0.5 sm:p-1 border-r border-gray-700/50 last:border-r-0 h-[60px] overflow-hidden min-w-0",
                        isCurrentHour && isDayToday && "bg-primary/10",
                        isDaySelected && "bg-primary/5"
                      )}
                    >
                      {hourTasks.length > 0 ? (
                        <div className="h-full overflow-hidden">
                          {hourTasks.slice(0, 1).map((task) => (
                            <div
                              key={task.id}
                              onClick={() => onTaskEdit?.(task)}
                              className="text-xs bg-gray-700/50 text-gray-300 p-0.5 sm:p-1 rounded cursor-pointer hover:bg-gray-600/50 transition-colors w-full"
                            >
                              <div className="font-medium truncate text-[9px] sm:text-[10px] leading-tight">
                                {task.title}
                              </div>
                            </div>
                          ))}
                          {hourTasks.length > 1 && (
                            <div className="text-[8px] sm:text-[10px] text-gray-400 text-center mt-0.5">
                              +{hourTasks.length - 1}
                            </div>
                          )}
                        </div>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return isMobileView ? renderMobileTimeline() : renderDesktopGrid();
};
