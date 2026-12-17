import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";

export const metadata: Metadata = {
  title: "Copyright",
  description: "Pixora's approach to copyright, DMCA-style takedown requests and attributed media.",
};

export default function CopyrightPage() {
  return (
    <LegalPage
      title="Copyright Policy"
      updated="December 2026"
      intro="Respecting creators is at the core of Pixora. We only index media through official, authorized APIs and always link back to the original source."
      sections={[
        {
          heading: "1. Where media comes from",
          body: [
            "Pixora does not accept user uploads. All results come from third-party media providers (Pexels, Pixabay, Openverse, Wikimedia Commons and others) through their official APIs, each with its own license terms.",
            "Every detail page links to the original source page and displays the license reported by that source.",
          ],
        },
        {
          heading: "2. Licenses",
          body: [
            "Pexels and Pixabay content is free to use under their respective content licenses (including commercial use, with conditions).",
            "Openverse and Wikimedia Commons results include a wide range of Creative Commons and public-domain licenses — always check the license shown on the source page.",
            "Pixora does not sell or sublicense any media.",
          ],
        },
        {
          heading: "3. Takedown requests",
          body: [
            "If you are a rights holder and believe a listing in Pixora search infringes your rights, email legal@pixora.app with: the source URL, the Pixora detail URL, your relationship to the work, and a statement of good-faith belief.",
            "We review valid requests promptly and remove the listing from Pixora search results. Since media is hosted by its source, please also contact the originating provider for removal at the source.",
          ],
        },
        {
          heading: "4. Counter-notice",
          body: [
            "If your content was removed in error, reply to our confirmation email with evidence of your rights and we will re-review the listing.",
          ],
        },
        {
          heading: "5. Repeat infringement",
          body: [
            "Accounts that repeatedly submit or encourage infringement may be terminated.",
          ],
        },
      ]}
    />
  );
}
