import * as React from "react";
import { cn } from "@/lib/utils";
import { CheckCircle, Circle } from "lucide-react";

interface CompletionRateDisplayProps {
  completedTasks: number;
  totalTasks: number;
  completionRate: number;
  className?: string;
}

export const CompletionRateDisplay: React.FC<CompletionRateDisplayProps> = ({
  completedTasks,
  totalTasks,
  completionRate,
  className,
}) => {
  return (
    <div className={cn("flex flex-col items-center justify-center p-4", className)}>
      <div className="relative w-16 h-16 mb-2">
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-2xl font-bold text-white">
            {completionRate}%
          </div>
        </div>
        <svg className="w-16 h-16 transform -rotate-90" viewBox="0 0 64 64">
          <circle
            cx="32"
            cy="32"
            r="28"
            stroke="currentColor"
            strokeWidth="4"
            fill="transparent"
            className="text-gray-700"
          />
          <circle
            cx="32"
            cy="32"
            r="28"
            stroke="currentColor"
            strokeWidth="4"
            fill="transparent"
            strokeDasharray={`${2 * Math.PI * 28}`}
            strokeDashoffset={`${2 * Math.PI * 28 * (1 - completionRate / 100)}`}
            className="text-green-500 transition-all duration-500"
            strokeLinecap="round"
          />
        </svg>
      </div>
      
      <div className="text-center">
        <div className="flex items-center gap-1 text-sm text-gray-300 mb-1">
          <CheckCircle className="h-3 w-3 text-green-500" />
          <span>{completedTasks} completed</span>
        </div>
        <div className="flex items-center gap-1 text-sm text-gray-400">
          <Circle className="h-3 w-3" />
          <span>{totalTasks} total tasks</span>
        </div>
      </div>
    </div>
  );
};
