"use client";

import { Check, Loader2, RefreshCw } from "lucide-react";
import { useTranslations } from "next-intl";
import type { FC } from "react";
import { Button } from "@/components/ui/button";
import { useTaskBoard } from "../hooks/use-task-board.hook";
import { TaskForm } from "./task-form.component";
import { TaskRow } from "./task-row.component";

type TaskBoardProps = { userId: string };

export const TaskBoard: FC<TaskBoardProps> = ({ userId }) => {
  const t = useTranslations("tasks");
  const {
    states: {
      client,
      tasks,
      completed,
      isLoading,
      isPending,
      isRefreshing,
      editing,
      error,
      notice,
    },
    actions: { handleRefresh, handleToggle, handleEdit, handleDelete, handleCancel, handleSaved },
  } = useTaskBoard(userId);

  return (
    <main className="mx-auto max-w-3xl pt-12 pb-24 sm:pt-20">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <h1 className="headline">{t.rich("title", { em: (word) => <em>{word}</em> })}</h1>
        {tasks.length > 0 && (
          <div className="mb-1.5 min-w-40">
            <p
              className="text-sm font-medium text-muted-foreground tabular-nums"
              aria-live="polite"
            >
              {t("progress", { completed, total: tasks.length })}
            </p>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-rule">
              <div
                className="h-full rounded-full bg-primary motion-safe:transition-[width]"
                style={{ width: `${(100 * completed) / tasks.length}%` }}
              />
            </div>
          </div>
        )}
      </div>
      <TaskForm
        key={editing?.id ?? "create"}
        client={client}
        userId={userId}
        task={editing}
        onSaved={handleSaved}
        onCancel={handleCancel}
      />
      <div className="mt-5 flex min-h-15 items-center justify-between gap-2 border-b border-border">
        <p className="text-sm text-primary" aria-live="polite">
          {isPending ? t("pending") : notice && t(notice)}
        </p>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          disabled={isLoading || isRefreshing || isPending || Boolean(editing)}
          onClick={handleRefresh}
        >
          <RefreshCw className={isRefreshing ? "animate-spin" : undefined} />
          {t(isRefreshing ? "refreshing" : "refresh")}
        </Button>
      </div>
      {error && (
        <p role="alert" className="mt-4 text-destructive">
          {t.has(error) ? t(error) : error}
        </p>
      )}
      {isLoading && (
        <p
          className="flex items-center justify-center gap-3 py-16 text-muted-foreground"
          aria-live="polite"
        >
          <Loader2 className="size-5 animate-spin text-primary" aria-hidden="true" />
          {t("loading")}
        </p>
      )}
      {!isLoading && !error && tasks.length === 0 && (
        <div className="py-16 text-center">
          <div className="mx-auto mb-5 grid size-16 -rotate-6 place-items-center rounded-2xl bg-wash text-primary">
            <Check className="size-9" aria-hidden="true" />
          </div>
          <h2 className="font-serif text-3xl tracking-tight">{t("empty")}</h2>
          <p className="mt-2 text-muted-foreground">{t("emptyHint")}</p>
        </div>
      )}
      <ul className="divide-y divide-rule">
        {tasks.map((task) => (
          <TaskRow
            key={task.id}
            task={task}
            disabled={isPending || Boolean(editing)}
            onToggle={handleToggle}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        ))}
      </ul>
    </main>
  );
};
