import type { ReactNode } from "react";
import { PageTitle } from "@/components/page-title";
import styles from "./text.module.css";

/** A page with text only. `about` says from when it is. */
export function TextPage({
  title,
  about,
  children,
}: {
  title: string;
  about: string;
  children: ReactNode;
}) {
  return (
    <div className={`page ${styles.text}`}>
      <div className="stack tight">
        <PageTitle>{title}</PageTitle>
        <p className="quiet">{about}</p>
      </div>
      {children}
    </div>
  );
}

export function Part({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="stack">
      <h2>{title}</h2>
      {children}
    </section>
  );
}
