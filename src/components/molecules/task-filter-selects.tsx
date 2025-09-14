import React from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, X } from "lucide-react";
import { TaskStatus, TaskLevel } from "@/features/enums/index.enum";
import type { TaskQuery } from "@/features/models/index.model";
import { cn } from "@/lib/utils";

interface TaskFilterSelectsProps {
  filters: TaskQuery;
  onFiltersChange: (filters: TaskQuery) => void;
  className?: string;
}

const statusOptions = [
  { value: "all", label: "Tất cả trạng thái" },
  { value: TaskStatus.PENDING, label: "Đang chờ" },
  { value: TaskStatus.IN_PROGRESS, label: "Đang thực hiện" },
  { value: TaskStatus.COMPLETED, label: "Đã hoàn thành" },
  { value: TaskStatus.CANCELLED, label: "Đã hủy" },
];

const priorityOptions = [
  { value: "all", label: "Tất cả độ ưu tiên" },
  { value: TaskLevel.LOW, label: "Thấp" },
  { value: TaskLevel.MEDIUM, label: "Trung bình" },
  { value: TaskLevel.HIGH, label: "Cao" },
  { value: TaskLevel.URGENT, label: "Khẩn cấp" },
];

const dateRangeOptions = [
  { value: "all", label: "Tất cả thời gian" },
  { value: "today", label: "Hôm nay" },
  { value: "yesterday", label: "Hôm qua" },
  { value: "tomorrow", label: "Ngày mai" },
  { value: "thisWeek", label: "Tuần này" },
  { value: "lastWeek", label: "Tuần trước" },
  { value: "nextWeek", label: "Tuần tới" },
];

export const TaskFilterSelects: React.FC<TaskFilterSelectsProps> = ({
  filters,
  onFiltersChange,
  className,
}) => {
  const handleStatusChange = (value: string): void => {
    const status = value === "all" ? [] : [value as TaskStatus];
    onFiltersChange({ ...filters, status });
  };

  const handlePriorityChange = (value: string): void => {
    const priority = value === "all" ? [] : [value as TaskLevel];
    onFiltersChange({ ...filters, priority });
  };

  const handleDateRangeChange = (value: string): void => {
    onFiltersChange({
      ...filters,
      dateRange: value as TaskQuery["dateRange"],
    });
  };

  const handleSearchChange = (value: string): void => {
    onFiltersChange({ ...filters, search: value });
  };

  const clearAllFilters = (): void => {
    onFiltersChange({
      status: [],
      priority: [],
      dateRange: "all",
      sortBy: "createdAt",
      sortOrder: "desc",
      search: "",
    });
  };

  const getActiveFilterCount = (): number => {
    let count = 0;
    if (filters.status && filters.status.length > 0) count++;
    if (filters.priority && filters.priority.length > 0) count++;
    if (filters.dateRange && filters.dateRange !== "all") count++;
    if (filters.search && filters.search.trim()) count++;
    return count;
  };

  const getCurrentStatusValue = (): string => {
    if (!filters.status || filters.status.length === 0) return "all";
    return filters.status[0];
  };

  const getCurrentPriorityValue = (): string => {
    if (!filters.priority || filters.priority.length === 0) return "all";
    return filters.priority[0];
  };

  return (
    <div className={cn("flex items-center gap-2", className)}>
      {/* Clear Filters */}
      {getActiveFilterCount() > 0 && (
        <Button
          variant="ghost"
          size="icon"
          onClick={clearAllFilters}
          title="Xóa tất cả bộ lọc"
        >
          <X className="h-4 w-4" />
        </Button>
      )}

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-white z-20" />
        <Input
          placeholder="Tìm kiếm..."
          value={filters.search || ""}
          onChange={(e) => handleSearchChange(e.target.value)}
          className="pl-9 w-60 border-muted-foreground"
        />
      </div>

      {/* Status Filter */}
      <Select
        value={getCurrentStatusValue()}
        onValueChange={handleStatusChange}
      >
        <SelectTrigger className="w-40 border-muted-foreground">
          <SelectValue className="text-muted-foreground" />
        </SelectTrigger>
        <SelectContent className="bg-slate-800/40 border-muted-foreground">
          {statusOptions.map((option) => (
            <SelectItem
              key={option.value}
              value={option.value}
              className="text-white"
            >
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Priority Filter */}
      <Select
        value={getCurrentPriorityValue()}
        onValueChange={handlePriorityChange}
      >
        <SelectTrigger className="w-40 border-muted-foreground">
          <SelectValue className="text-muted-foreground" />
        </SelectTrigger>
        <SelectContent className="bg-slate-800/40 border-muted-foreground">
          {priorityOptions.map((option) => (
            <SelectItem
              key={option.value}
              value={option.value}
              className="text-white"
            >
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Date Range */}
      <Select
        value={filters.dateRange || "all"}
        onValueChange={handleDateRangeChange}
      >
        <SelectTrigger className="w-36 border-muted-foreground">
          <SelectValue className="text-muted-foreground" />
        </SelectTrigger>
        <SelectContent className="bg-slate-800/40 border-muted-foreground">
          {dateRangeOptions.map((option) => (
            <SelectItem
              key={option.value}
              value={option.value}
              className="text-white"
            >
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};
