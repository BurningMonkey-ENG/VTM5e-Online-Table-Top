import { cookies } from "next/headers";
import type { ReactNode } from "react";
import { Header } from "@/components/header";
import { mayEnter } from "@/server/gate";

/** PERM-4: pages that open with and without the site password. */
export default async function OpenLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Header closed={!mayEnter(await cookies())} />
      <main id="content" tabIndex={-1}>
        {children}
      </main>
    </>
  );
}
