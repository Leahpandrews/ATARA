import { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import BackButton from "@/components/BackButton";
import AddToCalendarSheet from "@/components/calendar/AddToCalendarSheet";
import { ArrowLeft, ChevronLeft, ChevronRight, Clock, CalendarPlus } from "lucide-react";
import { base44 } from "@/api/base44Client";
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  addMonths,
  isSameMonth,
  isToday,
  parseISO,
  startOfDay,
  isSameDay,
} from "date-fns";

const WEEKDAYS = ["S", "M", "T", "W", "T", "F", "S"];

export default function Calendar() {
  const [month, setMonth] = useState(new Date());
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDay, setSelectedDay] = useState(new Date());
  const [calendarEvent, setCalendarEvent] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const data = await base44.entities.CalendarEvent.list("-start_datetime", 200);
        setEvents(data || []);
      } catch (e) {
        setEvents([]);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const parsedEvents = useMemo(
    () =>
      (events || []).map((ev) => ({
        ...ev,
        _date: ev.start_datetime ? parseISO(ev.start_datetime) : null,
      })),
    [events]
  );

  const eventsByDay = useMemo(() => {
    const map = {};
    parsedEvents.forEach((ev) => {
      if (!ev._date || isNaN(ev._date)) return;
      const key = format(ev._date, "yyyy-MM-dd");
      (map[key] = map[key] || []).push(ev);
    });
    return map;
  }, [parsedEvents]);

  const gridStart = startOfWeek(startOfMonth(month), { weekStartsOn: 0 });
  const gridEnd = endOfWeek(endOfMonth(month), { weekStartsOn: 0 });
  const days = eachDayOfInterval({ start: gridStart, end: gridEnd });

  const selectedKey = format(selectedDay, "yyyy-MM-dd");
  const selectedEvents = (eventsByDay[selectedKey] || []).slice().sort(
    (a, b) => a._date - b._date
  );

  const upcoming = useMemo(() => {
    const now = startOfDay(new Date());
    return parsedEvents
      .filter((ev) => ev._date && !isNaN(ev._date) && ev._date >= now)
      .sort((a, b) => a._date - b._date)
      .slice(0, 6);
  }, [parsedEvents]);

  const fmtTime = (ev) =>
    ev.all_day ? "All day" : format(ev._date, "h:mm a");

  return (
    <div className="min-h-screen pb-24">
      <div className="flex items-center justify-between px-5 h-14">
        <BackButton />
        <h2 className="font-semibold text-foreground">Calendar</h2>
        <div className="w-6" />
      </div>

      <div className="px-5">
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={() => setMonth(addMonths(month, -1))}
            className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-muted"
          >
            <ChevronLeft className="w-5 h-5 text-foreground" />
          </button>
          <p className="text-lg font-bold text-foreground">
            {format(month, "MMMM yyyy")}
          </p>
          <button
            onClick={() => setMonth(addMonths(month, 1))}
            className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-muted"
          >
            <ChevronRight className="w-5 h-5 text-foreground" />
          </button>
        </div>

        <div className="grid grid-cols-7 mb-2">
          {WEEKDAYS.map((d, i) => (
            <div key={i} className="text-center text-xs font-semibold text-muted-foreground">
              {d}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {days.map((day) => {
            const key = format(day, "yyyy-MM-dd");
            const dayEvents = eventsByDay[key] || [];
            const inMonth = isSameMonth(day, month);
            const isSel = isSameDay(day, selectedDay);
            const today = isToday(day);
            return (
              <button
                key={key}
                onClick={() => setSelectedDay(day)}
                className={`aspect-square rounded-xl flex flex-col items-center justify-center gap-1 transition-colors ${
                  isSel
                    ? "bg-primary text-primary-foreground"
                    : today
                    ? "bg-accent/15 text-foreground"
                    : inMonth
                    ? "text-foreground hover:bg-muted"
                    : "text-muted-foreground/40"
                }`}
              >
                <span className={`text-sm ${isSel ? "font-bold" : "font-medium"}`}>
                  {format(day, "d")}
                </span>
                {dayEvents.length > 0 && (
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      isSel ? "bg-primary-foreground" : "bg-primary"
                    }`}
                  />
                )}
              </button>
            );
          })}
        </div>

        <div className="mt-6">
          <p className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">
            {isToday(selectedDay) ? "Today" : format(selectedDay, "EEE, MMM d")}
          </p>
          {loading ? (
            <p className="text-sm text-muted-foreground">Loading…</p>
          ) : selectedEvents.length === 0 ? (
            <p className="text-sm text-muted-foreground/70">No events scheduled.</p>
          ) : (
            <div className="space-y-2">
              {selectedEvents.map((ev) => (
                <button
                  key={ev.id}
                  onClick={() => setCalendarEvent(ev)}
                  className="w-full flex items-center gap-3 p-3 rounded-2xl bg-card border border-border/40 hover:bg-muted/30 transition-colors text-left"
                >
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                    <Clock className="w-5 h-5 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-foreground truncate">
                      {ev.title}
                    </p>
                    <p className="text-xs text-muted-foreground">{fmtTime(ev)}</p>
                  </div>
                  <CalendarPlus className="w-4 h-4 text-muted-foreground shrink-0" />
                </button>
              ))}
            </div>
          )}
        </div>

        {upcoming.length > 0 && (
          <div className="mt-6">
            <p className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">
              Upcoming
            </p>
            <div className="space-y-2">
              {upcoming.map((ev) => (
                <button
                  key={ev.id}
                  onClick={() => setCalendarEvent(ev)}
                  className="w-full flex items-center gap-3 p-3 rounded-2xl bg-muted/30 hover:bg-muted/50 transition-colors text-left"
                >
                  <div className="flex flex-col items-center justify-center w-12 shrink-0">
                    <span className="text-[10px] font-bold text-primary">
                      {format(ev._date, "MMM").toUpperCase()}
                    </span>
                    <span className="text-lg font-bold text-foreground leading-none">
                      {format(ev._date, "d")}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-foreground truncate">
                      {ev.title}
                    </p>
                    <p className="text-xs text-muted-foreground">{fmtTime(ev)}</p>
                  </div>
                  <CalendarPlus className="w-4 h-4 text-muted-foreground shrink-0" />
                </button>
              ))}
            </div>
          </div>
        )}

        <p className="text-xs text-muted-foreground/70 mt-6 flex items-center gap-1.5">
          <CalendarPlus className="w-3.5 h-3.5 shrink-0" /> Tap any event to add
          it to Google, Outlook, or your preferred calendar.
        </p>
      </div>

      {calendarEvent && (
        <AddToCalendarSheet event={calendarEvent} onClose={() => setCalendarEvent(null)} />
      )}
    </div>
  );
}