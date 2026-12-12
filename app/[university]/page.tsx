import { notFound, redirect } from "next/navigation";
import { getUniversityBySlug } from "@/lib/universities";

/**
 * Legacy URLs: /jmu → /shop (school browsing was removed from the store).
 */
export default async function LegacyUniversityRedirect({
  params,
}: {
  params: Promise<{ university: string }>;
}) {
  const { university } = await params;
  if (!getUniversityBySlug(university)) {
    notFound();
  }
  redirect("/shop");
}
