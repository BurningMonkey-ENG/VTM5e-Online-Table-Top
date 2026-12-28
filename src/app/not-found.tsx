import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/header";
import { PageTitle } from "@/components/page-title";

export const metadata: Metadata = { title: "Not found" };

export default function NotFound() {
  return (
    <>
      <Header />
      <main id="content" tabIndex={-1}>
        <div className="page">
          <div className="stack">
            <PageTitle>Not found</PageTitle>
            <p>There is no page at this address.</p>
            <p>
              <Link className="button" href="/">
                Go to the front page
              </Link>
            </p>
          </div>
        </div>
      </main>
    </>
  );
}
