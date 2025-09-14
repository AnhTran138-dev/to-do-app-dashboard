export const queryKey = {
  tasks: {
    create: "tasks.create",
    update: "tasks.update",
    updateStatus: "tasks.updateStatus",
    delete: "tasks.delete",
    get: "tasks.get",
    getAll: "tasks.getAll",
  },
  dashboard: {
    stats: "dashboard.stats",
    tasksByPriority: "dashboard.tasksByPriority",
    tasksByStatus: "dashboard.tasksByStatus",
    taskTrends: "dashboard.taskTrends",
    productivityMetrics: "dashboard.productivityMetrics",
    timeAnalytics: "dashboard.timeAnalytics",
  },
};


export const StorageKey = {
  tasks: "tasks",
};