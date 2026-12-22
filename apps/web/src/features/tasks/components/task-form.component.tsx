import type { AppClient } from "@repo/core/client.types";
import type { Task } from "@repo/core/tasks";
import { Check, Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import type { FC } from "react";
import { Controller } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useTaskEditor } from "../hooks/use-task-editor.hook";

type TaskFormProps = {
  client: AppClient;
  userId: string;
  task: Task | null;
  onSaved: () => void;
  onCancel: () => void;
};

export const TaskForm: FC<TaskFormProps> = ({ client, userId, task, onSaved, onCancel }) => {
  const t = useTranslations("tasks");
  const common = useTranslations("global");
  const errors = useTranslations("global.formErrors");
  const {
    states: { form, isPending, error },
    actions: { handleSubmit },
  } = useTaskEditor(client, userId, task, onSaved);

  return (
    <form method="post" noValidate onSubmit={handleSubmit} aria-busy={isPending}>
      <fieldset disabled={!form.formState.isReady}>
        <FieldGroup>
          <div className="grid items-start gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
            <Controller
              control={form.control}
              name="title"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>
                    {t(task ? "editTitle" : "newTask")}
                    <span aria-hidden="true" className="text-destructive">
                      *
                    </span>
                  </FieldLabel>
                  <Input
                    {...field}
                    id={field.name}
                    required
                    autoComplete="off"
                    placeholder={t("placeholder")}
                    readOnly={isPending}
                    aria-invalid={fieldState.invalid}
                    aria-describedby={fieldState.invalid ? "title-error" : undefined}
                  />
                  {fieldState.invalid && (
                    <FieldError id="title-error">
                      {fieldState.error?.message ? errors(fieldState.error.message) : null}
                    </FieldError>
                  )}
                </Field>
              )}
            />
            <div className="flex flex-wrap gap-2 sm:mt-7">
              {task && (
                <Button type="button" variant="outline" onClick={onCancel} disabled={isPending}>
                  {common("cancel")}
                </Button>
              )}
              <Button type="submit" className="flex-1" disabled={isPending}>
                {task ? <Check /> : <Plus />}
                {t(isPending ? "pending" : task ? "save" : "create")}
              </Button>
            </div>
          </div>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {t.has(error) ? t(error) : error}
            </p>
          )}
        </FieldGroup>
      </fieldset>
    </form>
  );
};
