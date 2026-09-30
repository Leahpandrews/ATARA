import { Link } from "react-router-dom";
import { ArrowLeft, Shield } from "lucide-react";

export default function Privacy() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="max-w-2xl mx-auto px-5 py-10">
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6">
          <ArrowLeft className="w-4 h-4" /> Back to ATARA
        </Link>

        <div className="flex items-center gap-3 mb-6">
          <div className="w-11 h-11 rounded-2xl bg-primary/10 flex items-center justify-center">
            <Shield className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold font-heading">Privacy Policy</h1>
            <p className="text-xs text-muted-foreground">Last updated: July 21, 2026</p>
          </div>
        </div>

        <div className="space-y-6 text-sm leading-relaxed text-foreground/90">
          <p>
            ATARA ("we", "us", "our") is a personal "second brain" app that helps you capture,
            organize, and recall your thoughts, notes, photos, and schedule. This Privacy Policy
            explains what information we collect, how we use it, and the choices you have. By using
            ATARA, you agree to the practices described here.
          </p>

          <section>
            <h2 className="text-lg font-bold mb-2">Information We Collect</h2>
            <ul className="list-disc pl-5 space-y-1.5">
              <li><strong>Account information:</strong> your name and email address, used to create and manage your account.</li>
              <li><strong>Content you create:</strong> the thoughts, notes, tags, categories, photos, and other entries you capture ("Your Content").</li>
              <li><strong>Connected account data:</strong> when you connect a third-party account (Google Drive, Google Calendar, Gmail), we access only the data needed to provide the feature you enabled — for example, storing your captured photos in your Google Drive or showing your upcoming calendar events.</li>
              <li><strong>Usage data:</strong> basic information about how you interact with ATARA, used to operate, maintain, and improve the service.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-bold mb-2">How We Use Information</h2>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>To provide the ATARA service — capturing, organizing, and surfacing Your Content.</li>
              <li>To connect with services you explicitly authorize, and to act on your behalf only within the feature you enabled.</li>
              <li>To communicate with you about your account, security, and service updates.</li>
              <li>To maintain, secure, and improve ATARA.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-bold mb-2">Google API Services — Limited Use</h2>
            <p>
              ATARA's use of information received from Google API Services complies with the{" "}
              <a className="text-primary underline" href="https://developers.google.com/terms/api-services-user-data-policy" target="_blank" rel="noreferrer">Google API Services User Data Policy</a>,
              including the Limited Use requirements. Specifically:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 mt-2">
              <li>We only transfer data received from Google API Services to a third party if it is necessary to provide or improve the feature you enabled, and only after you have explicitly authorized that connection.</li>
              <li>We do not sell or use data received from Google API Services for advertising purposes.</li>
              <li>We do not use data received from Google API Services to develop or improve models used to serve non-ATARA offerings.</li>
              <li>We limit our use of data received from Google API Services to providing the feature you enabled (for example, saving your photo captures to your own Google Drive).</li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-bold mb-2">Connecting Google Services</h2>
            <p className="mb-3">
              Connecting a Google service is a separate action from signing in with Google, and
              each service is connected individually. When you connect one, ATARA shows what it
              will access and why before asking for your permission, and requests only the access
              needed for the feature you enable.
            </p>
            <div className="space-y-3">
              <div>
                <p className="font-semibold text-foreground">Google Drive</p>
                <p>ATARA reads files you choose to attach and uploads your captured photos to a folder in your Drive. It does not browse or share the rest of your Drive.</p>
                <p className="text-xs text-muted-foreground mt-0.5">Disconnect anytime from Connected Accounts in Settings, or in your Google account security settings.</p>
              </div>
              <div>
                <p className="font-semibold text-foreground">Google Calendar</p>
                <p>ATARA reads your upcoming and recent events and can create events for thoughts you schedule, so reminders and plans stay connected.</p>
                <p className="text-xs text-muted-foreground mt-0.5">Disconnect anytime from Connected Accounts in Settings, or in your Google account security settings.</p>
              </div>
              <div>
                <p className="font-semibold text-foreground">Gmail</p>
                <p>ATARA sends reminder emails to you and reads replies to those reminders so it can follow up. It does not read other messages in your inbox.</p>
                <p className="text-xs text-muted-foreground mt-0.5">Disconnect anytime from Connected Accounts in Settings, or in your Google account security settings.</p>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-lg font-bold mb-2">Data Storage and Security</h2>
            <p>
              Your Content is stored on secure cloud infrastructure. We use reasonable technical and
              organizational measures to protect your information. However, no method of
              transmission or storage is fully secure, and we cannot guarantee absolute security.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold mb-2">Data Retention and Deletion</h2>
            <p>
              We retain Your Content for as long as your account is active. You may delete individual
              entries at any time, and when you opt into automatic cleanup of old attachments, ATARA
              will remove them on the schedule you choose. Deleting your account removes Your Content
              stored by ATARA. Photos stored in your own Google Drive remain in your Drive and are
              governed by your Google account.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold mb-2">Sharing of Information</h2>
            <p>
              We do not sell your information. We share information only: (a) with service providers
              who help us operate ATARA (such as cloud hosting), under confidentiality obligations;
              (b) to comply with legal obligations; or (c) with your consent. When you connect a
              third-party service, that connection is governed by that provider's terms and privacy
              policy as well.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold mb-2">Your Rights and Choices</h2>
            <p>
              You can access, export, and delete Your Content through ATARA's settings. You can
              disconnect any connected account at any time, which revokes ATARA's access to that
              service. You can also manage permissions directly in your Google account security
              settings.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold mb-2">Children</h2>
            <p>
              ATARA is not directed to children under 16 and is not intended for their use. We do not
              knowingly collect information from children under 16. If you believe a child has
              provided us with information, please contact us and we will delete it.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold mb-2">Changes to This Policy</h2>
            <p>
              We may update this Privacy Policy from time to time. We will post changes on this page
              and update the "Last updated" date above.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold mb-2">Contact</h2>
            <p>
              If you have questions about this Privacy Policy or your data, contact us at{" "}
              <a className="text-primary underline" href="mailto:contact@ataraapp.com">contact@ataraapp.com</a>.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}