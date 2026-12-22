import { useEffect, useState } from "react";
import { createQueryClient } from "@/lib/query/hooks";

export const useSessionQueries = (onUnauthorized: () => void) => {
  const [client] = useState(() => createQueryClient(onUnauthorized));

  useEffect(
    function clearSessionCacheEffect() {
      return () => client.clear();
    },
    [client],
  );

  return { states: { client }, actions: {} };
};
