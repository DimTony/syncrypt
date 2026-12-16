import type { Metadata } from "next";
import ManualEncryptionForm from "@/components/features/manual-encryption-form";
import PageHeader from "@/components/ui/page-header";

export const metadata: Metadata = { title: "Manual encryption" };

export default function ManualEncryptionPage() {
  return (
    <>
      <PageHeader
        title="Manual encryption"
        subtitle="Create a secure connection between two verified US devices."
      />
      <ManualEncryptionForm />
    </>
  );
}
