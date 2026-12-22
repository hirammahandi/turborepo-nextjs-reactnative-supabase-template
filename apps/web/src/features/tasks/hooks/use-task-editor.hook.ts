"use client";

import type { AppClient } from "@repo/core/client.types";
import type { Task } from "@repo/core/tasks";
import { useEffect } from "react";
import { useTaskForm } from "@/lib/query/hooks";

export const useTaskEditor = (
  client: AppClient,
  userId: string,
  task: Task | null,
  onSaved: () => void,
) => {
  const { states, actions } = useTaskForm(client, userId, task, onSaved);
  const { setFocus } = states.form;

  useEffect(
    function focusTaskTitleEffect() {
      if (task) setFocus("title", { shouldSelect: true });
    },
    [setFocus, task],
  );

  return { states, actions };
};
