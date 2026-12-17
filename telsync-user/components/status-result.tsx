"use client";

import { StatusType, Pair } from "@/lib/types";
import { Button } from "./ui";
import { Icon, IconName } from "./icon";
import { useRouter } from "next/navigation";

const statusContent: Record<
  StatusType,
  {
    label: string;
    title: string;
    body: string;
    color: string;
    bg: string;
    icon: IconName;
    action: string;
  }
> = {
  pending_payment: {
    label: "Payment Pending",
    title: "Your request has been submitted.",
    body: "Your encryption request has been successfully submitted. We are waiting for our team to verify your payment. You'll be notified once verification is complete.",
    color: "text-amber-200",
    bg: "bg-amber-300/10 border-amber-300/20",
    icon: "clock",
    action: "Check payment status",
  },

  payment_verified: {
    label: "Payment Verified",
    title: "Your payment has been confirmed.",
    body: "Your payment has been successfully verified. Your request is now awaiting processing by our team. Encryption is not active yet.",
    color: "text-lime",
    bg: "bg-lime/10 border-lime/20",
    icon: "check",
    action: "Check request status",
  },

  processing: {
    label: "Processing",
    title: "Your encryption is being prepared.",
    body: "Your payment has been verified and our team has started processing your request. We're preparing the encrypted connection between your two devices. Encryption will become active once processing is complete.",
    color: "text-amber-200",
    bg: "bg-amber-300/10 border-amber-300/20",
    icon: "clock",
    action: "Refresh status",
  },

  completed: {
    label: "Encryption Active",
    title: "Your devices are now protected.",
    body: "Your encryption setup has been successfully completed. Both devices are now connected through an encrypted communication channel and can begin communicating securely.",
    color: "text-lime",
    bg: "bg-lime/10 border-lime/20",
    icon: "lock",
    action: "View security details",
  },

  expired: {
    label: "Request Expired",
    title: "Your request has expired.",
    body: "Your encryption request has expired before the setup could be completed. Please submit a new request to get started again.",
    color: "text-orange-300",
    bg: "bg-orange-400/10 border-orange-400/20",
    icon: "clock",
    action: "Start a new request",
  },

  cancelled: {
    label: "Request Cancelled",
    title: "Your request was cancelled.",
    body: "This encryption request has been cancelled and will not proceed. If you still want to connect your devices, you can submit a new request.",
    color: "text-red-300",
    bg: "bg-red-400/10 border-red-400/20",
    icon: "x",
    action: "Submit a new request",
  },

  failed: {
    label: "Request Failed",
    title: "Your encryption setup could not be completed.",
    body: "Unfortunately, your encryption request could not be completed. This may be due to an issue with payment verification or the encryption setup. Please contact our support team for assistance.",
    color: "text-red-300",
    bg: "bg-red-400/10 border-red-400/20",
    icon: "alert-circle",
    action: "Contact support",
  },

  not_started: {
    label: "Not Encrypted",
    title: "No active encryption found.",
    body: "These devices do not currently have an active encrypted connection. Submit an encryption request to get started.",
    color: "text-red-300",
    bg: "bg-red-400/10 border-red-400/20",
    icon: "shield",
    action: "Encrypt these devices",
  },
};

export function StatusResult({
  type,
  setType,
  pairs,
  onRefresh,
  refreshing = false,
}: {
  type: StatusType;
  setType: (s: StatusType | null) => void;
  pairs: [Pair, Pair];
  onRefresh: () => void;
  refreshing?: boolean;
}) {
  const router = useRouter();
  const content = statusContent[type];

  const mask = (value: string) =>
    value.length > 4
      ? `${"*".repeat(value.length - 4)}${value.slice(-4)}`
      : value;

  const handleAction = () => {
    if (
      type === "processing" ||
      type === "pending_payment" ||
      type === "payment_verified"
    ) {
      onRefresh();
      return;
    }

    if (type === "failed") {
      router.push("/support");
      return;
    }

    router.push("/start");
  };

  return (
    <div className="px-5 pb-10">
      {/* Status card */}
      <div className={`rounded-[24px] border p-5 ${content.bg}`}>
        <div
          className={`grid h-14 w-14 place-items-center rounded-2xl bg-ink/50 ${content.color}`}
        >
          <Icon name={content.icon} size={26} />
        </div>

        <p
          className={`mt-5 text-[10px] font-semibold uppercase tracking-[.14em] ${content.color}`}
        >
          {content.label}
        </p>

        <h2 className="mt-2 text-[24px] font-medium tracking-tight text-white">
          {content.title}
        </h2>

        <p className="mt-3 text-xs leading-6 text-muted">{content.body}</p>

        {/* Status explanation */}
        <div className="mt-5 border-t border-white/10 pt-4">
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted">Connection status</span>
            <span className={`font-medium ${content.color}`}>
              {content.label}
            </span>
          </div>
        </div>
      </div>

      {/* Device details */}
      <div className="mt-5 rounded-[24px] border border-line bg-panel p-5">
        <div className="flex items-center gap-2">
          <Icon name="device" size={18} />
          <h3 className="text-sm font-medium text-white">Devices checked</h3>
        </div>

        <p className="mt-1 text-[11px] text-muted">
          These are the two devices associated with this status result.
        </p>

        <div className="mt-4 space-y-3">
          {pairs.map((pair, index) => (
            <div key={index} className="rounded-xl border border-line p-4">
              <p className="text-[10px] uppercase tracking-wider text-muted">
                Device {index + 1}
              </p>

              <div className="mt-3 space-y-3 text-xs">
                <div className="flex justify-between gap-3">
                  <span className="text-muted">Phone number</span>
                  <span className="text-right text-white">
                    {mask(pair.phone)}
                  </span>
                </div>

                <div className="flex justify-between gap-3">
                  <span className="text-muted">IMEI</span>
                  <span className="text-right text-white">
                    {mask(pair.imei)}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Helpful information */}
      <div className="my-5 rounded-2xl border border-line bg-panel p-4">
        <div className="flex items-start gap-3">
          <Icon name="help" size={18} />
          <div>
            <p className="text-xs font-medium text-white">Need assistance?</p>
            <p className="mt-1 text-[11px] leading-5 text-muted">
              If you believe this status is incorrect or need help with your
              encryption request, contact our support team.
            </p>
          </div>
        </div>
      </div>

      {/* Actions */}
      {type !== "completed" && (
        <Button onClick={handleAction} disabled={refreshing}>
          {refreshing ? (
            <>
              Checking... <Icon name="loader" />
            </>
          ) : (
            <>
              {content.action} <Icon name="arrow" />
            </>
          )}
        </Button>
      )}

      {(type === "failed" || type === "cancelled") && (
        <div className="mt-3">
          <Button variant="ghost" onClick={() => router.push("/support")}>
            Contact Support <Icon name="arrow" />
          </Button>
        </div>
      )}

      <div className="mt-3">
        <Button variant="ghost" onClick={() => router.push("/")}>
          Back to home
        </Button>
      </div>
    </div>
  );
}
