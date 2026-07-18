import { X, Calendar, Mail, Download } from "lucide-react";
import { buildCalendarLinks } from "@/lib/calendarLinks";

/**
 * "Add to Calendar" sheet — pushes an event to the user's real calendar
 * via Google / Outlook web links or a downloadable .ics file. No OAuth, no sync.
 * `event` is a CalendarEvent record (or any object with title/description/start/end/allDay).
 */
export default function AddToCalendarSheet({ event, onClose }) {
  if (!event) return null;

  const links = buildCalendarLinks({
    title: event.title,
    description: event.description,
    location: event.location,
    start: event.start_datetime,
    end: event.end_datetime,
    allDay: event.all_day,
  });

  const options = [
    { label: "Google Calendar", desc: "Opens Google Calendar on the web", href: links.google, icon: Calendar, external: true },
    { label: "Outlook Calendar", desc: "Opens Outlook on the web", href: links.outlook, icon: Mail, external: true },
    { label: "Download .ics file", desc: "For Apple Calendar, Yahoo & others", href: links.icsUrl, icon: Download, download: "atara-event.ics" },
  ];

  return (
    <div
      className="fixed inset-0 z-50 bg-black/40 flex items-end sm:items-center justify-center px-4 pb-4"
      onClick={onClose}
    >
      <div
        className="bg-card rounded-3xl w-full max-w-md shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-5 pb-3">
          <h3 className="text-lg font-bold text-foreground">Add to Calendar</h3>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center">
            <X className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>

        <div className="px-5 pb-6 space-y-3">
          {options.map((opt) => {
            const Icon = opt.icon;
            return (
              <a
                key={opt.label}
                href={opt.href}
                {...(opt.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                {...(opt.download ? { download: opt.download } : {})}
                className="flex items-center gap-3 p-4 rounded-2xl bg-muted/40 hover:bg-muted/60 transition-colors"
              >
                <div className="w-11 h-11 rounded-2xl bg-primary/10 flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm text-foreground">{opt.label}</p>
                  <p className="text-xs text-muted-foreground">{opt.desc}</p>
                </div>
              </a>
            );
          })}

          <p className="text-xs text-muted-foreground/70 text-center pt-1">
            You'll review the event in your calendar before it's saved.
          </p>
        </div>
      </div>
    </div>
  );
}