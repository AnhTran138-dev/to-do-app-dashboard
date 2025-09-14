import * as React from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { TaskCard } from "./task-card";
import { TaskStatusBadge } from "@/components/atoms/task-status-badge";
import type { Task } from "@/features/models/index.model";
import type { TaskStatus } from "@/features/enums/index.enum";
import { format } from "date-fns";
import { vi } from "date-fns/locale";
import { X, Calendar, Plus } from "lucide-react";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogTrigger,
} from "../ui/alert-dialog";
import { contentScript } from "@/lib/content-script";
import TaskForm from "@/pages/task-screen/components/task-form";

interface CalendarTaskSidebarProps {
  selectedDate: Date;
  tasks: Task[];
  isOpen: boolean;
  onClose: () => void;
  onTaskEdit?: (task: Task) => void;
  onTaskStatusChange?: (taskId: string, status: TaskStatus) => void;
  className?: string;
}

export const CalendarTaskSidebar: React.FC<CalendarTaskSidebarProps> = ({
  selectedDate,
  tasks,
  onClose,
  onTaskStatusChange,
  className,
}) => {
  const [isOpen, setIsOpen] = React.useState(false);
  const [editingTask, setEditingTask] = React.useState<Task | null>(null);

  const handleTaskEdit = React.useCallback((task: Task) => {
    setEditingTask(task);
    setIsOpen(true);
  }, []);

  // Handle close form
  const handleClose = React.useCallback(() => {
    setIsOpen(false);
    setEditingTask(null);
  }, []);

  const groupTasksByStatus = (tasks: Task[]): Record<TaskStatus, Task[]> => {
    const grouped = {
      PENDING: [] as Task[],
      IN_PROGRESS: [] as Task[],
      COMPLETED: [] as Task[],
      CANCELLED: [] as Task[],
    };

    tasks.forEach((task) => {
      grouped[task.status].push(task);
    });

    return grouped;
  };

  const groupedTasks = groupTasksByStatus(tasks);
  const totalTasks = tasks.length;
  const completedTasks = groupedTasks.COMPLETED.length;
  const progressPercentage =
    totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const getStatusOrder = (): TaskStatus[] => {
    return ["PENDING", "IN_PROGRESS", "COMPLETED", "CANCELLED"];
  };

  return (
    <>
      {/* Backdrop for mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <div
        className={cn(
          "fixed right-0 top-0 h-full w-full sm:w-96 bg-gray-900 border-l border-gray-700 z-50 transform transition-transform duration-300 ease-in-out flex flex-col",
          "lg:relative lg:transform-none lg:z-auto lg:w-80 xl:w-96",
          isOpen ? "translate-x-0" : "translate-x-full lg:translate-x-0",
          className
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-700 flex-shrink-0">
          <div className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-semibold text-white">Tasks</h2>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="text-gray-400 hover:text-white lg:hidden"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Date and summary */}
        <div className="p-4 border-b border-gray-700 flex-shrink-0">
          <h3 className="text-sm font-medium text-white mb-2">
            {format(selectedDate, "EEEE, dd MMMM yyyy", { locale: vi })}
          </h3>

          {totalTasks > 0 ? (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-400">Tiến độ</span>
                <span className="text-white">
                  {completedTasks}/{totalTasks} tasks
                </span>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-2">
                <div
                  className="bg-primary rounded-full h-2 transition-all duration-300"
                  style={{ width: `${progressPercentage}%` }}
                />
              </div>
              <p className="text-xs text-gray-400">
                {progressPercentage}% hoàn thành
              </p>
            </div>
          ) : (
            <p className="text-sm text-gray-400">
              Không có task nào trong ngày này
            </p>
          )}
        </div>

        {/* New task button */}
        <div className="p-4 border-b border-gray-700 flex-shrink-0">
          <AlertDialog open={isOpen} onOpenChange={setIsOpen}>
            <AlertDialogTrigger asChild>
              <Button className="w-full">
                <Plus className="h-4 w-4" />
                <span className="hidden lg:inline">
                  {contentScript.tasks.features.addTask.title}
                </span>
              </Button>
            </AlertDialogTrigger>

            <AlertDialogContent className="sm:max-w-6xl">
              <TaskForm onClose={handleClose} editingTask={editingTask} />
            </AlertDialogContent>
          </AlertDialog>
        </div>

        {/* Tasks by status */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 min-h-0 h-[200px] custom-scrollbar">
          {getStatusOrder().map((status) => {
            const statusTasks = groupedTasks[status];
            if (statusTasks.length === 0) return null;

            return (
              <div key={status} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <TaskStatusBadge status={status} />
                    <span className="text-sm text-gray-400">
                      ({statusTasks.length})
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  {statusTasks.map((task) => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      onEdit={handleTaskEdit}
                      onStatusChange={onTaskStatusChange}
                      className="border-gray-700"
                    />
                  ))}
                </div>
              </div>
            );
          })}

          {totalTasks === 0 && (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Calendar className="h-12 w-12 text-gray-600 mb-4" />
              <h3 className="text-lg font-medium text-gray-400 mb-2">
                Không có task nào
              </h3>
              <p className="text-sm text-gray-500">
                Hãy tạo task đầu tiên cho ngày này
              </p>
            </div>
          )}
        </div>
      </div>
    </>
  );
};
