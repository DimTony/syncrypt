import type { Metadata } from "next";
import SettingsForm from "@/components/features/settings-form";
import PageHeader from "@/components/ui/page-header";

export const metadata: Metadata = { title: "Settings" };

export default function SettingsPage() {
  return (
    <>
      <PageHeader
        title="Settings"
        subtitle="Manage platform, email and administrator preferences."
      />
      <SettingsForm />
    </>
  );
}
