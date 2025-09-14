import React from "react";
import { ContentTemplate } from "@/components/template/content";
import { Button } from "@/components/ui/button";
import { contentScript } from "@/lib/content-script";
import { BrushCleaning, Plus } from "lucide-react";
import TaskForm from "./components/task-form";
import TaskContent from "./components/task-content";
import TaskBoard from "./components/task-board";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useQueryClient } from "@tanstack/react-query";
import { useTaskListQuery } from "@/features/hooks/use-task";
import { tasksService } from "@/features/services/tasks.service";
import { queryKey } from "@/lib/query-key";
import { TaskFilterSheet } from "@/components/organisms/task-filter-sheet";
import { TaskFilterSelects } from "@/components/molecules/task-filter-selects";
import type { Task, TaskQuery } from "@/features/models/index.model";

const TaskScreen: React.FC = () => {
  const [isOpen, setIsOpen] = React.useState(false);
  const [editingTask, setEditingTask] = React.useState<Task | null>(null);
  const [showClearDialog, setShowClearDialog] = React.useState(false);
  const [filters, setFilters] = React.useState<TaskQuery>({
    status: [],
    priority: [],
    dateRange: "all",
    sortBy: "createdAt",
    sortOrder: "desc",
    search: "",
  });
  
  const { data: tasks } = useTaskListQuery(filters);
  const queryClient = useQueryClient();

  const handleEditTask = React.useCallback((task: Task): void => {
    setEditingTask(task);
    setIsOpen(true);
  }, []);

  const handleCreateNew = React.useCallback((): void => {
    setEditingTask(null);
    setIsOpen(true);
  }, []);

  const handleClose = React.useCallback((): void => {
    setIsOpen(false);
    setEditingTask(null);
  }, []);

  const handleClearAllTasks = React.useCallback(async (): Promise<void> => {
    try {
      await tasksService.delete.removeAll();
      await queryClient.invalidateQueries({ queryKey: [queryKey.tasks.getAll] });
      setShowClearDialog(false);
      console.log('✅ All tasks cleared successfully');
    } catch (error: unknown) {
      if (error instanceof Error) {
        console.error('❌ Failed to clear tasks:', error.message);
      } else {
        console.error('❌ Failed to clear tasks: Unknown error');
      }
    }
  }, [queryClient]);

  return (
    <TooltipProvider>
      <ContentTemplate
        title={contentScript.tasks.title}
        description={contentScript.tasks.description}
        // content={<TaskContent />}
        size="xl"
      >
        <AlertDialog open={isOpen} onOpenChange={setIsOpen}>
          <div className="flex w-full justify-between items-center px-0 sm:px-10">
            <div className="flex items-center">
              <div className="text-sm text-white font-bold mr-4 hidden sm:block">
                {tasks?.length ?? 0} Tasks
              </div>
              
              <AlertDialogTrigger asChild>
                <Button className="ml-4">
                  <Plus className="h-4 w-4" />
                  <span className="hidden lg:inline">
                    {contentScript.tasks.features.addTask.title}
                  </span>
                </Button>
              </AlertDialogTrigger>

              <Tooltip>
                <TooltipTrigger asChild>
                  <Button 
                    variant="outline" 
                    className="ml-4"
                    disabled={tasks?.length === 0}
                    onClick={() => setShowClearDialog(true)}
                  >
                    <BrushCleaning className="h-4 w-4 text-black" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Xóa tất cả tasks</p>
                </TooltipContent>
              </Tooltip>
            </div>

            <div className="flex items-center">
              <div className="text-sm text-white font-bold mr-4 inline sm:hidden">
                {tasks?.length ?? 0} Tasks
              </div>
              <TaskFilterSheet
                filters={filters}
                onFiltersChange={setFilters}
                taskCount={tasks?.length ?? 0}
              />
            </div>

            <div className="hidden xl:block py-4">
              <TaskFilterSelects filters={filters} onFiltersChange={setFilters} />
            </div>
          </div>

          <AlertDialogContent className="sm:max-w-6xl">
            <TaskForm onClose={handleClose} editingTask={editingTask} />
          </AlertDialogContent>
        </AlertDialog>

        <ContextMenu modal={false}>
          <ContextMenuTrigger className="py-4 w-full">
            <TaskBoard tasks={tasks} onEditTask={handleEditTask} />
          </ContextMenuTrigger>
          <ContextMenuContent className="w-52">
            <ContextMenuItem inset onClick={handleCreateNew}>
              <Plus className="h-4 w-4 mr-2" />
              {contentScript.tasks.features.addTask.title}
            </ContextMenuItem>
          </ContextMenuContent>
        </ContextMenu>
      </ContentTemplate>

      {/* Clear All Tasks Confirmation Dialog */}
      <AlertDialog open={showClearDialog} onOpenChange={setShowClearDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xác nhận xóa tất cả tasks</AlertDialogTitle>
            <AlertDialogDescription>
              Bạn có chắc chắn muốn xóa tất cả {tasks?.length ?? 0} tasks? 
              Hành động này không thể hoàn tác. Dữ liệu sẽ không tự động tải lại.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Hủy</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleClearAllTasks}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Xóa tất cả
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </TooltipProvider>
  );
};

export default TaskScreen;