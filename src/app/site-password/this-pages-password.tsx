"use client";

import { SitePasswordForm } from "@/components/site-password-form";

/** PERM-5: the address never changed, so loading it again opens what the person asked for. */
export const ThisPagesPassword = () => <SitePasswordForm onOpen={() => location.reload()} />;
