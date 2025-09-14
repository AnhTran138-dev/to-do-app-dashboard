export const TaskLevel = {
  LOW: "LOW",
  MEDIUM: "MEDIUM",
  HIGH: "HIGH",
  URGENT: "URGENT",
} as const;

export const TaskStatus = {
  PENDING: "PENDING",
  IN_PROGRESS: "IN_PROGRESS",
  COMPLETED: "COMPLETED",
  CANCELLED: "CANCELLED",
} as const;

export type TaskLevel = (typeof TaskLevel)[keyof typeof TaskLevel];

export type TaskStatus = (typeof TaskStatus)[keyof typeof TaskStatus];