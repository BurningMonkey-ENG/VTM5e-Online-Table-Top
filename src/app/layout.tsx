import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import Image from "next/image";
import type { ReactNode } from "react";
import { AppLink } from "@/components/app-link";
import { OfflineBar } from "@/components/offline-bar";
import logo from "@/images/dark-pack-logo.png";
import "./shared.css";
import "./dice.css";

const grenze = localFont({
  src: "../fonts/grenze-latin-700-normal.woff2",
  weight: "700",
  variable: "--grenze",
});
const alegreyaSans = localFont({
  src: [
    { path: "../fonts/alegreya-sans-latin-400-normal.woff2", weight: "400" },
    { path: "../fonts/alegreya-sans-latin-700-normal.woff2", weight: "700" },
  ],
  variable: "--alegreya-sans",
});

/** DATA-70, DATA-76. They open without the site password, see src/server/gate.ts. */
const legal = [
  ["/privacy", "Privacy policy"],
  ["/data-retention", "Data retention and removal"],
  ["/terms", "Terms"],
  ["/accessibility", "Accessibility"],
  ["/contact", "Contact"],
] as const;

export const metadata: Metadata = { title: { default: "V5 Table", template: "%s, V5 Table" } };
export const viewport: Viewport = { themeColor: "#0c0c0e" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${grenze.variable} ${alegreyaSans.variable}`}>
      <body>
        <a className="skip-link" href="#content">
          Skip to content
        </a>
        <OfflineBar />
        {children}
        <footer className="site-footer">
          <Image src={logo} alt="Dark Pack" />
          <div className="stack tight">
            <p>
              Portions of the materials are the copyrights and trademarks of Paradox Interactive AB,
              and are used with permission. All rights reserved. For more information please visit{" "}
              <a href="https://www.worldofdarkness.com">worldofdarkness.com</a>.
            </p>
            <p>V5 Table is a fan project. It is not official World of Darkness material.</p>
            <nav aria-label="Legal">
              {legal.map(([href, name]) => (
                <AppLink className="text-link" href={href} key={href}>
                  {name}
                </AppLink>
              ))}
            </nav>
          </div>
        </footer>
      </body>
    </html>
  );
}
