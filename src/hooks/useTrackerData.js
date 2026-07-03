import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";

export function useMoodEntries() {
  return useQuery({
    queryKey: ["moodEntries"],
    queryFn: async () => {
      const all = await base44.entities.MoodEntry.list("-created_date", 100);
      return all || [];
    },
    staleTime: 30 * 1000,
  });
}

export function useSymptomEntries() {
  return useQuery({
    queryKey: ["symptomEntries"],
    queryFn: async () => {
      const all = await base44.entities.SymptomEntry.list("-created_date", 100);
      return all || [];
    },
    staleTime: 30 * 1000,
  });
}

export function useHabits() {
  return useQuery({
    queryKey: ["habits"],
    queryFn: async () => {
      const all = await base44.entities.HabitEntry.list("-created_date", 100);
      return all || [];
    },
    staleTime: 30 * 1000,
  });
}