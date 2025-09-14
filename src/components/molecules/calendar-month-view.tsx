import * as React from "react";
import { cn } from "@/lib/utils";
import { CalendarTaskDot } from "@/components/atoms/calendar-task-dot";
import type { Task } from "@/features/models/index.model";
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  addDays,
  isSameDay,
  isSameMonth,
} from "date-fns";

interface CalendarMonthViewProps {
  selectedDate: Date;
  tasks: Task[];
  onDateSelect: (date: Date) => void;
  className?: string;
}

export const CalendarMonthView: React.FC<CalendarMonthViewProps> = ({
  selectedDate,
  tasks,
  onDateSelect,
  className,
}) => {
  const monthStart = startOfMonth(selectedDate);
  const monthEnd = endOfMonth(selectedDate);
  const calendarStart = startOfWeek(monthStart, { weekStartsOn: 1 });
  const calendarEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });

  // Generate all days to show in calendar
  const calendarDays: Date[] = [];
  let day = calendarStart;
  while (day <= calendarEnd) {
    calendarDays.push(day);
    day = addDays(day, 1);
  }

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

  const getTaskCountByPriority = (dateTasks: Task[]) => {
    const counts = {
      URGENT: dateTasks.filter((t) => t.priority === "URGENT").length,
      HIGH: dateTasks.filter((t) => t.priority === "HIGH").length,
      MEDIUM: dateTasks.filter((t) => t.priority === "MEDIUM").length,
      LOW: dateTasks.filter((t) => t.priority === "LOW").length,
    };
    return counts;
  };

  const isToday = (date: Date): boolean => {
    return isSameDay(date, new Date());
  };

  const isSelected = (date: Date): boolean => {
    return isSameDay(date, selectedDate);
  };

  const isCurrentMonth = (date: Date): boolean => {
    return isSameMonth(date, selectedDate);
  };

  const weekDays = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];

  return (
    <div className={cn("h-full flex flex-col", className)}>
      {/* Month header */}
      <div className="grid grid-cols-7 gap-1 mb-2">
        {weekDays.map((day) => (
          <div
            key={day}
            className="text-center py-2 text-sm font-medium text-gray-400"
          >
            {day}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7 gap-1 flex-1">
        {calendarDays.map((day) => {
          const dayTasks = getTasksForDate(day);
          const priorityCounts = getTaskCountByPriority(dayTasks);
          const totalTasks = dayTasks.length;

          return (
            <div
              key={day.toISOString()}
              className={cn(
                "cursor-pointer transition-all duration-200 hover:shadow-md bg-gray-800/30 border-gray-700 hover:bg-gray-700/50 min-h-[60px] sm:min-h-[100px] md:min-h-[120px] rounded-xl overflow-hidden px-1 py-2",
                isToday(day) &&
                  "ring-2 ring-primary ring-opacity-50 bg-primary/10",
                isSelected(day) && "bg-primary/20 border-primary",
                !isCurrentMonth(day) && "opacity-40"
              )}
              onClick={() => onDateSelect(day)}
            >
              <div className="px-2 h-full flex flex-col">
                <div className="flex items-center justify-between mb-1">
                  <span
                    className={cn(
                      "text-sm font-semibold",
                      isToday(day) ? "text-primary" : "text-white",
                      isSelected(day) && "text-primary",
                      !isCurrentMonth(day) && "text-gray-500"
                    )}
                  >
                    {format(day, "d")}
                  </span>
                  {totalTasks > 0 && (
                    <span className="text-xs text-gray-400 bg-gray-700 px-1.5 py-0.5 rounded-full hidden sm:inline-flex">
                      {totalTasks}
                    </span>
                  )}
                </div>

                <div className="flex-1 space-y-1 overflow-hidden">
                  {/* Priority indicators - more compact for month view */}
                  <div className="flex flex-wrap gap-0.5">
                    {priorityCounts.URGENT > 0 && (
                      <CalendarTaskDot
                        priority="URGENT"
                        className="w-1.5 h-1.5"
                      />
                    )}
                    {priorityCounts.HIGH > 0 && (
                      <CalendarTaskDot
                        priority="HIGH"
                        className="w-1.5 h-1.5"
                      />
                    )}
                    {priorityCounts.MEDIUM > 0 && (
                      <CalendarTaskDot
                        priority="MEDIUM"
                        className="w-1.5 h-1.5"
                      />
                    )}
                    {priorityCounts.LOW > 0 && (
                      <CalendarTaskDot priority="LOW" className="w-1.5 h-1.5" />
                    )}
                  </div>

                  {/* Task previews - very compact for month view */}
                  <div className="space-y-0.5 hidden sm:block">
                    {dayTasks.slice(0, 2).map((task) => (
                      <div
                        key={task.id}
                        className="text-xs text-gray-300 truncate bg-gray-700/50 px-1 py-0.5 rounded text-[10px]"
                      >
                        {task.title}
                      </div>
                    ))}
                    {dayTasks.length > 2 && (
                      <div className="text-xs text-gray-400 text-center text-[10px]">
                        +{dayTasks.length - 2}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
