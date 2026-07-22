import { Link } from "react-router-dom";
import { ArrowLeft, Sparkles } from "lucide-react";

export default function About() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="max-w-2xl mx-auto px-5 py-10">
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6">
          <ArrowLeft className="w-4 h-4" /> Back to ATARA
        </Link>

        <div className="flex items-center gap-3 mb-6">
          <div className="w-11 h-11 rounded-2xl bg-primary/10 flex items-center justify-center">
            <Sparkles className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold font-heading">About ATARA</h1>
            <p className="text-xs text-muted-foreground">From scattered to settled</p>
          </div>
        </div>

        <div className="space-y-6 text-sm leading-relaxed text-foreground/90">
          <p>
            ATARA is an AI-powered organization and productivity app that helps you capture and
            organize thoughts, tasks, reminders, ideas, lists, and personal information in one
            place.
          </p>
          <p>
            Its AI features help categorize information and surface relevant content, so you can
            spend less time searching and more time doing. Users may optionally connect Google
            services such as Gmail, Google Calendar, and Google Drive — ATARA accesses that data
            only after you grant permission, and only to provide the features you request.
          </p>
          <p className="italic text-muted-foreground">
            Inspired by ataraxia: a state of clarity, calm, and tranquility of the mind.
          </p>
        </div>
      </div>
    </div>
  );
}