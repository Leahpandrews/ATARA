import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/components/ui/use-toast";

/**
 * Generic optimistic mutation hook.
 *
 * In onMutate: cancels in-flight queries, snapshots the cache, and writes the
 * expected entry via updateCache so the UI updates instantly.
 * In onError: rolls back to the snapshot and shows a toast.
 * In onSuccess: invalidates so the server-truth refetch lands.
 *
 * @param {Object} opts
 * @param {string[]} opts.queryKey - Exact React Query cache key (e.g. ["moodEntries"])
 * @param {Function} opts.mutationFn - async server call (variables) => result
 * @param {Function} opts.updateCache - (oldData, variables) => newData
 * @param {string} [opts.toastMsg] - Error toast message
 */
export function useOptimisticMutation({ queryKey, mutationFn, updateCache, toastMsg }) {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn,
    onMutate: async (variables) => {
      await queryClient.cancelQueries({ queryKey });
      const snapshot = queryClient.getQueryData(queryKey);
      queryClient.setQueryData(queryKey, (old) => updateCache(old, variables));
      return { snapshot };
    },
    onError: (_err, _vars, context) => {
      if (context?.snapshot !== undefined) {
        queryClient.setQueryData(queryKey, context.snapshot);
      }
      toast({ description: toastMsg || "Something went wrong. Please try again." });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey });
    },
  });
}

/** Helper: generate a temp entry with a pseudo id + created_date for optimistic creates. */
export function tempEntry(vars) {
  return {
    ...vars,
    id: `temp-${Date.now()}`,
    created_date: new Date().toISOString(),
  };
}