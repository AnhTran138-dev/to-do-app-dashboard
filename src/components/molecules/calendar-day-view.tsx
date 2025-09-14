import * as React from "react";
import { cn } from "@/lib/utils";
import { Card, CardHeader } from "@/components/ui/card";
import { TaskCard } from "./task-card";
import type { Task } from "@/features/models/index.model";
import { format } from "date-fns";
import { vi } from "date-fns/locale";
import type { TaskStatus } from "@/features/enums/index.enum";

interface CalendarDayViewProps {
  selectedDate: Date;
  tasks: Task[];
  onTaskEdit?: (task: Task) => void;
  onTaskStatusChange?: (taskId: string, status: TaskStatus) => void;
  className?: string;
}

export const CalendarDayView: React.FC<CalendarDayViewProps> = ({
  selectedDate,
  tasks,
  onTaskEdit,
  onTaskStatusChange,
  className,
}) => {
  // Group tasks by hour for better visualization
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
        // Tasks without specific time go to current hour or 9 AM as default
        const defaultHour = new Date().getHours();
        grouped[defaultHour].push(task);
      }
    });

    return grouped;
  };

  const groupedTasks = groupTasksByHour(tasks);
  const currentHour = new Date().getHours();

  return (
    <div className={cn("h-full overflow-auto custom-scrollbar", className)}>
      <Card className="bg-gray-800/50 border-gray-700 mb-4">
        <CardHeader className="pb-3">
          <h3 className="text-lg font-semibold text-white">
            {format(selectedDate, "EEEE, dd MMMM yyyy", { locale: vi })}
          </h3>
          <p className="text-sm text-gray-400">
            {tasks.length} task{tasks.length !== 1 ? "s" : ""} trong ngày
          </p>
        </CardHeader>
      </Card>

      <div className="space-y-1">
        {Array.from({ length: 24 }, (_, i) => i).map((hour) => {
          const hourTasks = groupedTasks[hour];
          const isCurrentHour =
            hour === currentHour &&
            format(selectedDate, "yyyy-MM-dd") ===
              format(new Date(), "yyyy-MM-dd");

          return (
            <div
              key={hour}
              className={cn(
                "flex border-l-2 border-gray-700 min-h-[60px]",
                isCurrentHour && "border-l-primary bg-primary/5"
              )}
            >
              <div className="w-16 flex-shrink-0 p-2 text-right">
                <span
                  className={cn(
                    "text-sm font-medium",
                    isCurrentHour ? "text-primary" : "text-gray-400"
                  )}
                >
                  {hour.toString().padStart(2, "0")}:00
                </span>
              </div>

              <div className="flex-1 p-2 space-y-2">
                {hourTasks.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onEdit={onTaskEdit}
                    onStatusChange={onTaskStatusChange}
                    className="mb-2"
                  />
                ))}
                {hourTasks.length === 0 && (
                  <div className="h-10 border border-dashed border-gray-600 rounded-md flex items-center justify-center text-gray-500 text-xs">
                    Không có task
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
