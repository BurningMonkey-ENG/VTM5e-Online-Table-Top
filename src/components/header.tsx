"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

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
            <Link className="brand" href="/">
              V5 Table
            </Link>
            <div className="site-visitor">
              <Link
                className="text-link"
                href="/dice-tray"
                aria-current={path === "/dice-tray" ? "page" : undefined}
              >
                Dice tray
              </Link>
            </div>
          </>
        )}
      </div>
    </header>
  );
}
