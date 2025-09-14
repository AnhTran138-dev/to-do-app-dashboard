import * as React from 'react';
import { cn } from '@/lib/utils';
import type { TaskLevel } from '@/features/enums/index.enum';

interface CalendarTaskDotProps {
  priority: TaskLevel;
  count?: number;
  className?: string;
}

const priorityColors = {
  LOW: 'bg-gray-400',
  MEDIUM: 'bg-yellow-500',
  HIGH: 'bg-orange-500',
  URGENT: 'bg-red-500',
} as const;

export const CalendarTaskDot: React.FC<CalendarTaskDotProps> = ({
  priority,
  count = 1,
  className,
}) => {
  return (
    <div
      className={cn(
        'w-2 h-2 rounded-full flex-shrink-0',
        priorityColors[priority],
        className
      )}
      title={`${count} task${count > 1 ? 's' : ''} - ${priority}`}
    />
  );
};
