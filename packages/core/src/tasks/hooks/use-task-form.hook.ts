import { zodResolver } from "@hookform/resolvers/zod";
import { type SubmitHandler, useForm } from "react-hook-form";
import type { AppClient } from "../../client.types";
import { updateCachedList } from "../../lib/query/cache";
import { useMutation, useQueryClient } from "../../lib/query/hooks";
import { taskSchema } from "../schemas/tasks.schema";
import { createTask, updateTask } from "../services/tasks.service";
import type { Task, TaskFormValues } from "../types/tasks.types";
import { tasksKey } from "./use-tasks.hook";

export const useTaskForm = (
  client: AppClient,
  userId: string,
  task: Task | null,
  onSaved: () => void,
) => {
  const cache = useQueryClient();
  const form = useForm<TaskFormValues>({
    resolver: zodResolver(taskSchema),
    defaultValues: { title: task?.title ?? "" },
  });
  const saveTaskMutation = useMutation({
    mutationFn: (values: TaskFormValues) =>
      task ? updateTask(client, task.id, values) : createTask(client, values),
    onSuccess: (saved) => updateCachedList(cache, tasksKey(userId), saved),
  });
  const handleSaveTask: SubmitHandler<TaskFormValues> = (values) => {
    saveTaskMutation.mutate(values, {
      onSuccess: () => {
        if (!task) form.reset();
        onSaved();
      },
    });
  };
  return {
    states: {
      form,
      isPending: saveTaskMutation.isPending,
      error: saveTaskMutation.error?.message ?? null,
    },
    actions: { handleSubmit: form.handleSubmit(handleSaveTask) },
  };
};
