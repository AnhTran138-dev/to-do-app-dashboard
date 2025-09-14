import React from "react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Filter,
  SortAsc,
  Search,
  X,
  Calendar,
  Flag,
  CheckCircle2,
} from "lucide-react";
import { TaskStatus, TaskLevel } from "@/features/enums/index.enum";
import type { TaskQuery } from "@/features/models/index.model";
import { cn } from "@/lib/utils";

interface TaskFilterSheetProps {
  filters: TaskQuery;
  onFiltersChange: (filters: TaskQuery) => void;
  taskCount?: number;
  className?: string;
}

const statusOptions = [
  { value: TaskStatus.PENDING, label: "Đang chờ", color: "bg-gray-500" },
  {
    value: TaskStatus.IN_PROGRESS,
    label: "Đang thực hiện",
    color: "bg-blue-500",
  },
  {
    value: TaskStatus.COMPLETED,
    label: "Đã hoàn thành",
    color: "bg-green-500",
  },
  { value: TaskStatus.CANCELLED, label: "Đã hủy", color: "bg-red-500" },
];

const priorityOptions = [
  { value: TaskLevel.LOW, label: "Thấp", color: "bg-green-500" },
  { value: TaskLevel.MEDIUM, label: "Trung bình", color: "bg-yellow-500" },
  { value: TaskLevel.HIGH, label: "Cao", color: "bg-orange-500" },
  { value: TaskLevel.URGENT, label: "Khẩn cấp", color: "bg-red-500" },
];

const dateRangeOptions = [
  { value: "all", label: "Tất cả" },
  { value: "today", label: "Hôm nay" },
  { value: "yesterday", label: "Hôm qua" },
  { value: "tomorrow", label: "Ngày mai" },
  { value: "thisWeek", label: "Tuần này" },
  { value: "lastWeek", label: "Tuần trước" },
  { value: "nextWeek", label: "Tuần tới" },
];

const sortOptions = [
  { value: "createdAt", label: "Ngày tạo" },
  { value: "updatedAt", label: "Ngày cập nhật" },
  { value: "deadline", label: "Deadline" },
  { value: "priority", label: "Độ ưu tiên" },
  { value: "title", label: "Tên task" },
];

export const TaskFilterSheet: React.FC<TaskFilterSheetProps> = ({
  filters,
  onFiltersChange,
  taskCount = 0,
  className,
}) => {
  const [isOpen, setIsOpen] = React.useState(false);

  const handleStatusToggle = (status: TaskStatus): void => {
    const currentStatus = filters.status || [];
    const newStatus = currentStatus.includes(status)
      ? currentStatus.filter((s) => s !== status)
      : [...currentStatus, status];

    onFiltersChange({ ...filters, status: newStatus });
  };

  const handlePriorityToggle = (priority: TaskLevel): void => {
    const currentPriority = filters.priority || [];
    const newPriority = currentPriority.includes(priority)
      ? currentPriority.filter((p) => p !== priority)
      : [...currentPriority, priority];

    onFiltersChange({ ...filters, priority: newPriority });
  };

  const handleDateRangeChange = (dateRange: string): void => {
    onFiltersChange({
      ...filters,
      dateRange: dateRange as TaskQuery["dateRange"],
    });
  };

  const handleSortChange = (sortBy: string): void => {
    onFiltersChange({
      ...filters,
      sortBy: sortBy as TaskQuery["sortBy"],
    });
  };

  const handleSortOrderToggle = (): void => {
    onFiltersChange({
      ...filters,
      sortOrder: filters.sortOrder === "asc" ? "desc" : "asc",
    });
  };

  const handleSearchChange = (search: string): void => {
    onFiltersChange({ ...filters, search });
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

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          className={cn("relative xl:hidden ", className)}
        >
          <Filter className="h-4 w-4 " />
          {getActiveFilterCount() > 0 && (
            <Badge
              variant="destructive"
              className="absolute -top-2 -right-2 h-5 w-5 rounded-full p-0 text-xs"
            >
              {getActiveFilterCount()}
            </Badge>
          )}
        </Button>
      </SheetTrigger>

      <SheetContent className="w-full sm:max-w-md overflow-y-auto">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Filter & Sort Tasks
          </SheetTitle>
          <SheetDescription>
            Lọc và sắp xếp {taskCount} tasks theo tiêu chí
          </SheetDescription>
        </SheetHeader>

        <div className="space-y-6 py-6">
          {/* Search */}
          <div className="space-y-2">
            <Label className="flex items-center gap-2">
              <Search className="h-4 w-4" />
              Tìm kiếm
            </Label>
            <Input
              placeholder="Tìm theo tên, mô tả, ghi chú..."
              value={filters.search || ""}
              onChange={(e) => handleSearchChange(e.target.value)}
            />
          </div>

          <Separator />

          {/* Status Filter */}
          <div className="space-y-3">
            <Label className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4" />
              Trạng thái
            </Label>
            <div className="flex flex-wrap gap-2">
              {statusOptions.map((option) => (
                <Badge
                  key={option.value}
                  variant={
                    filters.status?.includes(option.value)
                      ? "default"
                      : "outline"
                  }
                  className={cn(
                    "cursor-pointer transition-all",
                    filters.status?.includes(option.value) && option.color
                  )}
                  onClick={() => handleStatusToggle(option.value)}
                >
                  {option.label}
                </Badge>
              ))}
            </div>
          </div>

          <Separator />

          {/* Priority Filter */}
          <div className="space-y-3">
            <Label className="flex items-center gap-2">
              <Flag className="h-4 w-4" />
              Độ ưu tiên
            </Label>
            <div className="flex flex-wrap gap-2">
              {priorityOptions.map((option) => (
                <Badge
                  key={option.value}
                  variant={
                    filters.priority?.includes(option.value)
                      ? "default"
                      : "outline"
                  }
                  className={cn(
                    "cursor-pointer transition-all",
                    filters.priority?.includes(option.value) && option.color
                  )}
                  onClick={() => handlePriorityToggle(option.value)}
                >
                  {option.label}
                </Badge>
              ))}
            </div>
          </div>

          <Separator />

          {/* Date Range */}
          <div className="space-y-3">
            <Label className="flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              Thời gian
            </Label>
            <Select
              value={filters.dateRange || "all"}
              onValueChange={handleDateRangeChange}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {dateRangeOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Separator />

          {/* Sort */}
          <div className="space-y-3">
            <Label className="flex items-center gap-2">
              <SortAsc className="h-4 w-4" />
              Sắp xếp
            </Label>
            <div className="flex gap-2">
              <Select
                value={filters.sortBy || "createdAt"}
                onValueChange={handleSortChange}
              >
                <SelectTrigger className="flex-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {sortOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button
                variant="outline"
                size="icon"
                onClick={handleSortOrderToggle}
                title={filters.sortOrder === "asc" ? "Tăng dần" : "Giảm dần"}
              >
                <SortAsc
                  className={cn(
                    "h-4 w-4 transition-transform",
                    filters.sortOrder === "desc" && "rotate-180"
                  )}
                />
              </Button>
            </div>
          </div>

          <Separator />

          {/* Clear Filters */}
          <Button
            variant="outline"
            onClick={clearAllFilters}
            className="w-full"
            disabled={getActiveFilterCount() === 0}
          >
            <X className="h-4 w-4 mr-2" />
            Xóa tất cả bộ lọc
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
};
