import type { Metadata } from "next";
import { PageTitle } from "@/components/page-title";
import { openPublicPage } from "@/server/entry";
import { ContactForm } from "./contact-form";

export const metadata: Metadata = { title: "Contact" };

export default function Contact() {
  openPublicPage("PERM-A2");
  return (
    <div className="page narrow">
      <div className="stack tight">
        <PageTitle>Contact</PageTitle>
        <p className="quiet">For questions, problems, or to report something</p>
      </div>
      <ContactForm />
    </div>
  );
}
