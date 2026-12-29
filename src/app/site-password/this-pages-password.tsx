"use client";

import { useEffect } from "react";
import { SitePasswordForm } from "@/components/site-password-form";

/** PERM-5: the address never changed, so loading it again opens what the person asked for. */
export function ThisPagesPassword() {
  useEffect(() => {
    const reload = () => location.reload();
    // The Back button can bring this page back from the memory of the browser.
    const onShow = (event: PageTransitionEvent) => {
      if (!event.persisted) return;
      if (navigator.onLine) reload();
      else addEventListener("online", reload, { once: true });
    };
    addEventListener("pageshow", onShow);
    return () => {
      removeEventListener("pageshow", onShow);
      removeEventListener("online", reload);
    };
  }, []);
  return <SitePasswordForm onOpen={() => location.reload()} />;
}
