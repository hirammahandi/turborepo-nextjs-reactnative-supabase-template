import type { Task } from "@repo/core/tasks";
import { Check, Pencil, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import type { FC } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

type TaskRowProps = {
  task: Task;
  disabled: boolean;
  onToggle: (task: Task) => void;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
};

export const TaskRow: FC<TaskRowProps> = ({ task, disabled, onToggle, onEdit, onDelete }) => {
  const t = useTranslations("tasks");
  const common = useTranslations("global");
  return (
    <li className="flex items-center justify-between gap-2 py-3 sm:py-4">
      <label className="group flex min-h-11 min-w-0 cursor-pointer items-center gap-4 has-disabled:cursor-not-allowed">
        <input
          type="checkbox"
          className="peer sr-only"
          checked={task.completed}
          disabled={disabled}
          aria-label={t(task.completed ? "reopen" : "complete", { title: task.title })}
          onChange={() => onToggle(task)}
        />
        <span className="grid size-6 shrink-0 place-items-center rounded-lg border-2 border-muted-foreground text-card group-hover:border-primary peer-checked:border-primary peer-checked:bg-primary peer-focus-visible:outline-3 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-primary">
          {task.completed && <Check className="size-4" aria-hidden="true" />}
        </span>
        <span className="text-lg wrap-anywhere peer-checked:text-muted-foreground peer-checked:line-through sm:text-xl">
          {task.title}
        </span>
      </label>
      <div className="flex shrink-0 text-muted-foreground">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          disabled={disabled}
          aria-label={t("editTask", { title: task.title })}
          title={t("edit")}
          onClick={() => onEdit(task)}
        >
          <Pencil />
        </Button>
        <Dialog>
          <DialogTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              disabled={disabled}
              aria-label={t("deleteTask", { title: task.title })}
              title={t("delete")}
            >
              <Trash2 />
            </Button>
          </DialogTrigger>
          <DialogContent closeLabel={common("close")}>
            <DialogHeader>
              <DialogTitle className="font-serif text-3xl leading-tight tracking-tight">
                {t("confirm")}
              </DialogTitle>
              <DialogDescription className="font-medium wrap-anywhere text-foreground">
                «{task.title}»
              </DialogDescription>
            </DialogHeader>
            <p className="text-muted-foreground">{t("warning")}</p>
            <DialogFooter>
              <DialogClose asChild>
                <Button type="button" variant="outline">
                  {common("cancel")}
                </Button>
              </DialogClose>
              <DialogClose asChild>
                <Button
                  type="button"
                  variant="destructive"
                  disabled={disabled}
                  onClick={() => onDelete(task.id)}
                >
                  {t("delete")}
                </Button>
              </DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </li>
  );
};
