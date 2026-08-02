import { useState } from "react";
import { Loader2, Download, Check, FileJson, FileSpreadsheet } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import SettingsSubHeader from "@/components/settings/SettingsSubHeader";
import SettingCard from "@/components/settings/SettingCard";

// Every entity that holds user data, in export order.
const SOURCES = [
  { name: "BrainDump", key: "thoughts", label: "Thoughts & notes" },
  { name: "Reminder", key: "reminders", label: "Reminders" },
  { name: "CalendarEvent", key: "calendar_events", label: "Calendar events" },
  { name: "Tracker", key: "trackers", label: "Trackers" },
  { name: "TrackerEntry", key: "tracker_entries", label: "Tracker entries" },
  { name: "MoodEntry", key: "mood_entries", label: "Mood entries" },
  { name: "HabitEntry", key: "habit_entries", label: "Habit entries" },
  { name: "FitnessEntry", key: "fitness_entries", label: "Fitness entries" },
  { name: "SymptomEntry", key: "symptom_entries", label: "Symptom entries" },
  { name: "Book", key: "books", label: "Books" },
  { name: "ReadingLog", key: "reading_logs", label: "Reading logs" },
  { name: "ThoughtCategory", key: "categories", label: "Categories" },
  { name: "Attachment", key: "attachments", label: "Attachments (metadata)" },
];

const formatOptions = [
  { value: "json", label: "JSON", hint: "Full backup — nested, re-importable", icon: FileJson },
  { value: "csv", label: "CSV", hint: "Spreadsheet-friendly, one file", icon: FileSpreadsheet },
];

async function fetchAll() {
  const results = await Promise.allSettled(
    SOURCES.map(({ name }) => base44.entities[name].list("-created_date", 100000))
  );
  const data = {};
  results.forEach((r, i) => {
    data[SOURCES[i].key] = r.status === "fulfilled" ? r.value : [];
  });
  return data;
}

function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function escapeCSV(value) {
  if (value === null || value === undefined) return "";
  let s = typeof value === "object" ? JSON.stringify(value) : String(value);
  if (/[",\n]/.test(s)) s = `"${s.replace(/"/g, '""')}"`;
  return s;
}

function toCombinedCSV(data) {
  const rows = [];
  for (const [type, records] of Object.entries(data)) {
    for (const rec of records) rows.push({ record_type: type, ...rec });
  }
  const headerSet = new Set(["record_type"]);
  rows.forEach((r) => Object.keys(r).forEach((k) => headerSet.add(k)));
  const cols = Array.from(headerSet);
  const lines = [cols.join(",")];
  for (const r of rows) lines.push(cols.map((c) => escapeCSV(r[c])).join(","));
  return "\uFEFF" + lines.join("\n");
}

export default function Export() {
  const [format, setFormat] = useState("json");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  const stamp = () => new Date().toISOString().slice(0, 10);

  const handleExport = async () => {
    setBusy(true);
    setDone(false);
    setError("");
    try {
      const data = await fetchAll();
      if (format === "json") {
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
        triggerDownload(blob, `atara-export-${stamp()}.json`);
      } else {
        const blob = new Blob([toCombinedCSV(data)], { type: "text/csv;charset=utf-8;" });
        triggerDownload(blob, `atara-export-${stamp()}.csv`);
      }
      setDone(true);
      setTimeout(() => setDone(false), 2500);
    } catch (e) {
      setError("Couldn't export your data. Please try again.");
    }
    setBusy(false);
  };

  return (
    <div className="min-h-screen pb-6">
      <SettingsSubHeader title="Export" />
      <div className="px-5 space-y-6">
        <SettingCard
          title="Download your data"
          description="Export everything you've stored in ATARA as a single file you can keep or open elsewhere."
        >
          <div className="space-y-2">
            <p className="text-sm font-semibold text-foreground">Format</p>
            <div className="grid grid-cols-2 gap-2 pt-1">
              {formatOptions.map((f) => {
                const Icon = f.icon;
                const active = format === f.value;
                return (
                  <button
                    key={f.value}
                    type="button"
                    onClick={() => setFormat(f.value)}
                    className={`flex flex-col items-start gap-1 p-3 rounded-xl text-left transition-all ${
                      active
                        ? "bg-primary/10 ring-1 ring-primary"
                        : "bg-muted/30 hover:bg-muted/50"
                    }`}
                  >
                    <Icon className={`w-5 h-5 ${active ? "text-primary" : "text-muted-foreground"}`} />
                    <span className="text-sm font-semibold text-foreground">{f.label}</span>
                    <span className="text-xs text-muted-foreground">{f.hint}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2 pt-1">
            <p className="text-sm font-semibold text-foreground">What's included</p>
            <ul className="text-xs text-muted-foreground space-y-1">
              {SOURCES.map((s) => (
                <li key={s.key} className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-primary shrink-0" />
                  {s.label}
                </li>
              ))}
            </ul>
          </div>
        </SettingCard>

        {error && <p className="text-sm text-destructive text-center">{error}</p>}

        <Button onClick={handleExport} disabled={busy} className="w-full h-12 rounded-2xl">
          {busy ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : done ? <Check className="w-4 h-4 mr-2" /> : <Download className="w-4 h-4 mr-2" />}
          {busy ? "Preparing export..." : done ? "Downloaded!" : `Export as ${format.toUpperCase()}`}
        </Button>
      </div>
    </div>
  );
}