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

export function useBooks() {
  return useQuery({
    queryKey: ["books"],
    queryFn: async () => {
      const all = await base44.entities.Book.list("-created_date", 200);
      return all || [];
    },
    staleTime: 30 * 1000,
  });
}

export function useReadingLogs() {
  return useQuery({
    queryKey: ["readingLogs"],
    queryFn: async () => {
      const all = await base44.entities.ReadingLog.list("-created_date", 200);
      return all || [];
    },
    staleTime: 30 * 1000,
  });
}

export function useFitnessEntries() {
  return useQuery({
    queryKey: ["fitnessEntries"],
    queryFn: async () => {
      const all = await base44.entities.FitnessEntry.list("-created_date", 200);
      return all || [];
    },
    staleTime: 30 * 1000,
  });
}

export function useTrackers() {
  return useQuery({
    queryKey: ["trackers"],
    queryFn: async () => {
      const all = await base44.entities.Tracker.list("-created_date", 100);
      return all || [];
    },
    staleTime: 30 * 1000,
  });
}

export function useTrackerEntries() {
  return useQuery({
    queryKey: ["trackerEntries"],
    queryFn: async () => {
      const all = await base44.entities.TrackerEntry.list("-created_date", 500);
      return all || [];
    },
    staleTime: 30 * 1000,
  });
}