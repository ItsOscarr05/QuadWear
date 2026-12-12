import { NextResponse, type NextRequest } from "next/server";

/**
 * Maintenance mode.
 *
 * - Production: ON by default, so the site shows the maintenance page until we launch.
 * - Local dev (`next dev`): OFF by default so we can keep working.
 * - Override with the MAINTENANCE_MODE env var ("true" or "false"). To launch, set
 *   MAINTENANCE_MODE=false in Vercel (or delete this file) and redeploy.
 */
function isMaintenanceMode() {
  const flag = process.env.MAINTENANCE_MODE?.trim().toLowerCase();
  if (flag === "true") return true;
  if (flag === "false") return false;
  return process.env.NODE_ENV === "production";
}

export function proxy(request: NextRequest) {
  if (!isMaintenanceMode()) return NextResponse.next();

  const { pathname } = request.nextUrl;

  // The maintenance page itself.
  if (pathname === "/maintenance") return NextResponse.next();

  // Stripe must still be able to reach us so no payment event is ever lost.
  if (pathname === "/api/webhooks/stripe") return NextResponse.next();

  // Everything else under /api is unavailable while we're down.
  if (pathname.startsWith("/api/")) {
    return NextResponse.json(
      { error: "QuadWear is under maintenance. Please check back soon." },
      { status: 503, headers: { "Retry-After": "3600" } },
    );
  }

  // Every page goes to the maintenance page (temporary redirect).
  return NextResponse.redirect(new URL("/maintenance", request.url), 307);
}

export const config = {
  // Skip Next.js internals and any file with an extension in /public
  // (logo, favicons, product images) so the maintenance page can load its assets.
  matcher: ["/((?!_next/static|_next/image|.*\\..*).*)"],
};
