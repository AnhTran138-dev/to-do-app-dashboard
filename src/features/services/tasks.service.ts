import { LocalStorage } from "@/lib/local-storage";
import type { Task, TaskQuery, TaskRequest } from "../models/index.model";
import { StorageKey } from "@/lib/query-key";
import type { TaskStatus } from "../enums/index.enum";

export const tasksService = {
  post: {
    create: async (taskReq: TaskRequest): Promise<Task> => {
      try {
        let deadline: Date, status: TaskStatus;

        const oldTasks =
          (await LocalStorage.get<Task[]>(StorageKey.tasks)) ?? [];

        const existingTask = oldTasks.find(
          (task) => task.title === taskReq.title
        );

        if (existingTask) {
          throw new Error("Task with the same title already exists");
        }

        if (taskReq.startTime) {
          deadline = new Date(
            taskReq.startTime.getTime() + taskReq.timeToDo * 60000
          );
          status = "PENDING";
        } else {
          deadline = new Date(Date.now() + taskReq.timeToDo * 60000);
          status = "IN_PROGRESS";
        }

        const newTask: Task = {
          id: crypto.randomUUID(),
          title: taskReq.title,
          description: taskReq.description,
          timeToDo: taskReq.timeToDo,
          priority: taskReq.priority,
          startTime: taskReq.startTime,
          deadline,
          status,
          note: taskReq.note,
          createdAt: new Date(),
          updatedAt: undefined,
        };

        const updatedTasks = [...oldTasks, newTask];
        await LocalStorage.set(StorageKey.tasks, updatedTasks);

        return newTask;
      } catch (error: unknown) {
        if (error instanceof Error) {
          throw new Error(`Failed to create task: ${error.message}`);
        } else {
          throw new Error("Failed to create task: Unknown error");
        }
      }
    },
  },

  get: {
    findOne: async (id: string): Promise<Task | null> => {
      const tasks = (await LocalStorage.get<Task[]>(StorageKey.tasks)) ?? [];
      return tasks.find((t) => t.id === id) ?? null;
    },

    findAll: async (query?: TaskQuery): Promise<Task[]> => {
      try {
        let tasks = (await LocalStorage.get<Task[]>(StorageKey.tasks)) ?? [];

        // Apply filters if query is provided
        if (query) {
          // Filter by status
          if (query.status && query.status.length > 0) {
            tasks = tasks.filter(task => query.status!.includes(task.status));
          }

          // Filter by priority
          if (query.priority && query.priority.length > 0) {
            tasks = tasks.filter(task => query.priority!.includes(task.priority));
          }

          // Filter by date range
          if (query.dateRange && query.dateRange !== 'all') {
            const now = new Date();
            const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
            const tomorrow = new Date(today);
            tomorrow.setDate(tomorrow.getDate() + 1);
            const yesterday = new Date(today);
            yesterday.setDate(yesterday.getDate() - 1);

            tasks = tasks.filter(task => {
              const taskDate = new Date(task.createdAt);
              const taskDay = new Date(taskDate.getFullYear(), taskDate.getMonth(), taskDate.getDate());

              switch (query.dateRange) {
                case 'today':
                  return taskDay.getTime() === today.getTime();
                case 'yesterday':
                  return taskDay.getTime() === yesterday.getTime();
                case 'tomorrow':
                  return taskDay.getTime() === tomorrow.getTime();
                case 'thisWeek': {
                  const startOfWeek = new Date(today);
                  startOfWeek.setDate(today.getDate() - today.getDay());
                  const endOfWeek = new Date(startOfWeek);
                  endOfWeek.setDate(startOfWeek.getDate() + 6);
                  return taskDay >= startOfWeek && taskDay <= endOfWeek;
                }
                case 'lastWeek': {
                  const startOfLastWeek = new Date(today);
                  startOfLastWeek.setDate(today.getDate() - today.getDay() - 7);
                  const endOfLastWeek = new Date(startOfLastWeek);
                  endOfLastWeek.setDate(startOfLastWeek.getDate() + 6);
                  return taskDay >= startOfLastWeek && taskDay <= endOfLastWeek;
                }
                case 'nextWeek': {
                  const startOfNextWeek = new Date(today);
                  startOfNextWeek.setDate(today.getDate() - today.getDay() + 7);
                  const endOfNextWeek = new Date(startOfNextWeek);
                  endOfNextWeek.setDate(startOfNextWeek.getDate() + 6);
                  return taskDay >= startOfNextWeek && taskDay <= endOfNextWeek;
                }
                default:
                  return true;
              }
            });
          }

          // Filter by search term
          if (query.search && query.search.trim()) {
            const searchTerm = query.search.toLowerCase().trim();
            tasks = tasks.filter(task => 
              task.title.toLowerCase().includes(searchTerm) ||
              task.description.toLowerCase().includes(searchTerm) ||
              (task.note && task.note.toLowerCase().includes(searchTerm))
            );
          }

          // Apply sorting
          if (query.sortBy) {
            tasks.sort((a, b) => {
              let aValue: string | number;
              let bValue: string | number;

              switch (query.sortBy) {
                case 'createdAt':
                  aValue = new Date(a.createdAt).getTime();
                  bValue = new Date(b.createdAt).getTime();
                  break;
                case 'updatedAt':
                  aValue = a.updatedAt ? new Date(a.updatedAt).getTime() : 0;
                  bValue = b.updatedAt ? new Date(b.updatedAt).getTime() : 0;
                  break;
                case 'deadline':
                  aValue = a.deadline ? new Date(a.deadline).getTime() : 0;
                  bValue = b.deadline ? new Date(b.deadline).getTime() : 0;
                  break;
                case 'priority': {
                  const priorityOrder = { 'LOW': 1, 'MEDIUM': 2, 'HIGH': 3, 'URGENT': 4 };
                  aValue = priorityOrder[a.priority] || 0;
                  bValue = priorityOrder[b.priority] || 0;
                  break;
                }
                case 'title':
                  aValue = a.title.toLowerCase();
                  bValue = b.title.toLowerCase();
                  break;
                default:
                  return 0;
              }

              if (query.sortOrder === 'desc') {
                return aValue < bValue ? 1 : aValue > bValue ? -1 : 0;
              } else {
                return aValue > bValue ? 1 : aValue < bValue ? -1 : 0;
              }
            });
          }
        }

        return tasks;
      } catch (error) {
        if (error instanceof Error) {
          throw new Error(`Failed to retrieve tasks: ${error.message}`);
        } else {
          throw new Error("Failed to retrieve tasks: Unknown error");
        }
      }
    },
  },

  put: {
    update: async (
      id: string,
      task: Partial<TaskRequest>
    ): Promise<Task | null> => {
      const tasks = (await LocalStorage.get<Task[]>(StorageKey.tasks)) ?? [];
      const index = tasks.findIndex((t) => t.id === id);
      if (index === -1) return null;

      const updated: Task = { 
        ...tasks[index], 
        ...task, 
        updatedAt: new Date() 
      };
      tasks[index] = updated;

      await LocalStorage.set(StorageKey.tasks, tasks);
      return updated;
    },

    updateStatus: async (
      id: string,
      status: TaskStatus
    ): Promise<Task | null> => {
      const tasks = (await LocalStorage.get<Task[]>(StorageKey.tasks)) ?? [];
      const index = tasks.findIndex((t) => t.id === id);
      if (index === -1) return null;

      const updated: Task = { 
        ...tasks[index], 
        status, 
        updatedAt: new Date() 
      };
      tasks[index] = updated;

      await LocalStorage.set(StorageKey.tasks, tasks);
      return updated;
    },
  },

  delete: {
    remove: async (id: string): Promise<boolean> => {
      const tasks = (await LocalStorage.get<Task[]>(StorageKey.tasks)) ?? [];
      const newTasks = tasks.filter((t) => t.id !== id);
      const removed = newTasks.length !== tasks.length;

      if (removed) {
        await LocalStorage.set(StorageKey.tasks, newTasks);
      }
      return removed;
    },

    removeAll: async (): Promise<void> => {
      await LocalStorage.set(StorageKey.tasks, []);
    },
  },

};
