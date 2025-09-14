import * as React from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { TaskCard } from "@/components/molecules/task-card";
import { cn } from "@/lib/utils";
import type { Task } from "@/features/models/index.model";
import type { TaskStatus } from "@/features/enums/index.enum";
import { AlertTriangle, Clock } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface DashboardUrgentTasksProps {
  tasks: Task[];
  className?: string;
  onTaskEdit?: (task: Task) => void;
  onStatusChange?: (taskId: string, newStatus: TaskStatus) => void;
}

export const DashboardUrgentTasks: React.FC<DashboardUrgentTasksProps> = ({
  tasks,
  className,
  onTaskEdit,
  onStatusChange,
}) => {
  const navigate = useNavigate();
  return (
    <div className={cn("bg-gray-800/50 rounded-lg p-4", className)}>
      <div className="flex items-center gap-2 mb-4">
        <AlertTriangle className="h-4 w-4 text-red-500" />
        <h3 className="text-sm font-semibold text-white">Nhiệm vụ khẩn cấp</h3>
        <div className="flex items-center gap-1 ml-auto">
          <div className="bg-red-600 text-white text-xs px-2 py-1 rounded-full">
            {tasks.length}
          </div>
        </div>
      </div>

      {tasks.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-8 text-center">
          <Clock className="h-8 w-8 text-gray-500 mb-2" />
          <p className="text-gray-400 text-sm">Không có nhiệm vụ khẩn cấp</p>
          <p className="text-gray-500 text-xs mt-1">
            Nhiệm vụ có độ ưu tiên khẩn cấp sẽ hiển thị ở đây
          </p>
        </div>
      ) : (
        <ScrollArea className="h-96 lg:h-[calc(100%-3rem)]">
          <div className="space-y-3 pr-2">
            {tasks.map((task) => (
              <TaskCard
                hiddenStatusControls
                disableDrag
                onClick={() => navigate(`/dashboard/tasks`)}
                key={task.id}
                task={task}
                onEdit={onTaskEdit}
                onStatusChange={onStatusChange}
                className="bg-red-900/30 border-red-700 hover:bg-red-900/40 transition-colors"
              />
            ))}
          </div>
        </ScrollArea>
      )}
    </div>
  );
};
