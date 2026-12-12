"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import Nav from "@/components/Nav";

/** Wraps pages in the site nav and footer, except on the standalone maintenance page. */
export default function SiteChrome({
  children,
  footer,
}: {
  children: ReactNode;
  footer: ReactNode;
}) {
  const pathname = usePathname();

  if (pathname === "/maintenance") {
    return <main className="flex-grow">{children}</main>;
  }

  return (
    <>
      <Nav />
      <main className="flex-grow">{children}</main>
      {footer}
    </>
  );
}
