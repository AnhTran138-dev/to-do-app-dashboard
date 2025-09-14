import * as React from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { TaskCard } from "@/components/molecules/task-card";
import { cn } from "@/lib/utils";
import type { Task } from "@/features/models/index.model";
import type { TaskStatus } from "@/features/enums/index.enum";
import { useDroppable } from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import type { LucideIcon } from "lucide-react";

interface TaskColumnProps {
  status: TaskStatus;
  icon: LucideIcon;
  tasks: Task[];
  title: string;
  className?: string;
  onEditTask?: (task: Task) => void;
  pendingUpdates?: Set<string>;
  onStatusChange?: (taskId: string, newStatus: TaskStatus) => void;
}

const statusConfig = {
  PENDING: {
    bgColor: " bg-gray-900/20",
    borderColor: "border-gray-200 border-gray-800",
    headerColor: "bg-gray-100 bg-gray-800/50",
    titleColor: "text-gray-700 text-gray-300",
  },
  IN_PROGRESS: {
    bgColor: " bg-blue-900/20",
    borderColor: "border-blue-200 border-blue-800",
    headerColor: "bg-blue-100 bg-blue-800/50",
    titleColor: "text-blue-700 text-blue-300",
  },
  COMPLETED: {
    bgColor: " bg-green-900/20",
    borderColor: "border-green-200 border-green-800",
    headerColor: "bg-green-100 bg-green-800/50",
    titleColor: "text-green-700 text-green-300",
  },
  CANCELLED: {
    bgColor: "bg-red-900/20",
    borderColor: "border-red-200 border-red-800",
    headerColor: "bg-red-100 bg-red-800/50",
    titleColor: "text-red-700 text-red-300",
  },
} as const;

export const TaskColumn: React.FC<TaskColumnProps> = ({
  status,
  icon: Icon,
  tasks,
  title,
  className,
  onEditTask,
  pendingUpdates = new Set(),
  onStatusChange,
}) => {
  const config = statusConfig[status];
  const taskIds = tasks.map((task) => task.id);

  const { setNodeRef, isOver } = useDroppable({
    id: status,
  });

  return (
    <div className={cn("flex flex-col h-full mt-4", className)}>
      <Card
        className={cn(
          "flex-1 flex flex-col transition-all duration-200",
          config.bgColor,
          config.borderColor,
          isOver && "ring-2 ring-primary ring-offset-2"
        )}
      >
        <CardHeader className={cn("pb-3")}>
          <div className="flex items-center justify-between">
            <div className={cn("flex items-center", config.titleColor)}>
              <Icon className="h-4 w-4 mr-2" />
              <h2 className={cn("font-semibold text-base", config.titleColor)}>
                {title}
              </h2>
            </div>
            <span className={cn("text-sm font-medium", config.titleColor)}>
              {tasks.length}
            </span>
          </div>
        </CardHeader>

        <CardContent className="flex-1 pt-0">
          <div
            ref={setNodeRef}
            className="space-y-2 md:space-y-3 min-h-[150px] sm:min-h-[200px] md:min-h-[400px] p-1 md:p-0"
          >
            <SortableContext
              items={taskIds}
              strategy={verticalListSortingStrategy}
            >
               {tasks.map((task) => (
                 <TaskCard 
                   key={task.id} 
                   task={task} 
                   onEdit={onEditTask}
                   isPending={pendingUpdates.has(task.id)}
                   onStatusChange={onStatusChange}
                 />
               ))}
            </SortableContext>

            {tasks.length === 0 && (
              <div className="flex items-center justify-center h-24 md:h-32 text-muted-foreground text-xs md:text-sm text-center px-2">
                No tasks in this column
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
