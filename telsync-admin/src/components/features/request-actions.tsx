"use client";

import { useState } from "react";
import { useToast } from "@/components/toast-provider";
import Button, { Variant } from "@/components/ui/button";
import Icon, { IconName } from "@/components/ui/icon";
import Modal from "@/components/ui/modal";
import { useRouter } from "next/navigation";

const ACTIONS_BY_STATUS: Record<
  string,
  {
    label: string;
    action: string;
    tone: string;
    icon: IconName | undefined;
    variant: Variant | undefined;
  }[]
> = {
  pending_payment: [
    {
      label: "Verify payment",
      action: "verify_payment",
      tone: "primary",
      icon: "shield",
      variant: "primary",
    },
    {
      label: "Reject",
      action: "reject_payment",
      tone: "danger",
      icon: "shield",
      variant: "danger",
    },
  ],
  payment_verified: [
    {
      label: "Start processing",
      action: "start_processing",
      tone: "primary",
      icon: "shield",
      variant: "primary",
    },
    {
      label: "Cancel",
      action: "cancel",
      tone: "danger",
      icon: "shield",
      variant: "primary",
    },
  ],
  processing: [
    {
      label: "Mark complete",
      action: "complete",
      tone: "primary",
      icon: "shield",
      variant: "primary",
    },
    {
      label: "Cancel",
      action: "cancel",
      tone: "danger",
      icon: "shield",
      variant: "primary",
    },
  ],
  completed: [],
  cancelled: [],
  failed: [],
  expired: [],
};

export default function RequestActions({
  requestRef,
  rawStatus,
}: {
  requestRef: string;
  rawStatus: string;
}) {
  const router = useRouter();
  const notify = useToast();
  const [action, setAction] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const rejecting = action?.includes("Reject");

  const actions = ACTIONS_BY_STATUS[rawStatus] ?? [];

  const run = async (action: string) => {
    setBusy(action);
    setError(null);
    try {
      const res = await fetch(`/api/requests/${requestRef}/action`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Action failed");
      }
      router.refresh(); // re-run server component -> fresh data
    } catch (err) {
      setError(err instanceof Error ? err.message : "Action failed");
    } finally {
      setBusy(null);
    }
  };

  if (!actions.length) return null;

  return (
    <>
      <section className="panel action-panel">
        <h2>Take action</h2>
        <p>Verify all details before processing.</p>
        {error && <p className="error">{error}</p>}

        {actions.map((a) => (
          <Button
            key={a.action}
            // className={`btn btn-${a.tone}`}
            disabled={busy !== null}
            icon={a.icon}
            variant={a.variant}
            // onClick={() => setAction("Initiate encryption")}
            onClick={() => run(a.action)}
          >
            {busy === a.action ? "Processing..." : a.label}
          </Button>
        ))}

        {/* <Button icon="shield" onClick={() => setAction("Initiate encryption")}>
          Initiate encryption
        </Button>
        <Button
          variant="secondary"
          icon="check"
          onClick={() => setAction("Approve request")}
        >
          Approve request
        </Button>
        <Button
          variant="secondary"
          icon="refresh"
          onClick={() => setAction("Request replacement cards")}
        >
          Request new cards
        </Button>
        <Button
          variant="danger"
          icon="x"
          onClick={() => setAction("Reject request")}
        >
          Reject request
        </Button> */}
      </section>
      {action && (
        <Modal title={action} close={() => setAction(null)}>
          <div className="confirmation">
            <div className="confirm-icon">
              <Icon name={rejecting ? "x" : "shield"} size={25} />
            </div>
            <p>
              Confirm this action for request <strong>{requestRef}</strong>.
              This event will be recorded in the activity log.
            </p>
            <div className="form-actions">
              <Button variant="secondary" onClick={() => setAction(null)}>
                Cancel
              </Button>
              <Button
                variant={rejecting ? "danger" : "primary"}
                onClick={() => {
                  setAction(null);
                  notify(`${action} completed successfully`);
                }}
              >
                Confirm action
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}
