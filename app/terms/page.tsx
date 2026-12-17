import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "The rules that keep Pixora fair, safe and legal for everyone.",
};

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of Service"
      updated="December 2026"
      intro="Welcome to Pixora. By creating an account or using the Service you agree to these Terms. If you do not agree, please do not use Pixora."
      sections={[
        {
          heading: "1. The Service",
          body: [
            "Pixora is a visual discovery platform. It lets you search, browse, save, organize and download images and videos made available by authorized third-party providers.",
            "Pixora is not an upload or publishing platform. You may not upload, submit, publish or host media through the Service.",
          ],
        },
        {
          heading: "2. Accounts",
          body: [
            "You are responsible for your account credentials and for all activity under your account. Provide accurate information and keep your password secure.",
            "Usernames must be appropriate; we may reclaim handles that impersonate others or violate these Terms.",
          ],
        },
        {
          heading: "3. Acceptable use",
          body: [
            "Do not misuse the Service: no scraping beyond provided interfaces, no circumvention of access controls, no malware, no harassment, and no use that violates applicable law or the rights of others.",
            "Automated access is allowed only through documented API endpoints and within published rate limits.",
          ],
        },
        {
          heading: "4. Media licensing",
          body: [
            "All media accessible through Pixora is owned by its original creators or providers and subject to their licenses (e.g. Pexels License, Pixabay Content License, Creative Commons).",
            "Pixora does not grant you any rights to media beyond what the source license permits. Always verify the license on the source page before commercial use.",
            "Subscriptions to Pixora Pro or Business cover platform features only — they never change the license of any media.",
          ],
        },
        {
          heading: "5. Subscriptions & payments",
          body: [
            "Paid plans renew automatically until cancelled. You can cancel anytime; access continues until the end of the current period.",
            "Payments are processed by a third-party payment provider. Pixora never marks a payment as complete without verified confirmation from that provider.",
          ],
        },
        {
          heading: "6. Intellectual property",
          body: [
            "The Pixora name, logo, interface and software are owned by Pixora and may not be used without permission.",
          ],
        },
        {
          heading: "7. Termination",
          body: [
            "You may delete your account at any time from Settings. We may suspend or terminate accounts that violate these Terms or create risk for other users.",
          ],
        },
        {
          heading: "8. Disclaimer & liability",
          body: [
            "The Service is provided “as is” without warranties of any kind. To the maximum extent permitted by law, Pixora is not liable for indirect or consequential damages.",
          ],
        },
        {
          heading: "9. Changes & contact",
          body: [
            "We may revise these Terms; material changes will be announced in the Service. Questions: legal@pixora.app.",
          ],
        },
      ]}
    />
  );
}
