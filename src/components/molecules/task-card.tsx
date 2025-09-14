import * as React from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { TaskPriorityBadge } from "@/components/atoms/task-priority-badge";
import { TaskStatusBadge } from "@/components/atoms/task-status-badge";
import { cn } from "@/lib/utils";
import {
  Clock,
  Calendar,
  Loader2,
  ChevronUp,
  ChevronDown,
  Trash,
} from "lucide-react";
import type { Task } from "@/features/models/index.model";
import { TaskStatus } from "@/features/enums/index.enum";
import { Button } from "@/components/ui/button";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";
import { useTaskMutation } from "@/features/hooks/use-task";

interface TaskCardProps {
  task: Task;
  className?: string;
  onEdit?: (task: Task) => void;
  isPending?: boolean;
  onStatusChange?: (taskId: string, newStatus: TaskStatus) => void;
  onClick?: () => void;
  hiddenStatusControls?: boolean;
  disableDrag?: boolean;
}

export const TaskCard: React.FC<TaskCardProps> = ({
  task,
  className,
  onEdit,
  isPending = false,
  onStatusChange,
  onClick,
  hiddenStatusControls = false,
  disableDrag = false,
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: task.id,
  });

  const { deleteMutation } = useTaskMutation();

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const formatTime = (minutes: number): string => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return `${hours}h ${mins}m`;
    }
    return `${mins}m`;
  };

  const formatDate = (date: Date | null): string => {
    if (!date) return "";
    return new Intl.DateTimeFormat("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(date));
  };

  // Status flow: PENDING → IN_PROGRESS → COMPLETED → CANCELLED
  const statusOrder = [
    TaskStatus.PENDING,
    TaskStatus.IN_PROGRESS,
    TaskStatus.COMPLETED,
    TaskStatus.CANCELLED,
  ];

  const getCurrentStatusIndex = (): number => {
    return statusOrder.indexOf(task.status);
  };

  const getPreviousStatus = (): TaskStatus | null => {
    const currentIndex = getCurrentStatusIndex();
    return currentIndex > 0 ? statusOrder[currentIndex - 1] : null;
  };

  const getNextStatus = (): TaskStatus | null => {
    const currentIndex = getCurrentStatusIndex();
    return currentIndex < statusOrder.length - 1
      ? statusOrder[currentIndex + 1]
      : null;
  };

  const handleStatusUp = (): void => {
    const prevStatus = getPreviousStatus();
    if (prevStatus && onStatusChange) {
      onStatusChange(task.id, prevStatus);
    }
  };

  const handleStatusDown = (): void => {
    const nextStatus = getNextStatus();
    if (nextStatus && onStatusChange) {
      onStatusChange(task.id, nextStatus);
    }
  };

  return (
    <ContextMenu modal={false}>
      <ContextMenuTrigger asChild disabled={isDragging || disableDrag}>
        <Card
          onClick={onClick}
          ref={setNodeRef}
          style={style}
          {...attributes}
          {...listeners}
          className={cn(
            "cursor-grab active:cursor-grabbing transition-all duration-200 hover:shadow-md bg-gray-600/20 text-white border border-gray-700 relative",
            isDragging && "opacity-50 shadow-lg scale-105",
            isPending && "opacity-75 pointer-events-none",
            className
          )}
        >
          <CardHeader className="">
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-semibold text-xs md:text-sm line-clamp-2 flex-1 leading-tight">
                {task.title}
              </h3>
              <TaskPriorityBadge
                priority={task.priority}
                className="shrink-0"
              />
            </div>
            <TaskStatusBadge status={task.status} className="w-fit" />
          </CardHeader>

          <CardContent className="pt-0 space-y-2 md:space-y-3 px-3 md:px-6 pb-3 md:pb-6">
            <p className="text-xs md:text-sm text-muted-foreground line-clamp-2 md:line-clamp-3 leading-tight">
              {task.description}
            </p>

            <div className="flex flex-col gap-1 md:gap-2 text-xs text-muted-foreground">
              <div className="flex items-center gap-1">
                <Clock className="h-3 w-3 shrink-0" />
                <span className="truncate">{formatTime(task.timeToDo)}</span>
              </div>

              {task.deadline && (
                <div className="flex items-center gap-1">
                  <Calendar className="h-3 w-3 shrink-0" />
                  <span className="truncate text-xs">
                    Hạn: {formatDate(task.deadline)}
                  </span>
                </div>
              )}
            </div>

            {task.note && (
              <div className="pt-1 md:pt-2 border-t">
                <p className="text-xs text-muted-foreground italic line-clamp-1 md:line-clamp-2 leading-tight">
                  {task.note}
                </p>
              </div>
            )}
          </CardContent>

          {/* Mobile Status Controls - Only show on mobile and when not pending */}

          {!hiddenStatusControls && !isPending && onStatusChange && (
            <div className="absolute bottom-2 right-2 flex flex-col gap-1 md:hidden">
              {getPreviousStatus() && (
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-6 w-6 bg-black/40 hover:bg-black/60 text-white border-none"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleStatusUp();
                  }}
                  title={`Move to ${getPreviousStatus()
                    ?.toLowerCase()
                    .replace("_", " ")}`}
                >
                  <ChevronUp className="h-3 w-3" />
                </Button>
              )}
              {getNextStatus() && (
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-6 w-6 bg-black/40 hover:bg-black/60 text-white border-none"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleStatusDown();
                  }}
                  title={`Move to ${getNextStatus()
                    ?.toLowerCase()
                    .replace("_", " ")}`}
                >
                  <ChevronDown className="h-3 w-3" />
                </Button>
              )}
            </div>
          )}

          {/* Pending indicator */}
          {isPending && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/20 rounded-lg">
              <Loader2 className="h-4 w-4 animate-spin text-white" />
            </div>
          )}
        </Card>
      </ContextMenuTrigger>

      <ContextMenuContent className="w-52">
        <ContextMenuItem
          inset
          onClick={() => onEdit?.(task)}
          className="flex items-center gap-2"
        >
          <Clock className="h-4 w-4" />
          Cập nhật task
        </ContextMenuItem>

        <ContextMenuItem
          inset
          onClick={() => navigator.clipboard.writeText(task.id)}
          className="flex items-center gap-2"
        >
          <Calendar className="h-4 w-4" />
          Sao chép ID
        </ContextMenuItem>

        <ContextMenuItem
          inset
          onClick={() => deleteMutation.mutate(task.id)}
          className="flex items-center gap-2"
        >
          <Trash className="h-4 w-4" />
          Xóa
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
};
