import { notFound, redirect } from "next/navigation";
import { getMajorBySlug } from "@/lib/majors";
import { getUniversityBySlug } from "@/lib/universities";

/**
 * Legacy URLs: /jmu/computer-science → /shop/major/computer-science
 */
export default async function LegacyUniversityMajorRedirect({
  params,
}: {
  params: Promise<{ university: string; major: string }>;
}) {
  const { university, major } = await params;
  if (!getUniversityBySlug(university)) {
    notFound();
  }
  redirect(getMajorBySlug(major) ? `/shop/major/${major}` : "/shop");
}
