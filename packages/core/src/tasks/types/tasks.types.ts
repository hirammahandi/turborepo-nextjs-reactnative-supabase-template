import type { z } from "zod";
import type { Database } from "../../client.types";
import type { taskSchema } from "../schemas/tasks.schema";

export type Task = Database["public"]["Tables"]["tasks"]["Row"];
export type TaskChange = { title: string } | { completed: boolean };

export const TaskErrorKey = {
  Unavailable: "unavailable",
  Operation: "operationFailed",
} as const;

export type TaskErrorKey = (typeof TaskErrorKey)[keyof typeof TaskErrorKey];

export type TaskFormValues = z.infer<typeof taskSchema>;
