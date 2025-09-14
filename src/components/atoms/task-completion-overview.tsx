import * as React from "react";
import { cn } from "@/lib/utils";
import { CheckCircle, Circle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

interface TaskCompletionOverviewProps {
  completedTasks: number;
  totalTasks: number;
  completionRate: number;
  className?: string;
}

export const TaskCompletionOverview: React.FC<TaskCompletionOverviewProps> = ({
  completedTasks,
  totalTasks,
  completionRate,
  className,
}) => {
  return (
    <Card className={cn("bg-gray-800/50 border-gray-700", className)}>
      <CardContent className="p-4 md:p-6">
        <div className="flex flex-col sm:flex-row items-center sm:justify-between gap-4">
          {/* Left side - Task counts */}
          <div className="flex flex-col space-y-2 text-center sm:text-left flex-1">
            <h3 className="text-sm text-gray-400 font-medium">
              Tiến độ nhiệm vụ
            </h3>
            <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-4">
              <div className="text-2xl md:text-3xl font-bold text-white">
                <span className="text-green-500">{completedTasks}</span>
                <span className="text-gray-400 mx-1 md:mx-2">/</span>
                <span>{totalTasks}</span>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-4 text-xs md:text-sm">
              <div className="flex items-center gap-1 text-gray-300">
                <CheckCircle className="h-3 w-3 text-green-500" />
                <span>{completedTasks} hoàn thành</span>
              </div>
              <div className="flex items-center gap-1 text-gray-400">
                <Circle className="h-3 w-3" />
                <span>{totalTasks} tổng cộng</span>
              </div>
            </div>
          </div>

          {/* Right side - Circular progress */}
          <div className="relative w-16 h-16 md:w-20 md:h-20 flex-shrink-0">
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-sm md:text-lg font-bold text-white">
                {completionRate}%
              </div>
            </div>
            <svg
              className="w-16 h-16 md:w-20 md:h-20 transform -rotate-90"
              viewBox="0 0 80 80"
            >
              <circle
                cx="40"
                cy="40"
                r="32"
                stroke="currentColor"
                strokeWidth="6"
                fill="transparent"
                className="text-gray-700"
              />
              <circle
                cx="40"
                cy="40"
                r="32"
                stroke="currentColor"
                strokeWidth="6"
                fill="transparent"
                strokeDasharray={`${2 * Math.PI * 32}`}
                strokeDashoffset={`${
                  2 * Math.PI * 32 * (1 - completionRate / 100)
                }`}
                className="text-green-500 transition-all duration-500"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
