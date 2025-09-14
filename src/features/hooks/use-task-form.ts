import { useForm } from "react-hook-form";
import type { TaskSchema } from "../schema/index.schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { taskSchema } from "../schema/index.schema";
import { useTaskMutation } from "./use-task";
import { toast } from "sonner";
import { TaskLevel } from "../enums/index.enum";
import { useQueryClient } from "@tanstack/react-query";
import { queryKey } from "@/lib/query-key";
import type { Task } from "../models/index.model";
import { useEffect } from "react";

interface UseTaskFormProps {
  taskId?: string;
  editingTask?: Task | null;
  onClose?: () => void;
}

export const useTaskForm = ({
  taskId,
  editingTask,
  onClose,
}: UseTaskFormProps) => {
  const { createMutation, updateMutation } = useTaskMutation();
  const queryClient = useQueryClient();

  const form = useForm<TaskSchema>({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: "",
      description: "",
      timeToDo: 30,
      priority: TaskLevel.LOW,
    },
  });

  // Populate form when editing task
  useEffect(() => {
    if (editingTask) {
      form.reset({
        title: editingTask.title,
        description: editingTask.description,
        timeToDo: editingTask.timeToDo,
        priority: editingTask.priority,
        startTime: editingTask.startTime
          ? new Date(editingTask.startTime)
          : undefined,
        note: editingTask.note || "",
      });
    } else {
      form.reset({
        title: "",
        description: "",
        timeToDo: 30,
        priority: TaskLevel.LOW,
      });
    }
  }, [editingTask, form]);

  const onSubmit = form.handleSubmit((data) => {
    if (taskId) {
      updateMutation.mutate(
        { id: taskId, task: data },
        {
          onSuccess: () => {
            toast.success("Task updated");
            form.reset();

            queryClient.invalidateQueries({
              queryKey: [queryKey.tasks.getAll],
            });
            queryClient.invalidateQueries({
              queryKey: [queryKey.dashboard.stats],
            });

            setTimeout(() => {
              onClose?.();
            }, 4000);
          },
          onError: () => {
            toast.error("Failed to update task");
          },
        }
      );
    } else {
      createMutation.mutate(data, {
        onSuccess: () => {
          toast.success("Task created");
          form.reset();

          queryClient.invalidateQueries({ queryKey: [queryKey.tasks.getAll] });
          queryClient.invalidateQueries({
            queryKey: [queryKey.dashboard.stats],
          });

          setTimeout(() => {
            onClose?.();
          }, 4000);
        },
        onError: () => {
          toast.error("Failed to create task");
        },
      });
    }
  });

  return {
    form,
    onSubmit,
    isLoading: createMutation.isPending || updateMutation.isPending,
  };
};
