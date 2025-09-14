import React from "react";
import { useDashboardStats } from "@/features/hooks/use-dashboard";
import { useTaskMutation } from "@/features/hooks/use-task";
import { TaskCompletionOverview } from "@/components/atoms/task-completion-overview";
import { PieChartDisplay } from "@/components/atoms/pie-chart-display";
import { DashboardTrendChart } from "@/components/molecules/dashboard-trend-chart";
import { DashboardTodayTasks } from "@/components/molecules/dashboard-today-tasks";
import { DashboardUrgentTasks } from "@/components/molecules/dashboard-urgent-tasks";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import type { Task } from "@/features/models/index.model";
import type { TaskStatus } from "@/features/enums/index.enum";
import { AlertCircle, BarChart3 } from "lucide-react";
import { toast } from "sonner";

const getStatusColor = (status: TaskStatus): string => {
  switch (status) {
    case "PENDING":
      return "#F59E0B";
    case "IN_PROGRESS":
      return "#3B82F6";
    case "COMPLETED":
      return "#10B981";
    case "CANCELLED":
      return "#EF4444";
    default:
      return "#6B7280";
  }
};

const getStatusDisplayName = (status: TaskStatus): string => {
  switch (status) {
    case "PENDING":
      return "Chờ xử lý";
    case "IN_PROGRESS":
      return "Đang thực hiện";
    case "COMPLETED":
      return "Hoàn thành";
    case "CANCELLED":
      return "Đã hủy";
    default:
      return status;
  }
};

const DashboardScreen: React.FC = () => {
  const { data: stats, isLoading, error, refetch } = useDashboardStats();
  const { updateStatusMutation } = useTaskMutation();

  const handleStatusChange = React.useCallback(
    async (taskId: string, newStatus: TaskStatus) => {
      try {
        await updateStatusMutation.mutateAsync({
          id: taskId,
          status: newStatus,
        });
        toast.success("Task status updated successfully");
        refetch(); // Refresh dashboard stats
      } catch (error) {
        toast.error("Failed to update task status");
      }
    },
    [updateStatusMutation, refetch]
  );

  const handleTaskEdit = React.useCallback((task: Task) => {
    // Handle task edit - can be implemented later
    console.log("Edit task:", task);
  }, []);

  if (error) {
    return (
      <div className="min-h-screen bg-gray-900 p-4 md:p-6 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="h-8 w-8 text-red-500 mx-auto mb-2" />
          <p className="text-red-400 mb-2">Không thể tải dashboard</p>
          <button
            onClick={() => refetch()}
            className="text-blue-400 hover:text-blue-300 text-sm underline"
          >
            Thử lại
          </button>
        </div>
      </div>
    );
  }

  if (isLoading || !stats) {
    return (
      <div className="min-h-screen bg-gray-900 p-4 md:p-6 space-y-6">
        {/* Header skeleton */}
        <div className="flex items-center gap-2 mb-6">
          <Skeleton className="h-6 w-6" />
          <Skeleton className="h-6 w-48" />
        </div>

        {/* Grid skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 h-[calc(100vh-120px)]">
          {Array.from({ length: 5 }).map((_, i) => (
            <Card key={i} className="bg-gray-800/50 border-gray-700">
              <CardContent className="p-6">
                <Skeleton className="h-full w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  const statusChartData = stats.tasksByStatus
    .filter((item) => item.count > 0)
    .map((item) => ({
      name: getStatusDisplayName(item.status),
      value: item.percentage,
      count: item.count,
      color: getStatusColor(item.status),
    }));

  return (
    <div className="px-4 md:px-6 ">
      <div className="flex items-center gap-2 ">
        <BarChart3 className="h-6 w-6 text-blue-500" />
        <h1 className="text-xl md:text-2xl font-bold text-white">
          Tổng quan Dashboard
        </h1>
      </div>

      {/* Mobile Layout - Stack vertically */}
      <div className="block lg:hidden space-y-4">
        {/* 1. Tiến độ nhiệm vụ */}
        <TaskCompletionOverview
          completedTasks={stats.completedTasks}
          totalTasks={stats.totalTasks}
          completionRate={stats.completionRate}
        />

        {/* 2. Nhiệm vụ theo trạng thái */}
        <PieChartDisplay
          data={statusChartData}
          title="Nhiệm vụ theo trạng thái"
        />

        {/* 3. Nhiệm vụ khẩn cấp */}
        <DashboardUrgentTasks
          tasks={stats.urgentTasks}
          onTaskEdit={handleTaskEdit}
          onStatusChange={handleStatusChange}
        />

        {/* 4. Xu hướng nhiệm vụ */}
        <DashboardTrendChart data={stats.dailyTrend} />

        {/* 5. Nhiệm vụ hôm nay */}
        <DashboardTodayTasks
          tasks={stats.todayTasks}
          onTaskEdit={handleTaskEdit}
          onStatusChange={handleStatusChange}
        />
      </div>

      {/* Desktop Layout - Custom Grid */}
      <div className="hidden lg:block mt-6">
        <div className="grid grid-cols-3 gap-4">
          {/* 1. Tiến độ nhiệm vụ */}
          <div className="space-y-4 h-fit">
            <TaskCompletionOverview
              completedTasks={stats.completedTasks}
              totalTasks={stats.totalTasks}
              completionRate={stats.completionRate}
            />

            <PieChartDisplay
              data={statusChartData}
              title="Nhiệm vụ theo trạng thái"
              className="h-full"
            />
          </div>

          <div className=" h-fit">
            <DashboardUrgentTasks
              tasks={stats.urgentTasks}
              onTaskEdit={handleTaskEdit}
              onStatusChange={handleStatusChange}
              className="h-[calc(100vh-28rem)]"
            />
          </div>
          <div className="row-span-10 col-start-3 row-start-1 h-fit">
            <DashboardTodayTasks
              tasks={stats.todayTasks}
              onTaskEdit={handleTaskEdit}
              onStatusChange={handleStatusChange}
              className="h-[calc(100vh-6.5rem)]"
            />
          </div>

          <div className="col-span-2 row-start-2 h-fit">
            <DashboardTrendChart data={stats.dailyTrend} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardScreen;
