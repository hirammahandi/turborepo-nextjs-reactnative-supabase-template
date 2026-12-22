"use client";

import type { Task } from "@repo/core/tasks";
import { useEffect, useState } from "react";
import { useTasks } from "@/lib/query/hooks";
import { getBrowserClient } from "@/lib/supabase/browser.utils";

export const useTaskBoard = (userId: string) => {
  const [client] = useState(getBrowserClient);
  const { states, actions } = useTasks(client, userId);
  const [editing, setEditing] = useState<Task | null>(null);
  const [notice, setNotice] = useState<"created" | "updated" | null>(null);
  const completed = states.tasks.filter((task) => task.completed).length;

  const handleEdit = (task: Task) => {
    setNotice(null);
    setEditing(task);
  };
  const handleCancel = () => setEditing(null);
  const handleSaved = () => {
    setNotice(editing ? "updated" : "created");
    setEditing(null);
  };

  useEffect(
    function dismissNoticeEffect() {
      if (!notice) return;
      const timeout = window.setTimeout(() => setNotice(null), 3000);
      return () => window.clearTimeout(timeout);
    },
    [notice],
  );

  return {
    states: { ...states, client, completed, editing, notice },
    actions: { ...actions, handleEdit, handleCancel, handleSaved },
  };
};
