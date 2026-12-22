import { type FC, Suspense } from "react";
import { Loading } from "@/components/loading.component";
import { PrivateSession } from "@/features/auth/components/private-session.component";
import { TaskBoard } from "@/features/tasks/components/task-board.component";
import { getRequestUser } from "@/lib/supabase/server.utils";

const PrivateTasks: FC = async () => {
  const user = await getRequestUser();
  if (!user) return null;

  return (
    <PrivateSession key={user.userId} userId={user.userId} email={user.email}>
      <TaskBoard userId={user.userId} />
    </PrivateSession>
  );
};

const TasksPage: FC = () => (
  <Suspense fallback={<Loading />}>
    <PrivateTasks />
  </Suspense>
);

export default TasksPage;
