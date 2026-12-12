"use client";

import { useId, useMemo, useRef, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { MAJORS } from "@/lib/majors";
import { EmptySearchHint } from "@/components/empty-state";

const MERCH_ENTRY = { label: "QuadWear Merch", href: "/shop?category=merch" };
const MERCH_KEYWORDS = ["merch", "quadwear", "quadwear merch"];

/** Fixed widths beside the nav links on desktop — do not flex-grow or it overlaps the centered links. */
const DESKTOP_WIDTH =
  "w-[min(100%,16rem)] shrink-0 sm:w-[min(100%,17rem)] md:w-[min(100%,18rem)] lg:w-[min(100%,22rem)] xl:w-[min(100%,26.5rem)] max-w-[425px]";

export default function NavSearch({ fullWidth = false }: { fullWidth?: boolean }) {
  const router = useRouter();
  const inputId = useId();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const { majors, showMerch } = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return { majors: [] as typeof MAJORS, showMerch: false };
    }
    const majors = MAJORS.filter(
      (m) =>
        m.name.toLowerCase().startsWith(q) ||
        m.slug.replace(/-/g, " ").startsWith(q),
    );
    const showMerch = MERCH_KEYWORDS.some((k) => k.startsWith(q));
    return { majors, showMerch };
  }, [query]);

  const hasResults = majors.length > 0 || showMerch;

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const goTo = (href: string) => {
    router.push(href);
    setQuery("");
    setOpen(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== "Enter") return;
    e.preventDefault();
    if (!query.trim()) return;
    if (majors.length > 0) {
      goTo(`/shop?major=${majors[0].slug}`);
      return;
    }
    if (showMerch) {
      goTo(MERCH_ENTRY.href);
    }
  };

  const showDropdown = open && query.trim().length > 0;

  return (
    <div
      ref={containerRef}
      className={`relative ${fullWidth ? "w-full" : DESKTOP_WIDTH}`}
    >
      <label htmlFor={inputId} className="sr-only">
        Search majors and merch
      </label>
      <div className="relative">
        <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-300">
          <svg
            className="h-4 w-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            strokeWidth={2.5}
            aria-hidden
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
        </span>
        <input
          id={inputId}
          type="search"
          autoComplete="off"
          placeholder="Majors & merch…"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={handleKeyDown}
          className="w-full rounded-lg border-4 border-white bg-black py-2 pl-9 pr-3 text-sm font-semibold text-white placeholder:text-gray-400 focus:border-accent focus:outline-none [&::-webkit-search-cancel-button]:brightness-0 [&::-webkit-search-cancel-button]:invert"
        />
      </div>

      {showDropdown && (
        <div
          className="absolute left-0 right-0 top-full z-[60] mt-1 max-h-72 overflow-y-auto rounded-lg border-4 border-black bg-white shadow-lg"
          role="listbox"
        >
          {!hasResults ? (
            <div className="px-1 py-1">
              <EmptySearchHint className="!py-3" />
            </div>
          ) : (
            <>
              {majors.length > 0 && (
                <div>
                  <p className="sticky top-0 bg-gray-100 px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-gray-700">
                    Majors
                  </p>
                  <ul>
                    {majors.map((m) => (
                      <li key={m.slug}>
                        <button
                          type="button"
                          role="option"
                          className="w-full px-3 py-2 text-left text-sm font-semibold text-black hover:bg-primary hover:text-white"
                          onClick={() => goTo(`/shop?major=${m.slug}`)}
                        >
                          {m.name}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {showMerch && (
                <div>
                  <p className="sticky top-0 bg-gray-100 px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-gray-700">
                    Merch
                  </p>
                  <ul>
                    <li>
                      <button
                        type="button"
                        role="option"
                        className="w-full px-3 py-2 text-left text-sm font-semibold text-black hover:bg-primary hover:text-white"
                        onClick={() => goTo(MERCH_ENTRY.href)}
                      >
                        {MERCH_ENTRY.label}
                      </button>
                    </li>
                  </ul>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
