import React from "react";
import type { Task } from "@/features/models/index.model";
import { TaskStatus } from "@/features/enums/index.enum";
import { TaskColumn } from "@/components/organisms/task-column";
import { useDebouncedUpdateStatus } from "@/features/hooks/use-debounced-update-status";
import { useQueryClient } from "@tanstack/react-query";
import { queryKey } from "@/lib/query-key";
import {
  DndContext,
  type DragEndEvent,
  DragOverlay,
  type DragStartEvent,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  closestCorners,
} from "@dnd-kit/core";
import { TaskCard } from "@/components/molecules/task-card";
import { Check, Clipboard, Clock, XCircle } from "lucide-react";

interface TaskBoardProps {
  tasks?: Task[];
  onEditTask?: (task: Task) => void;
}

const statusColumns = [
  { status: TaskStatus.PENDING, title: "Đang chờ", icon: Clipboard },
  { status: TaskStatus.IN_PROGRESS, title: "Đang thực hiện", icon: Clock },
  { status: TaskStatus.COMPLETED, title: "Đã hoàn thành", icon: Check },
  { status: TaskStatus.CANCELLED, title: "Đã hủy", icon: XCircle },
] as const;

const TaskBoard: React.FC<TaskBoardProps> = ({ tasks = [], onEditTask }) => {
  const [activeTask, setActiveTask] = React.useState<Task | null>(null);
  const [pendingUpdates, setPendingUpdates] = React.useState<Set<string>>(new Set());
  const { debouncedUpdateStatus } = useDebouncedUpdateStatus(300); // 300ms debounce
  const queryClient = useQueryClient();

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(TouchSensor, {
      activationConstraint: {
        delay: 200,
        tolerance: 8,
      },
    })
  );

  const handleDragStart = (event: DragStartEvent): void => {
    const { active } = event;
    const task = tasks.find((t) => t.id === active.id);
    setActiveTask(task || null);
    // Note: No API calls here, only visual feedback for drag preview
  };

  const handleDragEnd = async (event: DragEndEvent): Promise<void> => {
    const { active, over } = event;
    setActiveTask(null);

    // Early return conditions - no API calls for these cases
    if (!over) {
      // Dragged outside any drop zone - no status change
      return;
    }
    
    if (active.id === over.id) {
      // Dropped on same position - no status change needed
      return;
    }

    const taskId = active.id as string;
    const newStatus = over.id as TaskStatus;

    const task = tasks.find((t) => t.id === taskId);
    if (!task) {
      console.warn(`Task with id ${taskId} not found`);
      return;
    }

    if (task.status === newStatus) {
      // Task already has the target status - no update needed
      return;
    }

    // ✅ DRAG COMPLETED SUCCESSFULLY - Now we trigger the update process
    console.log(`Drag completed: Moving task "${task.title}" from ${task.status} to ${newStatus}`);

    // Add to pending updates immediately when drag ends successfully
    setPendingUpdates(prev => new Set(prev).add(taskId));

    // Optimistic update: immediately update UI when drag ends
    queryClient.setQueryData([queryKey.tasks.getAll], (oldTasks: Task[] | undefined) => {
      if (!oldTasks) return oldTasks;
      
      return oldTasks.map((t) =>
        t.id === taskId
          ? { ...t, status: newStatus, updatedAt: new Date() }
          : t
      );
    });

    // Call debounced update only when drag ends successfully
    await debouncedUpdateStatus(taskId, newStatus, task.status);
    
    // Remove from pending updates after API call completes
    setTimeout(() => {
      setPendingUpdates(prev => {
        const newSet = new Set(prev);
        newSet.delete(taskId);
        return newSet;
      });
    }, 350); // Slightly longer than debounce to ensure API call completes
  };

  const handleDragCancel = (): void => {
    // Reset active task when drag is cancelled (e.g., ESC key or invalid drop)
    setActiveTask(null);
  };

  const getTasksByStatus = (status: TaskStatus): Task[] => {
    return tasks.filter((task) => task.status === status);
  };

  const handleMobileStatusChange = async (taskId: string, newStatus: TaskStatus): Promise<void> => {
    const task = tasks.find((t) => t.id === taskId);
    if (!task || task.status === newStatus) return;

    console.log(`Mobile status change: Moving task "${task.title}" from ${task.status} to ${newStatus}`);

    // Add to pending updates immediately
    setPendingUpdates(prev => new Set(prev).add(taskId));

    // Optimistic update: immediately update UI
    queryClient.setQueryData([queryKey.tasks.getAll], (oldTasks: Task[] | undefined) => {
      if (!oldTasks) return oldTasks;
      
      return oldTasks.map((t) =>
        t.id === taskId
          ? { ...t, status: newStatus, updatedAt: new Date() }
          : t
      );
    });

    // Call debounced update
    await debouncedUpdateStatus(taskId, newStatus, task.status);
    
    // Remove from pending updates after API call completes
    setTimeout(() => {
      setPendingUpdates(prev => {
        const newSet = new Set(prev);
        newSet.delete(taskId);
        return newSet;
      });
    }, 350);
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragCancel={handleDragCancel}
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 md:gap-4 h-full">
         {statusColumns.map(({ status, title, icon }) => (
           <TaskColumn
             icon={icon}
             key={status}
             status={status}
             title={title}
             tasks={getTasksByStatus(status)}
             className="min-h-0 max-h-full"
             onEditTask={onEditTask}
             pendingUpdates={pendingUpdates}
             onStatusChange={handleMobileStatusChange}
           />
         ))}
      </div>

      <DragOverlay>
        {activeTask ? (
          <div className="rotate-3 opacity-90">
            <TaskCard task={activeTask} />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
};

export default TaskBoard;
