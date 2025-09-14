import * as React from 'react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { TaskLevel } from '@/features/enums/index.enum';

interface TaskPriorityBadgeProps {
  priority: TaskLevel;
  className?: string;
}

const priorityConfig = {
  LOW: {
    label: 'Low',
    className: 'bg-green-100 text-green-800 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800',
  },
  MEDIUM: {
    label: 'Medium',
    className: 'bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/20 dark:text-yellow-400 dark:border-yellow-800',
  },
  HIGH: {
    label: 'High',
    className: 'bg-orange-100 text-orange-800 border-orange-200 dark:bg-orange-900/20 dark:text-orange-400 dark:border-orange-800',
  },
  URGENT: {
    label: 'Urgent',
    className: 'bg-red-100 text-red-800 border-red-200 dark:bg-red-900/20 dark:text-red-400 dark:border-red-800',
  },
} as const;

export const TaskPriorityBadge: React.FC<TaskPriorityBadgeProps> = ({
  priority,
  className,
}) => {
  const config = priorityConfig[priority];
  
  return (
    <Badge
      variant="outline"
      className={cn(
        'text-xs font-medium px-2 py-1',
        config.className,
        className
      )}
    >
      {config.label}
    </Badge>
  );
};
