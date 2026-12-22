import { Check, Plus } from "lucide-react-native";
import { styled } from "nativewind";
import type { FC } from "react";
import { ActivityIndicator, FlatList, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Icon } from "@/components/ui/icon";
import { Text } from "@/components/ui/text";
import { AccountHeader } from "@/features/auth/components/account-header.component";
import { messages } from "@/shared/constants/messages.constants";
import { colors } from "@/shared/constants/theme.constants";
import { translateTaskError } from "@/shared/messages";
import { useTaskList } from "../hooks/use-task-list.hook";
import { TaskForm } from "./task-form.component";
import { TaskRow } from "./task-row.component";

const ScreenSafeArea = styled(SafeAreaView);

type TaskListProps = { userId: string };

const EmptyList: FC = () => (
  <View className="flex-1 items-center justify-center gap-2.5 py-12">
    <View className="mb-5 size-16 -rotate-6 items-center justify-center rounded-2xl bg-secondary">
      <Icon as={Check} className="text-primary" size={36} />
    </View>
    <Text variant="h3" className="text-center font-serif">
      {messages.tasks.empty}
    </Text>
    <Text className="max-w-[300px] text-center text-base leading-6 text-muted-foreground">
      {messages.tasks.emptyDetail}
    </Text>
  </View>
);

export const TaskList: FC<TaskListProps> = ({ userId }) => {
  const {
    states: { tasks, total, completed, busy, isLoading, isRefreshing, isPending, error, dialog },
    actions: {
      handleRefresh,
      handleToggle,
      handleCreate,
      handleEdit,
      handleRequestDelete,
      handleConfirmDelete,
      handleDismiss,
    },
  } = useTaskList(userId);
  const translatedError = translateTaskError(error);

  return (
    <ScreenSafeArea className="flex-1 bg-background">
      <FlatList
        contentContainerClassName="mx-auto w-full max-w-[620px] flex-grow px-6"
        data={tasks}
        refreshing={isRefreshing}
        onRefresh={handleRefresh}
        ListHeaderComponent={
          <View>
            <AccountHeader />
            <View className="flex-row flex-wrap items-center justify-between gap-3 pt-7 pb-2">
              <Text variant="h1" className="font-serif text-[44px] tracking-[-1.7px]">
                {messages.tasks.heading}
              </Text>
              <Button
                variant="ghost"
                disabled={isPending || isLoading || isRefreshing}
                onPress={handleRefresh}
              >
                <Text>{messages.tasks.refresh}</Text>
              </Button>
            </View>
            {total > 0 && (
              <View className="gap-3 pb-3.5">
                <Text accessibilityLiveRegion="polite" className="text-base text-muted-foreground">
                  {messages.tasks.progress(completed, total)}
                </Text>
                <View className="h-1 overflow-hidden rounded-full bg-border">
                  <View
                    className="h-1 rounded-full bg-primary"
                    style={{ width: `${(completed / total) * 100}%` }}
                  />
                </View>
              </View>
            )}
          </View>
        }
        ListEmptyComponent={
          isLoading ? (
            <ActivityIndicator
              className="py-12"
              accessibilityLabel={messages.tasks.loading}
              color={colors.accent}
            />
          ) : translatedError ? undefined : (
            <EmptyList />
          )
        }
        renderItem={({ item }) => (
          <TaskRow
            task={item}
            disabled={busy}
            onToggle={handleToggle}
            onEdit={handleEdit}
            onDelete={handleRequestDelete}
          />
        )}
      />
      <View className="mx-auto w-full max-w-[620px] gap-3 px-6 pt-4 pb-5">
        {translatedError && (
          <Text accessibilityRole="alert" className="text-[15px] text-destructive">
            {translatedError}
          </Text>
        )}
        <Button disabled={busy} onPress={handleCreate}>
          <Icon as={Plus} className="text-primary-foreground" size={18} />
          <Text>{messages.tasks.create}</Text>
        </Button>
      </View>
      {dialog?.kind === "form" && (
        <TaskForm
          key={dialog.task?.id ?? "create"}
          userId={userId}
          task={dialog.task}
          onDismiss={handleDismiss}
        />
      )}
      <Dialog open={dialog?.kind === "delete"} onOpenChange={(open) => !open && handleDismiss()}>
        <DialogContent closeLabel={messages.close}>
          <DialogHeader>
            <DialogTitle>{messages.tasks.confirmDelete}</DialogTitle>
            <DialogDescription>
              {dialog?.kind === "delete" ? dialog.task.title : ""}
            </DialogDescription>
          </DialogHeader>
          <Text className="text-base text-muted-foreground">{messages.tasks.irreversible}</Text>
          <DialogFooter>
            <Button variant="outline" disabled={busy} onPress={handleDismiss}>
              <Text>{messages.cancel}</Text>
            </Button>
            <Button variant="destructive" disabled={busy} onPress={handleConfirmDelete}>
              <Text>{messages.tasks.delete}</Text>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </ScreenSafeArea>
  );
};
