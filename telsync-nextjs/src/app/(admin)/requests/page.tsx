import type { Metadata } from "next";
import RequestsList from "@/components/features/requests-list";
import PageHeader from "@/components/ui/page-header";

export const metadata: Metadata = { title: "Requests" };

export default function RequestsPage() {
  return (
    <>
      <PageHeader
        title="Encryption requests"
        subtitle="Review, verify and action customer encryption requests."
      />
      <RequestsList />
    </>
  );
}
