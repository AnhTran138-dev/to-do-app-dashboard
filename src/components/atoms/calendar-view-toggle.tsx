import * as React from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Calendar, Grid3X3, Rows3 } from 'lucide-react';

export type CalendarViewMode = 'day' | 'week' | 'month';

interface CalendarViewToggleProps {
  currentView: CalendarViewMode;
  onViewChange: (view: CalendarViewMode) => void;
  className?: string;
}

const viewConfig = {
  day: {
    icon: Rows3,
    label: 'Ngày',
  },
  week: {
    icon: Grid3X3,
    label: 'Tuần',
  },
  month: {
    icon: Calendar,
    label: 'Tháng',
  },
} as const;

export const CalendarViewToggle: React.FC<CalendarViewToggleProps> = ({
  currentView,
  onViewChange,
  className,
}) => {
  return (
    <div className={cn('flex rounded-lg border border-gray-700 bg-gray-800/50', className)}>
      {(Object.keys(viewConfig) as CalendarViewMode[]).map((view) => {
        const { icon: Icon, label } = viewConfig[view];
        const isActive = currentView === view;
        
        return (
          <Button
            key={view}
            variant={isActive ? 'default' : 'ghost'}
            size="sm"
            onClick={() => onViewChange(view)}
            className={cn(
              'rounded-none first:rounded-l-lg last:rounded-r-lg border-0',
              isActive 
                ? 'bg-primary text-primary-foreground' 
                : 'text-gray-300 hover:text-white hover:bg-gray-700'
            )}
          >
            <Icon className="h-4 w-4 mr-1" />
            <span className="hidden sm:inline">{label}</span>
          </Button>
        );
      })}
    </div>
  );
};
