import Link from "next/link";
import Icon, { type IconName } from "@/components/ui/icon";
import { requireAdmin } from "@/lib/auth/session";
import Dashboard from "@/components/features/dashboard";

export default async function DashboardPage() {
  const user = await requireAdmin();

  const stats = [
    {
      label: "Total requests",
      
      value: "1,284",
      delta: "+12.5%",
      icon: "inbox" as IconName,
      tone: "lime",
    },
    {
      label: "Pending requests",
      value: "18",
      delta: "Needs review",
      icon: "clock" as IconName,
      tone: "amber",
    },
    {
      label: "Active encryptions",
      value: "892",
      delta: "+8.2%",
      icon: "shield" as IconName,
      tone: "blue",
    },
    {
      label: "Revenue",
      value: "$38.4k",
      delta: "+16.8%",
      icon: "card" as IconName,
      tone: "violet",
    },
  ];
  return (
    <>
      <Dashboard user={user} />
    </>
  );
}
