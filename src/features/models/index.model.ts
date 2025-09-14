import type { TaskLevel, TaskStatus } from "../enums/index.enum";

export interface Task {
  id: string;
  title: string;
  description: string;
  timeToDo: number;
  priority: TaskLevel;
  status: TaskStatus;
  startTime?: Date | null;
  deadline: Date | null;
  note?: string;
  createdAt: Date;
  updatedAt?: Date;
}

export interface TaskRequest {
  title: string;
  description: string;
  timeToDo: number;
  priority: TaskLevel;
  startTime?: Date | null;
  note?: string;
}

export interface TaskQuery {
  status?: TaskStatus[];
  priority?: TaskLevel[];
  dateRange?: 'today' | 'yesterday' | 'tomorrow' | 'thisWeek' | 'lastWeek' | 'nextWeek' | 'all';
  sortBy?: 'createdAt' | 'updatedAt' | 'deadline' | 'priority' | 'title';
  sortOrder?: 'asc' | 'desc';
  search?: string;
}

export interface DashboardStats {
  totalTasks: number;
  completedTasks: number;
  completionRate: number;
  tasksByStatus: Array<{
    status: TaskStatus;
    count: number;
    percentage: number;
  }>;
  tasksByPriority: Array<{
    priority: TaskLevel;
    count: number;
    percentage: number;
  }>;
  dailyTrend: Array<{
    date: string;
    completed: number;
    created: number;
  }>;
  todayTasks: Task[];
  urgentTasks: Task[];
}