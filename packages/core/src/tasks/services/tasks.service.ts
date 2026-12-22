import type { AppClient } from "../../client.types";
import {
  type Task,
  type TaskChange,
  TaskErrorKey,
  type TaskFormValues,
} from "../types/tasks.types";

const unwrap = <T>({ data, error, status }: { data: T | null; error: unknown; status: number }) => {
  if (error || data === null) {
    const message = status === 406 ? TaskErrorKey.Unavailable : TaskErrorKey.Operation;
    throw Object.assign(new Error(message), { status, cause: error });
  }
  return data;
};

export const getTasks = async (client: AppClient, userId: string, signal?: AbortSignal) => {
  const query = client
    .from("tasks")
    .select()
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .order("id", { ascending: false });
  if (signal) query.abortSignal(signal);
  return unwrap<Task[]>(await query);
};

export const createTask = async (client: AppClient, { title }: TaskFormValues) =>
  unwrap<Task>(await client.from("tasks").insert({ title }).select().single());

export const updateTask = async (client: AppClient, id: string, change: TaskChange) =>
  unwrap<Task>(await client.from("tasks").update(change).eq("id", id).select().single());

export const deleteTask = async (client: AppClient, id: string) =>
  unwrap<Task>(await client.from("tasks").delete().eq("id", id).select().single());
