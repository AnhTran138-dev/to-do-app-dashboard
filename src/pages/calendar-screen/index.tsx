import * as React from "react";
import { ContentTemplate } from "@/components/template/content";
import {
  CalendarViewToggle,
  type CalendarViewMode,
} from "@/components/atoms/calendar-view-toggle";
import { CalendarNavigation } from "@/components/atoms/calendar-navigation";
import { CalendarView } from "@/components/organisms/calendar-view";
import { useCalendarTasks } from "@/features/hooks/use-calendar-tasks";
import TaskForm from "@/pages/task-screen/components/task-form";
import { Button } from "@/components/ui/button";
import { contentScript } from "@/lib/content-script";
import { Plus } from "lucide-react";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import type { Task } from "@/features/models/index.model";
import type { TaskStatus } from "@/features/enums/index.enum";

const CalendarScreen = () => {
  const [viewMode, setViewMode] = React.useState<CalendarViewMode>("month");
  const [selectedDate, setSelectedDate] = React.useState<Date>(new Date());
 

  // Use calendar tasks hook
  const { tasks, isLoading, error, updateTaskStatus } = useCalendarTasks();

  // Handle task editing
  

  // Handle task status change
  const handleTaskStatusChange = React.useCallback(
    async (taskId: string, status: TaskStatus) => {
      try {
        await updateTaskStatus(taskId, status);
      } catch (error) {
        console.error("Failed to update task status:", error);
      }
    },
    [updateTaskStatus]
  );

  

  // Content for header (navigation and controls only)
  const headerContent = (
    <div className="flex flex-col gap-4 w-full px-4 sm:px-10 py-2 sm:py-4">
      <div className="flex flex-col sm:flex-row items-center sm:items-center justify-start gap-4">
        <CalendarNavigation
          currentDate={selectedDate}
          viewMode={viewMode}
          onDateChange={setSelectedDate}
        />

        <div className="flex items-center gap-2 ">
          <CalendarViewToggle
            currentView={viewMode}
            onViewChange={setViewMode}
            className="flex-1 sm:flex-none"
          />
        </div>
      </div>
    </div>
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-white">Đang tải...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-red-400">Lỗi: {error.message}</div>
      </div>
    );
  }

  return (
    <ContentTemplate
      title="Lịch công việc"
      description="Quản lý lịch công việc của bạn"
      size="2xl"
      content={headerContent}
    >
      <div className="h-full sm:h-[calc(100vh-100px)]">
        <CalendarView
          tasks={tasks}
          selectedDate={selectedDate}
          viewMode={viewMode}
          onTaskStatusChange={handleTaskStatusChange}
        />
      </div>
    </ContentTemplate>
  );
};

export default CalendarScreen;
