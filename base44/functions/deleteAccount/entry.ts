import { createClientFromRequest } from "npm:@base44/sdk@0.8.44";

// Permanently deletes all user data across every entity. Called from the
// DeleteAccountDialog after typed confirmation. The frontend then calls
// base44.auth.logout("/register") to clear tokens and redirect.
export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const db = base44.asServiceRole;
    const userId = user.id;

    const entities = [
      "BrainDump", "Reminder", "Attachment", "Tracker", "TrackerEntry",
      "FitnessEntry", "MoodEntry", "SymptomEntry", "HabitEntry",
      "ReadingLog", "Book", "CalendarEvent", "ThoughtCategory",
    ];

    for (const entity of entities) {
      try {
        await db.entities[entity].deleteMany({ created_by_id: userId });
      } catch (e) {
        console.error(`deleteAccount: failed to delete ${entity}`, e);
      }
    }

    try {
      await db.entities.Entitlement.deleteMany({ user_id: userId });
    } catch (e) {
      console.error("deleteAccount: failed to delete Entitlement", e);
    }

    return Response.json({ success: true });
  } catch (error) {
    console.error("deleteAccount: unhandled error", error);
    return Response.json({ error: "Internal error" }, { status: 500 });
  }
}