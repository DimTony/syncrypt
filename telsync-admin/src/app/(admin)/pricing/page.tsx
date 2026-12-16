import type { Metadata } from "next";
import PricingManager from "@/components/features/pricing-manager";

export const metadata: Metadata = { title: "Device pricing" };

export default function PricingPage() {
  return <PricingManager />;
}
