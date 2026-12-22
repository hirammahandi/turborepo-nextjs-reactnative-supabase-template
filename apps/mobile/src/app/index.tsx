import type { FC } from "react";
import { useSessionContext } from "@/features/auth/hooks/use-session-context.hook";
import { PrivateTasks } from "@/features/tasks/components/private-tasks.component";

const TasksScreen: FC = () => {
  const session = useSessionContext();
  const user = session.states.user;
  if (!user) return null;

  return (
    <PrivateTasks
      key={user.id}
      userId={user.id}
      onUnauthorized={session.actions.handleUnauthorized}
    />
  );
};

export default TasksScreen;
