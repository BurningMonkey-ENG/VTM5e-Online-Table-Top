"use client";

import { useEffect } from "react";
import { SitePasswordForm } from "@/components/site-password-form";

/** PERM-5: the address never changed, so loading it again opens what the person asked for. */
export function ThisPagesPassword() {
  useEffect(() => {
    // The Back button can bring this page back from the memory of the browser.
    const onShow = (event: PageTransitionEvent) =>
      event.persisted && navigator.onLine && location.reload();
    addEventListener("pageshow", onShow);
    return () => removeEventListener("pageshow", onShow);
  }, []);
  return <SitePasswordForm onOpen={() => location.reload()} />;
}
