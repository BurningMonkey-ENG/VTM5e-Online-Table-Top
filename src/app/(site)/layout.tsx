import type { ReactNode } from "react";
import { Header } from "@/components/header";
import { OfflineBar } from "@/components/offline-bar";

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <OfflineBar />
      <Header />
      <main id="content" tabIndex={-1}>
        {children}
      </main>
    </>
  );
}
