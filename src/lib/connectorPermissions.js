import { DRIVE_CONNECTOR_ID, CALENDAR_CONNECTOR_ID, GMAIL_CONNECTOR_ID } from "@/lib/connectorIds";

export const CONNECTOR_PERMISSIONS = {
  [DRIVE_CONNECTOR_ID]: {
    service: "Google Drive",
    blurb:
      "Allow ATARA to store and read files in your Google Drive so it can save your captured photos and attach files to your thoughts.",
    capabilities: [
      "Read files and folders you choose to attach",
      "Upload your captured photos to a folder in your Drive",
    ],
    why:
      "So your photos and attachments are saved in your own Drive — and stay available to you outside ATARA.",
    disconnect:
      "Disconnect anytime from Connected Accounts in Settings, or revoke access in your Google account security settings. Files already in your Drive stay in your Drive.",
  },
  [CALENDAR_CONNECTOR_ID]: {
    service: "Google Calendar",
    blurb:
      "Allow ATARA to view your calendar so it can help you remember events and organize related plans.",
    capabilities: [
      "Read your upcoming and recent calendar events",
      "Create events for thoughts you choose to schedule",
    ],
    why:
      "So ATARA can surface the right reminder at the right time and keep your plans connected to your thoughts.",
    disconnect:
      "Disconnect anytime from Connected Accounts in Settings, or revoke access in your Google account security settings.",
  },
  [GMAIL_CONNECTOR_ID]: {
    service: "Gmail",
    blurb:
      "Allow ATARA to send reminders to your email and read replies to those reminders so it can nudge you and keep conversations connected.",
    capabilities: [
      "Send reminder emails to you from ATARA",
      "Read replies to those reminder emails",
    ],
    why:
      "So ATARA can nudge you about reminders and follow up without you having to check the app.",
    disconnect:
      "Disconnect anytime from Connected Accounts in Settings, or revoke access in your Google account security settings.",
  },
};

export function getConnectorPermission(connectorId) {
  return CONNECTOR_PERMISSIONS[connectorId];
}