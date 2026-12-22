import type { Task } from "@repo/core/tasks";
import { Check, Pencil, Trash2 } from "lucide-react-native";
import type { FC } from "react";
import { Pressable, View } from "react-native";
import { Icon } from "@/components/ui/icon";
import { Text } from "@/components/ui/text";
import { messages } from "@/shared/constants/messages.constants";

type TaskRowProps = {
  task: Task;
  disabled: boolean;
  onToggle: (task: Task) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
};

export const TaskRow: FC<TaskRowProps> = ({ task, disabled, onToggle, onEdit, onDelete }) => (
  <View className="flex-row items-center border-b border-border py-2">
    <Pressable
      accessibilityRole="checkbox"
      accessibilityLabel={task.title}
      accessibilityState={{ checked: task.completed, disabled }}
      disabled={disabled}
      onPress={() => onToggle(task)}
      className="min-h-14 flex-1 flex-row items-center gap-3.5 py-2 active:opacity-65"
    >
      <View
        className={`size-[26px] items-center justify-center rounded-lg border ${
          task.completed ? "border-primary bg-primary" : "border-input"
        }`}
      >
        {task.completed && <Icon as={Check} className="text-primary-foreground" size={14} />}
      </View>
      <Text
        className={`flex-1 text-lg leading-6 ${
          task.completed ? "text-muted-foreground line-through" : "text-foreground"
        }`}
      >
        {task.title}
      </Text>
    </Pressable>
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={messages.tasks.editLabel(task.title)}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={() => onEdit(task)}
      className="size-12 items-center justify-center rounded-[14px] active:bg-secondary"
    >
      <Icon as={Pencil} className="text-primary" size={18} />
    </Pressable>
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={messages.tasks.deleteLabel(task.title)}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={() => onDelete(task)}
      className="size-12 items-center justify-center rounded-[14px] active:bg-secondary"
    >
      <Icon as={Trash2} className="text-muted-foreground" size={18} />
    </Pressable>
  </View>
);
