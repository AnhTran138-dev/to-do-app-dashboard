import { z } from "zod";
import { TaskLevel } from "../enums/index.enum";

export const taskSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().min(1, "Description is required"),
  timeToDo: z
    .number()
    .min(30, "Time is required")
    .max(3600, "Time must be less than 3600 seconds"),
  priority: z.nativeEnum(TaskLevel, "Priority is required"),
  startTime: z
    .date()
    .min(new Date(), "Start time must be in the future")
    .optional(),
  note: z.string().optional(),
});

export type TaskSchema = z.infer<typeof taskSchema>;
