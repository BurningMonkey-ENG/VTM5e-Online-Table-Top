import type { ReactNode } from "react";
import { Header } from "@/components/header";

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Header />
      <main id="content" tabIndex={-1}>
        {children}
      </main>
    </>
  );
}
