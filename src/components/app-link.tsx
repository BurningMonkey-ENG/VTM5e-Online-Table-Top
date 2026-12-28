"use client";

import Link from "next/link";
import type { ComponentProps } from "react";
import { useOnline } from "./online";

/** A link to another page of the app. ARCH-35: offline it stays here, so nothing on the page is lost. */
export function AppLink(props: ComponentProps<typeof Link>) {
  const isOnline = useOnline();
  if (isOnline) return <Link {...props} />;
  return (
    <Link
      {...props}
      aria-disabled
      aria-describedby="offline-bar"
      onClick={(event) => event.preventDefault()}
    />
  );
}
