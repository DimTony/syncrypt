import type { Metadata } from "next";
import TransactionsTable from "@/components/features/transactions-table";
import Button from "@/components/ui/button";
import PageHeader from "@/components/ui/page-header";

export const metadata: Metadata = { title: "Transactions" };

export default function TransactionsPage() {
  return (
    <>
      <PageHeader
        title="Transactions"
        subtitle="Track payments, refunds and transaction status."
        action={
          <Button variant="secondary" icon="download">
            Export CSV
          </Button>
        }
      />
      <TransactionsTable />
    </>
  );
}
