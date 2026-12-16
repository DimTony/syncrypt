"use client";

import { useState } from "react";
import { useToast } from "@/components/toast-provider";
import Button from "@/components/ui/button";
import Icon from "@/components/ui/icon";
import Modal from "@/components/ui/modal";

export default function RequestActions({ requestRef }: { requestRef: string }) {
  const notify = useToast();
  const [action, setAction] = useState<string | null>(null);
  const rejecting = action?.includes("Reject");

  return (
    <>
      <section className="panel action-panel">
        <h2>Take action</h2>
        <p>Verify all details before processing.</p>
        <Button icon="shield" onClick={() => setAction("Initiate encryption")}>
          Initiate encryption
        </Button>
        <Button variant="secondary" icon="check" onClick={() => setAction("Approve request")}>
          Approve request
        </Button>
        <Button
          variant="secondary"
          icon="refresh"
          onClick={() => setAction("Request replacement cards")}
        >
          Request new cards
        </Button>
        <Button variant="danger" icon="x" onClick={() => setAction("Reject request")}>
          Reject request
        </Button>
      </section>
      {action && (
        <Modal title={action} close={() => setAction(null)}>
          <div className="confirmation">
            <div className="confirm-icon">
              <Icon name={rejecting ? "x" : "shield"} size={25} />
            </div>
            <p>
              Confirm this action for request <strong>{requestRef}</strong>. This event will be
              recorded in the activity log.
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
