"use client";

import { type ReactNode, useEffect, useRef } from "react";

let isFirstPage = true;

/** The main heading. ARCH-74: after a change of page inside the app, the focus is here. */
export function PageTitle({ children }: { children: ReactNode }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (!isFirstPage) heading.current?.focus({ preventScroll: true });
    isFirstPage = false;
  }, []);
  return (
    <h1 ref={heading} tabIndex={-1}>
      {children}
    </h1>
  );
}
