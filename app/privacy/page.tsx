import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How Pixora collects, uses and protects your personal information.",
};

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      updated="December 2026"
      intro="This Privacy Policy explains how Pixora (“we”, “us”) handles information when you use pixora.app (the “Service”). We collect the minimum needed to run a great visual discovery product."
      sections={[
        {
          heading: "1. Information we collect",
          body: [
            "Account information: your name, username, email address and password (stored hashed by our authentication provider, Supabase Auth — we never see or store plaintext passwords).",
            "Library data: visuals you save, collections you create, searches you run, downloads you make and notifications you receive. This data belongs to you and is protected by row-level security.",
            "Technical data: standard server logs such as IP address, browser type and pages visited, used for security and reliability.",
          ],
        },
        {
          heading: "2. How we use information",
          body: [
            "To provide the Service: authenticate you, sync your library across devices, and show your history, collections and notifications.",
            "To improve the Service: aggregated, non-identifying analytics such as popular search terms.",
            "To protect the Service: prevent abuse, spam and unauthorized access.",
          ],
        },
        {
          heading: "3. Media and third-party sources",
          body: [
            "Pixora does not host user uploads. Images and videos are fetched from authorized third-party media APIs (such as Pexels, Pixabay, Openverse and Wikimedia Commons) and remain hosted by those sources.",
            "When you follow a link to a source page, that provider's own privacy policy applies.",
          ],
        },
        {
          heading: "4. Sharing",
          body: [
            "We never sell your personal data. We share information only with infrastructure providers strictly needed to operate the Service (database, authentication, hosting), or when required by law.",
          ],
        },
        {
          heading: "5. Your rights",
          body: [
            "You can view and edit your profile in Settings, clear your search and download history at any time, and permanently delete your account (which removes all personal data) from Settings → Delete account.",
            "You may request a copy of your data or ask questions at privacy@pixora.app.",
          ],
        },
        {
          heading: "6. Security",
          body: [
            "All traffic is encrypted with HTTPS. Access to personal data is enforced by database row-level security policies, and server-side credentials never reach the browser.",
          ],
        },
        {
          heading: "7. Children",
          body: [
            "The Service is not directed at children under 13, and we do not knowingly collect information from them.",
          ],
        },
        {
          heading: "8. Changes",
          body: [
            "We may update this policy from time to time. Material changes will be announced through the Service. Continued use after changes means acceptance of the updated policy.",
          ],
        },
      ]}
    />
  );
}
