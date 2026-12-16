import { ButtonLink } from "@/components/ui/button";
import PageHeader from "@/components/ui/page-header";

export default function NotFound() {
  return (
    <PageHeader
      title="Request not found"
      subtitle="It may have been removed, or the link is incorrect."
      action={<ButtonLink href="/requests">Back to requests</ButtonLink>}
    />
  );
}
