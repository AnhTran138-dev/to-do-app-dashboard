"use client";

import { Button } from "@/components/ui/button";

import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useTaskForm } from "@/features/hooks/use-task-form";
import { contentScript } from "@/lib/content-script";
import type React from "react";
import {
  Clock,
  Flag,
  CheckCircle,
  FileText,
  AlignLeft,
  Hash,
  CalendarIcon,
} from "lucide-react";
import { TaskLevel } from "@/features/enums/index.enum";
import type { Task } from "@/features/models/index.model";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { Calendar } from "@/components/ui/calendar";
import { vi } from "date-fns/locale";
import {
  AlertDialogCancel,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface TaskFormProps {
  editingTask?: Task | null;
  onClose?: () => void;
}

const TaskForm: React.FC<TaskFormProps> = ({ editingTask, onClose }) => {
  const { form, onSubmit, isLoading } = useTaskForm({ 
    taskId: editingTask?.id, 
    editingTask,
    onClose 
  });

  const priorityOptions = [
    { value: TaskLevel.LOW, label: "Thấp", color: "text-green-600" },
    { value: TaskLevel.MEDIUM, label: "Trung bình", color: "text-yellow-600" },
    { value: TaskLevel.HIGH, label: "Cao", color: "text-orange-600" },
    { value: TaskLevel.URGENT, label: "Khẩn cấp", color: "text-red-600" },
  ];

  const timeOptions = [
    { value: 15, label: "15 phút" },
    { value: 30, label: "30 phút" },
    { value: 45, label: "45 phút" },
    { value: 60, label: "60 phút" },
    { value: 90, label: "90 phút" },
    { value: 120, label: "120 phút" },
    { value: 180, label: "180 phút" },
    { value: 240, label: "240 phút" },
  ];

  return (
    <form onSubmit={onSubmit}>
      <Form {...form}>
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2 text-lg sm:text-xl lg:text-2xl">
            <FileText className="h-5 w-5" />
            {editingTask
              ? contentScript.tasks.features.editTask.title
              : contentScript.tasks.features.addTask.title}
          </AlertDialogTitle>
          <AlertDialogDescription className="text-xs sm:text-base text-left">
            {editingTask
              ? contentScript.tasks.features.editTask.description
              : contentScript.tasks.features.addTask.description}
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div className="grid gap-6 py-6 grid-cols-1 sm:grid-cols-3">
          {/* Title Field */}
          <div className="space-y-5 col-span-1 sm:col-span-2">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center gap-2">
                    <Hash className="h-4 w-4" />
                    Tiêu đề công việc *
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Nhập tiêu đề công việc..."
                      {...field}
                      className="text-base"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <FormField
                control={form.control}
                name="priority"
                render={({ field }) => (
                  <FormItem className="flex-1">
                    <FormLabel className="flex items-center gap-2">
                      <Flag className="h-4 w-4" />
                      Mức độ ưu tiên *
                    </FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Chọn mức độ ưu tiên" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {priorityOptions.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            <span>{option.label}</span>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="timeToDo"
                render={({ field }) => (
                  <FormItem className="flex-1">
                    <FormLabel className="flex items-center gap-2">
                      <Clock className="h-4 w-4" />
                      Thời gian làm (phút) *
                    </FormLabel>
                    <Select
                      onValueChange={(value) => field.onChange(Number(value))}
                      defaultValue={String(field.value)}
                    >
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Chọn thời gian dự kiến" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {timeOptions.map((option) => (
                          <SelectItem
                            key={option.value}
                            value={String(option.value)}
                          >
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="startTime"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      <CalendarIcon className="h-4 w-4" />
                      Ngày bắt đầu
                    </FormLabel>
                    <FormControl>
                      <Popover>
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button
                              variant={"outline"}
                              className={cn(
                                " pl-3 text-left font-normal",
                                !field.value && "text-muted-foreground"
                              )}
                            >
                              {field.value ? (
                                format(field.value, "PPP", { locale: vi })
                              ) : (
                                <span>Pick a date</span>
                              )}
                              <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={field.value}
                            locale={vi}
                            onSelect={field.onChange}
                            disabled={(date) =>
                              date < new Date(new Date().setHours(0, 0, 0, 0))
                            }
                            captionLayout="dropdown"
                          />
                        </PopoverContent>
                      </Popover>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center gap-2">
                    <AlignLeft className="h-4 w-4" />
                    Mô tả công việc *
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Nhập mô tả công việc..."
                      {...field}
                      className="text-base min-h-[120px]"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <div>
            <FormField
              control={form.control}
              name="note"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4" />
                    Ghi chú
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Nhập ghi chú..."
                      {...field}
                      className="text-base min-h-[120px] md:min-h-[355px] lg:min-h-[280px]"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </div>

        <AlertDialogFooter className="gap-2">
          <AlertDialogCancel>Hủy</AlertDialogCancel>
          <Button type="submit" disabled={isLoading}>
            {isLoading ? "Đang lưu..." : editingTask ? "Cập nhật" : "Lưu"}
          </Button>
        </AlertDialogFooter>
      </Form>
    </form>
  );
};

export default TaskForm;
