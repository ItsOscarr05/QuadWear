import { Suspense } from "react";
import RouteFallback from "@/components/RouteFallback";
import ShopAllClient from "./ShopAllClient";

export default function ShopPage() {
  return (
    <Suspense fallback={<RouteFallback />}>
      <ShopAllClient />
    </Suspense>
  );
}
