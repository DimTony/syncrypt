import type { Metadata } from "next";
import PairsGrid from "@/components/features/pairs-grid";
import Button from "@/components/ui/button";
import PageHeader from "@/components/ui/page-header";

export const metadata: Metadata = { title: "Encrypted pairs" };

export default function PairsPage() {
  return (
    <>
      <PageHeader
        title="Encrypted pairs"
        subtitle="Monitor active connections and upcoming expirations."
        action={
          <Button variant="secondary" icon="download">
            Export
          </Button>
        }
      />
      <PairsGrid />
    </>
  );
}
