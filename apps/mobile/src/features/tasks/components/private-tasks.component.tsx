import type { FC } from "react";
import { useSessionQueries } from "@/features/auth/hooks/use-session-queries.hook";
import { TaskList } from "@/features/tasks/components/task-list.component";
import { QueryClientProvider } from "@/lib/query/hooks";

type PrivateTasksProps = { userId: string; onUnauthorized: () => void };

export const PrivateTasks: FC<PrivateTasksProps> = ({ userId, onUnauthorized }) => {
  const {
    states: { client },
  } = useSessionQueries(onUnauthorized);

  return (
    <QueryClientProvider client={client}>
      <TaskList userId={userId} />
    </QueryClientProvider>
  );
};
