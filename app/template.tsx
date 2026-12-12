import type { ReactNode } from "react";

/**
 * Unlike layout.tsx, a template remounts on every navigation, which lets each page
 * fade/slide in instead of snapping. Query-string-only changes (shop filters) do not
 * remount it, so filtering never re-triggers the page transition.
 */
export default function Template({ children }: { children: ReactNode }) {
  return <div className="animate-page-in">{children}</div>;
}
