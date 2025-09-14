import * as React from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { TaskCard } from "@/components/molecules/task-card";
import { cn } from "@/lib/utils";
import type { Task } from "@/features/models/index.model";
import type { TaskStatus } from "@/features/enums/index.enum";
import { Calendar, Clock } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface DashboardTodayTasksProps {
  tasks: Task[];
  className?: string;
  onTaskEdit?: (task: Task) => void;
  onStatusChange?: (taskId: string, newStatus: TaskStatus) => void;
}

export const DashboardTodayTasks: React.FC<DashboardTodayTasksProps> = ({
  tasks,
  className,
  onTaskEdit,
  onStatusChange,
}) => {
  const navigate = useNavigate();
  return (
    <div className={cn("bg-gray-800/50 rounded-lg p-4 min-h", className)}>
      <div className="flex items-center gap-2 mb-4">
        <Calendar className="h-4 w-4 text-blue-500" />
        <h3 className="text-sm font-semibold text-white">Nhiệm vụ hôm nay</h3>
        <div className="flex items-center gap-1 ml-auto">
          <div className="bg-blue-600 text-white text-xs px-2 py-1 rounded-full">
            {tasks.length}
          </div>
        </div>
      </div>

      {tasks.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-8 text-center">
          <Clock className="h-8 w-8 text-gray-500 mb-2" />
          <p className="text-gray-400 text-sm">Không có nhiệm vụ hôm nay</p>
          <p className="text-gray-500 text-xs mt-1">
            Nhiệm vụ sẽ hiển thị ở đây dựa trên ngày tạo, thời gian bắt đầu hoặc
            hạn chót
          </p>
        </div>
      ) : (
        <ScrollArea className="h-96 md:h-[calc(100vh-200px)] lg:h-[calc(100vh-11.5rem)]">
          <div className="space-y-3 pr-2">
            {tasks.map((task) => (
              <TaskCard
                hiddenStatusControls
                disableDrag
                onClick={() => navigate(`/dashboard/calendar`)}
                key={task.id}
                task={task}
                onEdit={onTaskEdit}
                onStatusChange={onStatusChange}
                className="bg-gray-700/50 border-gray-600 hover:bg-gray-700/70 transition-colors"
              />
            ))}
          </div>
        </ScrollArea>
      )}
    </div>
  );
};
