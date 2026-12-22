import type { Task } from "@repo/core/tasks";
import type { FC } from "react";
import { Controller } from "react-hook-form";
import { ActivityIndicator, View } from "react-native";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Text } from "@/components/ui/text";
import { useTaskForm } from "@/lib/query/hooks";
import { supabase } from "@/lib/supabase/client.adapter";
import { messages } from "@/shared/constants/messages.constants";
import { colors } from "@/shared/constants/theme.constants";
import { translateTaskError } from "@/shared/messages";

type TaskFormProps = { task: Task | null; userId: string; onDismiss: () => void };

const fieldError = (message?: string) => {
  if (!message) return messages.validation.fallback;
  return Object.hasOwn(messages.validation, message)
    ? messages.validation[message as keyof typeof messages.validation]
    : messages.validation.fallback;
};

export const TaskForm: FC<TaskFormProps> = ({ task, userId, onDismiss }) => {
  const {
    states: { form, isPending, error },
    actions: { handleSubmit },
  } = useTaskForm(supabase, userId, task, onDismiss);
  const translatedError = translateTaskError(error);

  return (
    <Dialog open onOpenChange={(open) => !open && !isPending && onDismiss()}>
      <DialogContent closeLabel={messages.close}>
        <DialogHeader>
          <DialogTitle>{task ? messages.tasks.edit : messages.tasks.create}</DialogTitle>
        </DialogHeader>
        <View className="gap-5">
          <Controller
            name="title"
            control={form.control}
            render={({ field, fieldState }) => (
              <View className="gap-2">
                <Label nativeID={`${field.name}-label`}>{messages.tasks.title}</Label>
                <Input
                  nativeID={field.name}
                  accessibilityLabelledBy={`${field.name}-label`}
                  ref={field.ref}
                  value={field.value}
                  onChangeText={field.onChange}
                  onBlur={field.onBlur}
                  editable={!isPending}
                  accessibilityLabel={messages.tasks.title}
                  placeholder={messages.tasks.placeholder}
                  autoFocus
                  multiline
                  returnKeyType="done"
                  submitBehavior="blurAndSubmit"
                  onSubmitEditing={() => handleSubmit()}
                  aria-invalid={fieldState.invalid}
                />
                {fieldState.invalid && (
                  <Text accessibilityRole="alert" className="text-[15px] text-destructive">
                    {fieldError(fieldState.error?.message)}
                  </Text>
                )}
              </View>
            )}
          />
          {translatedError && (
            <Text accessibilityRole="alert" className="text-[15px] text-destructive">
              {translatedError}
            </Text>
          )}
          <DialogFooter>
            <Button variant="outline" disabled={isPending} onPress={onDismiss}>
              <Text>{messages.cancel}</Text>
            </Button>
            <Button disabled={isPending} onPress={() => void handleSubmit()}>
              {isPending ? (
                <ActivityIndicator color={colors.contrast} />
              ) : (
                <Text>{task ? messages.tasks.save : messages.tasks.add}</Text>
              )}
            </Button>
          </DialogFooter>
        </View>
      </DialogContent>
    </Dialog>
  );
};
