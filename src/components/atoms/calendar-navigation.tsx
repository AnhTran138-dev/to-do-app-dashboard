import * as React from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { format } from "date-fns";
import { vi } from "date-fns/locale";
import type { CalendarViewMode } from "./calendar-view-toggle";

interface CalendarNavigationProps {
  currentDate: Date;
  viewMode: CalendarViewMode;
  onDateChange: (date: Date) => void;
  className?: string;
}

export const CalendarNavigation: React.FC<CalendarNavigationProps> = ({
  currentDate,
  viewMode,
  onDateChange,
  className,
}) => {
  const handlePrevious = (): void => {
    const newDate = new Date(currentDate);
    switch (viewMode) {
      case "day":
        newDate.setDate(currentDate.getDate() - 1);
        break;
      case "week":
        newDate.setDate(currentDate.getDate() - 7);
        break;
      case "month":
        newDate.setMonth(currentDate.getMonth() - 1);
        break;
    }
    onDateChange(newDate);
  };

  const handleNext = (): void => {
    const newDate = new Date(currentDate);
    switch (viewMode) {
      case "day":
        newDate.setDate(currentDate.getDate() + 1);
        break;
      case "week":
        newDate.setDate(currentDate.getDate() + 7);
        break;
      case "month":
        newDate.setMonth(currentDate.getMonth() + 1);
        break;
    }
    onDateChange(newDate);
  };

  const handleToday = (): void => {
    onDateChange(new Date());
  };

  const getDateLabel = (): string => {
    switch (viewMode) {
      case "day":
        return format(currentDate, "dd MMMM yyyy", { locale: vi });
      case "week": {
        const startOfWeek = new Date(currentDate);
        startOfWeek.setDate(currentDate.getDate() - currentDate.getDay());
        const endOfWeek = new Date(startOfWeek);
        endOfWeek.setDate(startOfWeek.getDate() + 6);
        return `${format(startOfWeek, "dd MMM", { locale: vi })} - ${format(
          endOfWeek,
          "dd MMM yyyy",
          { locale: vi }
        )}`;
      }
      case "month":
        return format(currentDate, "MMMM yyyy", { locale: vi });
      default:
        return "";
    }
  };

  return (
    <div className={cn("flex items-center  gap-2", className)}>
      <Button
        variant="outline"
        size="sm"
        onClick={handleToday}
        className="text-black hidden sm:block"
      >
        Hôm nay
      </Button>

      <div className="flex items-center gap-1">
        <Button
          variant="ghost"
          size="sm"
          onClick={handlePrevious}
          className="text-white hover:bg-gray-700"
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>

        <h2 className="text-lg font-semibold min-w-[200px] text-center text-white">
          {getDateLabel()}
        </h2>

        <Button
          variant="ghost"
          size="sm"
          onClick={handleNext}
          className="text-white hover:bg-gray-700"
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
};
