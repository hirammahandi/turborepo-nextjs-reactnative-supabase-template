import { MutationCache, QueryCache, QueryClient } from "@tanstack/react-query";

export { QueryClientProvider, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
export type { QueryClient };

const isUnauthorized = (error: Error) =>
  "status" in error && (error.status === 401 || error.status === 403);

export const createQueryClient = (onUnauthorized: () => void) => {
  const onError = (error: Error) => {
    if (isUnauthorized(error)) onUnauthorized();
  };
  return new QueryClient({
    queryCache: new QueryCache({ onError }),
    mutationCache: new MutationCache({ onError }),
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        gcTime: 300_000,
        refetchOnWindowFocus: false,
        retry: (attempt, error) => !isUnauthorized(error) && attempt < 3,
      },
    },
  });
};
