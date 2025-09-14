import { queryKey } from "@/lib/query-key";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { tasksService } from "../services/tasks.service";
import type { TaskQuery, TaskRequest } from "../models/index.model";
import type { TaskStatus } from "../enums/index.enum";
import { toast } from "sonner";

export const useTaskListQuery = (filters?: TaskQuery) => {
  return useQuery({
    queryKey: [queryKey.tasks.getAll, filters],
    queryFn: async () => tasksService.get.findAll(filters),
  });
};

export const useTaskMutation = () => {
  const queryClient = useQueryClient();
  const createMutation = useMutation({
    mutationKey: [queryKey.tasks.create],
    mutationFn: async (task: TaskRequest) => tasksService.post.create(task),
  });

  const updateMutation = useMutation({
    mutationKey: [queryKey.tasks.update],
    mutationFn: async ({
      id,
      task,
    }: {
      id: string;
      task: Partial<TaskRequest>;
    }) => tasksService.put.update(id, task),
  });

  const updateStatusMutation = useMutation({
    mutationKey: [queryKey.tasks.updateStatus],
    mutationFn: async ({
      id,
      status,
    }: {
      id: string;
      status: TaskStatus;
    }) => tasksService.put.updateStatus(id, status),
  });

  const deleteMutation = useMutation({
    mutationKey: [queryKey.tasks.delete],
    mutationFn: async (id: string) => tasksService.delete.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [queryKey.tasks.getAll] });
      toast.success("Task deleted");
    },
    onError: () => {
      toast.error("Failed to delete task");
    },
  });

  return { createMutation, updateMutation, updateStatusMutation, deleteMutation };
};
