import type { ReactNode } from "react";
import AppShell from "@/components/layout/app-shell";
import { requireAdmin } from "@/lib/auth/session";
import { getPendingRequestCount } from "@/lib/nav-requests";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  const user = await requireAdmin();
  const requestCount = await getPendingRequestCount();

  return (
    <AppShell
      userName={user.name}
      requestCount={requestCount}
    >
      {children}
    </AppShell>
  );
}