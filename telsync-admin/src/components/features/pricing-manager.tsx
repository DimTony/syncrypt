"use client";

import { useState } from "react";
import { useToast } from "@/components/toast-provider";
import Button from "@/components/ui/button";
import Icon from "@/components/ui/icon";
import Modal from "@/components/ui/modal";
import PageHeader from "@/components/ui/page-header";
import { devices, type Device } from "@/data/devices";

export default function PricingManager() {
  const notify = useToast();
  const [query, setQuery] = useState("");
  const [list, setList] = useState(devices);
  const [editing, setEditing] = useState<Device | null>(null);
  return (
    <>
      <PageHeader
        title="Device pricing"
        subtitle="Configure encryption pricing by manufacturer and model."
        action={
          <Button
            icon="plus"
            onClick={() =>
              setEditing({ brand: "", model: "", tac: "", price: "$0", enabled: true })
            }
          >
            Add pricing
          </Button>
        }
      />
      <div className="toolbar">
        <label className="search">
          <Icon name="search" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search manufacturer or model"
          />
        </label>
      </div>
      <div className="pricing-list">
        {list
          .filter((d) => `${d.brand} ${d.model}`.toLowerCase().includes(query.toLowerCase()))
          .map((d) => (
            <div className="pricing-row" key={d.tac}>
              <div className="device-avatar">{d.brand[0]}</div>
              <div className="pricing-name">
                <strong>{d.model}</strong>
                <span>
                  {d.brand} · TAC {d.tac}
                </span>
              </div>
              <strong className="price">{d.price}</strong>
              <label className="switch">
                <input
                  type="checkbox"
                  checked={d.enabled}
                  onChange={() =>
                    setList(list.map((x) => (x.tac === d.tac ? { ...x, enabled: !x.enabled } : x)))
                  }
                />
                <span />
              </label>
              <button className="icon-btn" onClick={() => setEditing(d)}>
                <Icon name="edit" />
              </button>
            </div>
          ))}
      </div>
      {editing && (
        <Modal
          title={editing.model ? "Edit device pricing" : "Add device pricing"}
          close={() => setEditing(null)}
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setEditing(null);
              notify("Device pricing saved");
            }}
            className="form-stack"
          >
            <label>
              Manufacturer
              <input defaultValue={editing.brand} placeholder="e.g. Apple" required />
            </label>
            <label>
              Device model
              <input defaultValue={editing.model} placeholder="e.g. iPhone 16 Pro" required />
            </label>
            <label>
              Encryption price
              <input defaultValue={editing.price.replace("$", "")} type="number" min="1" required />
            </label>
            <label className="check-row">
              <input type="checkbox" defaultChecked={editing.enabled} />
              Available for encryption
            </label>
            <div className="form-actions">
              <Button variant="secondary" onClick={() => setEditing(null)}>
                Cancel
              </Button>
              <Button type="submit">Save pricing</Button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
