import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";

export function useBrainDumps() {
  return useQuery({
    queryKey: ["brainDumps", "home"],
    queryFn: async () => {
      const all = await base44.entities.BrainDump.list("-created_date", 200);
      return all || [];
    },
    staleTime: 30 * 1000,
  });
}

export function useCategories() {
  return useQuery({
    queryKey: ["thoughtCategories"],
    queryFn: async () => {
      const cats = await base44.entities.ThoughtCategory.list();
      return cats || [];
    },
    staleTime: 60 * 1000,
  });
}