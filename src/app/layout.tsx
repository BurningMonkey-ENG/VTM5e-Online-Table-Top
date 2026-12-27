import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = { title: "V5 Table" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
