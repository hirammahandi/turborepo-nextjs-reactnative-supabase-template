import type { QueryClient } from "./hooks";

export const updateCachedList = async <T extends { id: string }>(
  client: QueryClient,
  queryKey: readonly string[],
  item: T,
  remove = false,
) => {
  // Never replace a pending initial load with a partial list or recreate a cleared session.
  if (!client.getQueryData(queryKey)) {
    await client.invalidateQueries({ queryKey, exact: true });
    return;
  }
  await client.cancelQueries({ queryKey, exact: true });
  client.setQueryData<T[]>(queryKey, (current) => {
    if (!current) return undefined;
    if (remove) return current.filter((entry) => entry.id !== item.id);
    if (!current.some((entry) => entry.id === item.id)) return [item, ...current];
    return current.map((entry) => (entry.id === item.id ? item : entry));
  });
};
