import type { AppClient } from "../../client.types";
import { updateCachedList } from "../../lib/query/cache";
import { useMutation, useQuery, useQueryClient } from "../../lib/query/hooks";
import { deleteTask, getTasks, updateTask } from "../services/tasks.service";
import type { Task } from "../types/tasks.types";

const TASKS_QUERY_KEY = "tasks" as const;
export const tasksKey = (userId: string) => [TASKS_QUERY_KEY, userId] as const;

export const useTasks = (client: AppClient, userId: string) => {
  const cache = useQueryClient();
  const queryKey = tasksKey(userId);
  const tasks = useQuery({
    queryKey,
    queryFn: ({ signal }) => getTasks(client, userId, signal),
  });
  const changeTaskMutation = useMutation({
    mutationFn: (change: Task | string) =>
      typeof change === "string"
        ? deleteTask(client, change)
        : updateTask(client, change.id, { completed: !change.completed }),
    onSuccess: (task, change) =>
      updateCachedList(cache, queryKey, task, typeof change === "string"),
  });

  const handleRefresh = () => {
    changeTaskMutation.reset();
    void tasks.refetch();
  };
  return {
    states: {
      tasks: tasks.data ?? [],
      isLoading: tasks.isLoading,
      isRefreshing: tasks.isRefetching,
      isPending: changeTaskMutation.isPending,
      error: changeTaskMutation.error?.message ?? tasks.error?.message ?? null,
    },
    actions: {
      handleRefresh,
      handleToggle: (task: Task) => changeTaskMutation.mutate(task),
      handleDelete: (id: string) => changeTaskMutation.mutate(id),
    },
  };
};
