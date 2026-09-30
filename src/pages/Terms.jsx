import { Link } from "react-router-dom";
import { ArrowLeft, FileText } from "lucide-react";

export default function Terms() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="max-w-2xl mx-auto px-5 py-10">
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6">
          <ArrowLeft className="w-4 h-4" /> Back to ATARA
        </Link>

        <div className="flex items-center gap-3 mb-6">
          <div className="w-11 h-11 rounded-2xl bg-primary/10 flex items-center justify-center">
            <FileText className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold font-heading">Terms of Service</h1>
            <p className="text-xs text-muted-foreground">Last updated: July 21, 2026</p>
          </div>
        </div>

        <div className="space-y-6 text-sm leading-relaxed text-foreground/90">
          <p>
            Welcome to ATARA. These Terms of Service ("Terms") govern your use of the ATARA app and
            related services (the "Service"). By creating an account or using the Service, you agree
            to these Terms. If you do not agree, do not use the Service.
          </p>

          <section>
            <h2 className="text-lg font-bold mb-2">1. Eligibility</h2>
            <p>
              You must be at least 16 years old and able to form a legally binding contract to use
              ATARA. By using the Service, you represent that you meet these requirements.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold mb-2">2. Your Account</h2>
            <p>
              You are responsible for maintaining the security of your account and for all activity
              that occurs under your account. You agree to provide accurate information and to keep
              it up to date.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold mb-2">3. Your Content</h2>
            <p>
              You retain ownership of the content you create or upload to ATARA ("Your Content").
              You grant ATARA a limited license to host, store, and process Your Content solely to
              provide and improve the Service. You are responsible for ensuring you have the rights
              to store Your Content in the Service.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold mb-2">4. Google API Services</h2>
            <p>
              ATARA's use of information received from Google API Services adheres to the{" "}
              <a className="text-primary underline" href="https://developers.google.com/terms/api-services-user-data-policy" target="_blank" rel="noreferrer">Google API Services User Data Policy</a>,
              including the Limited Use requirements. When you connect Google Drive, Google
              Calendar, or Gmail, ATARA accesses only what is needed to provide the feature you
              enabled, and you may disconnect at any time from within ATARA or your Google account.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold mb-2">5. Acceptable Use</h2>
            <p>You agree not to:</p>
            <ul className="list-disc pl-5 space-y-1.5 mt-2">
              <li>Use ATARA to store or transmit unlawful, infringing, or harmful content.</li>
              <li>Attempt to access, disrupt, or reverse-engineer the Service or its infrastructure.</li>
              <li>Misuse connected third-party services in violation of their terms.</li>
              <li>Use the Service to harm others or violate applicable law.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-bold mb-2">6. Service Availability</h2>
            <p>
              We strive to keep ATARA reliable but do not guarantee uninterrupted access. We may
              modify, suspend, or discontinue features at any time without prior notice.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold mb-2">7. Disclaimers</h2>
            <p>
              THE SERVICE IS PROVIDED "AS IS" AND "AS AVAILABLE" WITHOUT WARRANTIES OF ANY KIND,
              WHETHER EXPRESS OR IMPLIED, INCLUDING WARRANTIES OF MERCHANTABILITY, FITNESS FOR A
              PARTICULAR PURPOSE, OR NON-INFRINGEMENT. WE DO NOT WARRANT THE SERVICE WILL BE
              ERROR-FREE OR UNINTERRUPTED.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold mb-2">8. Limitation of Liability</h2>
            <p>
              To the maximum extent permitted by law, ATARA and its providers shall not be liable for
              any indirect, incidental, special, or consequential damages, or for loss of data or
              profits, arising from your use of or inability to use the Service.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold mb-2">9. Termination</h2>
            <p>
              You may delete your account at any time. We may suspend or terminate your access if you
              violate these Terms or if we discontinue a feature or the Service.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold mb-2">10. Changes to These Terms</h2>
            <p>
              We may update these Terms from time to time. We will post changes on this page and
              update the "Last updated" date. Continued use of the Service after changes constitutes
              acceptance.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold mb-2">11. Contact</h2>
            <p>
              Questions about these Terms? Contact us at{" "}
              <a className="text-primary underline" href="mailto:contact@ataraapp.com">contact@ataraapp.com</a>.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}