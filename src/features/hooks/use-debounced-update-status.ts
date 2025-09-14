import { useCallback, useRef } from 'react';
import { useTaskMutation } from './use-task';
import { useQueryClient } from '@tanstack/react-query';
import { queryKey } from '@/lib/query-key';
import { toast } from 'sonner';
import type { TaskStatus } from '../enums/index.enum';

interface PendingUpdate {
  taskId: string;
  newStatus: TaskStatus;
  originalStatus: TaskStatus;
}

export const useDebouncedUpdateStatus = (debounceMs: number = 500) => {
  const { updateStatusMutation } = useTaskMutation();
  const queryClient = useQueryClient();
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const pendingUpdatesRef = useRef<Map<string, PendingUpdate>>(new Map());

  const debouncedUpdateStatus = useCallback(
    async (taskId: string, newStatus: TaskStatus, originalStatus: TaskStatus) => {
      // Store the pending update
      pendingUpdatesRef.current.set(taskId, {
        taskId,
        newStatus,
        originalStatus,
      });

      // Clear existing timer
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }

      // Set new timer
      debounceTimerRef.current = setTimeout(async () => {
        const updates = Array.from(pendingUpdatesRef.current.values());
        pendingUpdatesRef.current.clear();

        // Process all pending updates
        const failedUpdates: PendingUpdate[] = [];
        
        for (const update of updates) {
          try {
            await updateStatusMutation.mutateAsync({
              id: update.taskId,
              status: update.newStatus,
            });
          } catch (error) {
            failedUpdates.push(update);
            console.error('Error updating task status:', error);
          }
        }

        // Show appropriate toast messages
        const successCount = updates.length - failedUpdates.length;
        if (successCount > 0 && failedUpdates.length === 0) {
          // All successful
          toast.success(
            successCount === 1 
              ? `Task status updated successfully`
              : `${successCount} tasks updated successfully`
          );
        } else if (successCount > 0 && failedUpdates.length > 0) {
          // Partial success
          toast.warning(
            `${successCount} tasks updated, ${failedUpdates.length} failed`
          );
        } else {
          // All failed
          toast.error('Failed to update task status');
        }

        // Invalidate and refetch tasks after all updates (this will revert failed optimistic updates)
        await queryClient.invalidateQueries({
          queryKey: [queryKey.tasks.getAll],
        });
      }, debounceMs);
    },
    [updateStatusMutation, queryClient, debounceMs]
  );

  const cancelPendingUpdates = useCallback(() => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
    pendingUpdatesRef.current.clear();
  }, []);

  return {
    debouncedUpdateStatus,
    cancelPendingUpdates,
    hasPendingUpdates: () => pendingUpdatesRef.current.size > 0,
  };
};
