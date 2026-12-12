"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { getCart, getCartTotalQuantity } from "@/lib/cart";
import NavSearch from "@/components/NavSearch";

const NAV_LINKS = [
  { href: "/shop", label: "Shop" },
  { href: "/shipping", label: "Shipping" },
  { href: "/contact", label: "Contact" },
  { href: "/about", label: "About" },
];

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function Nav() {
  const [cartCount, setCartCount] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();
  const isHome = pathname === "/";

  useEffect(() => {
    const updateCartCount = () => {
      const cart = getCart();
      setCartCount(getCartTotalQuantity(cart));
    };

    updateCartCount();
    window.addEventListener("storage", updateCartCount);
    window.addEventListener("cartUpdated", updateCartCount);

    return () => {
      window.removeEventListener("storage", updateCartCount);
      window.removeEventListener("cartUpdated", updateCartCount);
    };
  }, []);

  // Close the mobile menu whenever the route changes.
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  return (
    <nav
      className={`z-50 w-full border-b-4 text-white ${
        isHome ? "absolute inset-x-0 top-0" : "relative"
      } ${
        // On the landing page the navbar floats transparently over the hero so the two
        // read as one black block (and the hero watermark can run up behind it).
        isHome && !menuOpen
          ? "border-transparent bg-transparent"
          : "border-black bg-black"
      }`}
    >
      {/* Desktop: logo | links centered in remaining space | search + cart.
          Mobile: logo | cart + menu button, with search on its own row below. */}
      <div className="mx-auto flex min-h-[4rem] w-full max-w-7xl items-center gap-2 px-4 sm:gap-3 sm:px-6 lg:gap-6 lg:px-8">
        <Link
          href="/"
          className="relative z-40 flex shrink-0 items-center md:ml-4 lg:ml-6"
        >
          <Image
            src="/quadwear_inverted_transparent.png"
            alt="QuadWear"
            width={1024}
            height={1024}
            className="h-16 w-auto object-contain md:h-24"
          />
        </Link>

        <div className="pointer-events-auto hidden min-w-0 flex-1 items-center justify-center gap-3 px-1 sm:px-2 md:flex lg:gap-4 lg:px-4">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={isActive(pathname, link.href) ? "page" : undefined}
              className={`font-bold text-lg whitespace-nowrap transition-colors hover:text-accent ${
                isActive(pathname, link.href)
                  ? "text-accent underline decoration-4 underline-offset-8"
                  : "text-white"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </div>

        <div className="relative z-40 ml-auto flex shrink-0 items-center justify-end gap-2 sm:gap-3 lg:gap-4">
          <div className="hidden md:block">
            <NavSearch />
          </div>
          <Link
            href="/cart"
            aria-label="Cart"
            className="relative mr-1 shrink-0 sm:mr-2 lg:mr-4"
          >
            <svg
              className="h-8 w-8 text-white transition-colors hover:text-accent"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              strokeWidth={3}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
              />
            </svg>
            {cartCount > 0 && (
              <span className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full border-2 border-black bg-accent text-xs font-bold text-black">
                {cartCount}
              </span>
            )}
          </Link>
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            className="shrink-0 text-white transition-colors hover:text-accent md:hidden"
          >
            <svg
              className="h-8 w-8"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              strokeWidth={3}
              aria-hidden
            >
              {menuOpen ? (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M6 18L18 6M6 6l12 12"
                />
              ) : (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4 6h16M4 12h16M4 18h16"
                />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile search row */}
      <div className="px-4 pb-3 md:hidden">
        <NavSearch fullWidth />
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div
          id="mobile-menu"
          className="animate-slide-down border-t-4 border-white/20 md:hidden"
        >
          <ul className="mx-auto max-w-7xl px-4 py-2">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  aria-current={isActive(pathname, link.href) ? "page" : undefined}
                  className={`block py-3 text-lg font-bold transition-colors hover:text-accent ${
                    isActive(pathname, link.href) ? "text-accent" : "text-white"
                  }`}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </nav>
  );
}
