import * as React from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { tasksService } from "@/features/services/tasks.service";
import type { Task, TaskQuery } from "@/features/models/index.model";
import type { TaskStatus } from "@/features/enums/index.enum";
import { isSameDay, startOfDay, endOfDay } from "date-fns";
import { queryKey } from "@/lib/query-key";

interface UseCalendarTasksProps {
  dateRange?: Date[];
  initialQuery?: TaskQuery;
}

interface UseCalendarTasksReturn {
  tasks: Task[];
  isLoading: boolean;
  error: Error | null;
  refetch: () => void;
  updateTaskStatus: (taskId: string, status: TaskStatus) => Promise<void>;
  getTasksForDate: (date: Date) => Task[];
  getTasksForDateRange: (startDate: Date, endDate: Date) => Task[];
}

export const useCalendarTasks = ({
  initialQuery,
}: UseCalendarTasksProps = {}): UseCalendarTasksReturn => {
  const queryClient = useQueryClient();

  // Fetch all tasks
  const {
    data: tasks = [],
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: [queryKey.tasks, initialQuery],
    queryFn: () => tasksService.get.findAll(initialQuery),
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

  // Mutation for updating task status
  const updateStatusMutation = useMutation({
    mutationFn: async ({
      taskId,
      status,
    }: {
      taskId: string;
      status: TaskStatus;
    }) => {
      const result = await tasksService.put.updateStatus(taskId, status);
      if (!result) {
        throw new Error("Failed to update task status");
      }
      return result;
    },
    onSuccess: () => {
      // Invalidate and refetch tasks
      queryClient.invalidateQueries({ queryKey: [queryKey.tasks] });
    },
    onError: (error) => {
      console.error("Failed to update task status:", error);
    },
  });

  // Helper function to get tasks for a specific date
  const getTasksForDate = React.useCallback(
    (date: Date): Task[] => {
      return tasks.filter((task) => {
        // Check startTime first (scheduled tasks)
        if (task.startTime) {
          return isSameDay(new Date(task.startTime), date);
        }

        // Then check deadline (tasks due on this date)
        if (task.deadline) {
          return isSameDay(new Date(task.deadline), date);
        }

        // Finally check creation date (tasks created on this date)
        return isSameDay(new Date(task.createdAt), date);
      });
    },
    [tasks]
  );

  // Helper function to get tasks for a date range
  const getTasksForDateRange = React.useCallback(
    (startDate: Date, endDate: Date): Task[] => {
      const start = startOfDay(startDate);
      const end = endOfDay(endDate);

      return tasks.filter((task) => {
        let taskDate: Date;

        // Prioritize startTime, then deadline, then createdAt
        if (task.startTime) {
          taskDate = new Date(task.startTime);
        } else if (task.deadline) {
          taskDate = new Date(task.deadline);
        } else {
          taskDate = new Date(task.createdAt);
        }

        return taskDate >= start && taskDate <= end;
      });
    },
    [tasks]
  );

  // Function to update task status
  const updateTaskStatus = React.useCallback(
    async (taskId: string, status: TaskStatus): Promise<void> => {
      try {
        await updateStatusMutation.mutateAsync({ taskId, status });
      } catch (error) {
        console.error("Failed to update task status:", error);
        throw error;
      }
    },
    [updateStatusMutation]
  );

  return {
    tasks,
    isLoading,
    error: error as Error | null,
    refetch,
    updateTaskStatus,
    getTasksForDate,
    getTasksForDateRange,
  };
};
