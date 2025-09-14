import { LocalStorage } from "@/lib/local-storage";
import { StorageKey } from "@/lib/query-key";
import type { Task, DashboardStats } from "../models/index.model";
import { TaskStatus, TaskLevel } from "../enums/index.enum";
import { format, subDays } from "date-fns";

export const dashboardService = {
  get: {
    stats: async (): Promise<DashboardStats> => {
      try {
        const tasks = (await LocalStorage.get<Task[]>(StorageKey.tasks)) ?? [];

        const totalTasks = tasks.length;
        const completedTasks = tasks.filter(
          (task) => task.status === TaskStatus.COMPLETED
        ).length;
        const completionRate =
          totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

        // Tasks by status
        const statusCounts: Record<TaskStatus, number> = {
          [TaskStatus.PENDING]: 0,
          [TaskStatus.IN_PROGRESS]: 0,
          [TaskStatus.COMPLETED]: 0,
          [TaskStatus.CANCELLED]: 0,
        };

        tasks.forEach((task) => {
          statusCounts[task.status]++;
        });

        const tasksByStatus = Object.entries(statusCounts).map(
          ([status, count]) => ({
            status: status as TaskStatus,
            count,
            percentage:
              totalTasks > 0 ? Math.round((count / totalTasks) * 100) : 0,
          })
        );

        // Tasks by priority
        const priorityCounts: Record<TaskLevel, number> = {
          [TaskLevel.LOW]: 0,
          [TaskLevel.MEDIUM]: 0,
          [TaskLevel.HIGH]: 0,
          [TaskLevel.URGENT]: 0,
        };

        tasks.forEach((task) => {
          priorityCounts[task.priority]++;
        });

        const tasksByPriority = Object.entries(priorityCounts).map(
          ([priority, count]) => ({
            priority: priority as TaskLevel,
            count,
            percentage:
              totalTasks > 0 ? Math.round((count / totalTasks) * 100) : 0,
          })
        );

        // Daily trend for last 7 days
        const dailyTrend = [];
        for (let i = 6; i >= 0; i--) {
          const date = subDays(new Date(), i);
          const dateStr = format(date, "yyyy-MM-dd");

          const createdOnDate = tasks.filter((task) => {
            const taskDate = format(new Date(task.createdAt), "yyyy-MM-dd");
            return taskDate === dateStr;
          }).length;

          const completedOnDate = tasks.filter((task) => {
            if (task.status !== TaskStatus.COMPLETED || !task.updatedAt)
              return false;
            const completedDate = format(
              new Date(task.updatedAt),
              "yyyy-MM-dd"
            );
            return completedDate === dateStr;
          }).length;

          dailyTrend.push({
            date: format(date, "MM/dd"),
            completed: completedOnDate,
            created: createdOnDate,
          });
        }

        // Urgent tasks - all urgent priority tasks (excluding completed/cancelled)
        const urgentTasks = tasks
          .filter((task) => {
            // Only urgent priority tasks
            if (task.priority !== TaskLevel.URGENT) {
              return false;
            }

            // Exclude completed and cancelled tasks
            if (
              task.status === TaskStatus.COMPLETED ||
              task.status === TaskStatus.CANCELLED
            ) {
              return false;
            }

            return true;
          })
          .sort((a, b) => {
            // Sort by deadline first, then by creation date
            if (a.deadline && b.deadline) {
              return (
                new Date(a.deadline).getTime() - new Date(b.deadline).getTime()
              );
            }
            if (a.deadline && !b.deadline) return -1;
            if (!a.deadline && b.deadline) return 1;
            return (
              new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
            );
          });

        // Today's tasks - tasks that should be worked on today (excluding completed/cancelled and urgent)
        const todayTasks = tasks
          .filter((task) => {
            // Exclude completed and cancelled tasks
            if (
              task.status === TaskStatus.COMPLETED ||
              task.status === TaskStatus.CANCELLED
            ) {
              return false;
            }

            // Exclude urgent tasks (they have their own section)
            if (task.priority === TaskLevel.URGENT) {
              return false;
            }

            const today = new Date();
            const todayStr = format(today, "yyyy-MM-dd");

            // Include tasks if:
            // 1. Start time is today
            if (
              task.startTime &&
              format(new Date(task.startTime), "yyyy-MM-dd") === todayStr
            ) {
              return true;
            }

            // 2. Deadline is today
            if (
              task.deadline &&
              format(new Date(task.deadline), "yyyy-MM-dd") === todayStr
            ) {
              return true;
            }

            // 3. Task was created today and doesn't have a future start time
            const createdToday =
              format(new Date(task.createdAt), "yyyy-MM-dd") === todayStr;
            if (
              createdToday &&
              (!task.startTime || new Date(task.startTime) <= today)
            ) {
              return true;
            }

            return false;
          })
          .sort((a, b) => {
            // Sort by priority first, then by deadline
            const priorityOrder = { URGENT: 4, HIGH: 3, MEDIUM: 2, LOW: 1 };
            const aPriority = priorityOrder[a.priority];
            const bPriority = priorityOrder[b.priority];

            if (aPriority !== bPriority) {
              return bPriority - aPriority;
            }

            if (a.deadline && b.deadline) {
              return (
                new Date(a.deadline).getTime() - new Date(b.deadline).getTime()
              );
            }

            return (
              new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
            );
          });

        return {
          totalTasks,
          completedTasks,
          completionRate,
          tasksByStatus,
          tasksByPriority,
          dailyTrend,
          todayTasks,
          urgentTasks,
        };
      } catch (error: unknown) {
        if (error instanceof Error) {
          throw new Error(`Failed to get dashboard stats: ${error.message}`);
        } else {
          throw new Error("Failed to get dashboard stats: Unknown error");
        }
      }
    },
  },
};
