import type { Task } from "@repo/core/tasks";
import { useState } from "react";
import { useTasks } from "@/lib/query/hooks";
import { supabase } from "@/lib/supabase/client.adapter";

type TaskDialog = { kind: "form"; task: Task | null } | { kind: "delete"; task: Task };

export const useTaskList = (userId: string) => {
  const { states, actions } = useTasks(supabase, userId);
  const [dialog, setDialog] = useState<TaskDialog | null>(null);
  const completed = states.tasks.filter((task) => task.completed).length;
  const total = states.tasks.length;
  const busy = states.isPending || states.isLoading || states.isRefreshing;

  const handleRefresh = () => {
    if (!busy) actions.handleRefresh();
  };
  const handleCreate = () => setDialog({ kind: "form", task: null });
  const handleEdit = (task: Task) => setDialog({ kind: "form", task });
  const handleRequestDelete = (task: Task) => setDialog({ kind: "delete", task });
  const handleDismiss = () => setDialog(null);
  const handleConfirmDelete = () => {
    if (dialog?.kind !== "delete" || busy) return;
    actions.handleDelete(dialog.task.id);
    handleDismiss();
  };

  return {
    states: { ...states, busy, dialog, completed, total },
    actions: {
      handleRefresh,
      handleToggle: actions.handleToggle,
      handleCreate,
      handleEdit,
      handleRequestDelete,
      handleDismiss,
      handleConfirmDelete,
    },
  };
};
