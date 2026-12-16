
import Confirmation from "@/components/confirmation-client";
import { Suspense } from "react";

export default function ConfirmationPage() {
  return (
    <Suspense
      fallback={
        <div className="px-5 py-20 text-center">
          <p className="text-sm text-muted">
            Retrieving your transaction...
          </p>
        </div>
      }
    >
      <Confirmation />
    </Suspense>
  );
}
