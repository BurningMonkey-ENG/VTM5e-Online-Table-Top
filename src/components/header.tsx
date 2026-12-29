"use client";

import { usePathname } from "next/navigation";
import { AppLink } from "@/components/app-link";

/** The top bar for visitors. Before the site password it is only the name (docs/design/look.md). */
export function Header({ closed = false }: { closed?: boolean }) {
  const path = usePathname();
  return (
    <header className="site-header">
      <div className="site-bar">
        {closed ? (
          <span className="brand">V5 Table</span>
        ) : (
          <>
            <AppLink className="brand" href="/">
              V5 Table
            </AppLink>
            <div className="site-visitor">
              <AppLink
                className="text-link"
                href="/dice-tray"
                aria-current={path === "/dice-tray" ? "page" : undefined}
              >
                Dice tray
              </AppLink>
            </div>
          </>
        )}
      </div>
    </header>
  );
}
