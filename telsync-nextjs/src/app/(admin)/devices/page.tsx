import type { Metadata } from "next";
import TacImport from "@/components/features/tac-import";
import PageHeader from "@/components/ui/page-header";

export const metadata: Metadata = { title: "Device database" };

export default function DevicesPage() {
  return (
    <>
      <PageHeader
        title="Device database"
        subtitle="Manage TAC records used for automatic device identification."
      />
      <TacImport />
    </>
  );
}
