
"use client";

import { useCallback, useEffect, useState } from "react";
import { useToast } from "@/components/toast-provider";
import Button from "@/components/ui/button";
import Icon from "@/components/ui/icon";
import Modal from "@/components/ui/modal";
import PageHeader from "@/components/ui/page-header";

interface DevicePrice {
  _id: string;
  manufacturer: string;
  model: string;
  price: number; // cents
  currency: string;
  isActive: boolean;
}

interface DeviceForm {
  manufacturer: string;
  model: string;
  price: string;
  isActive: boolean;
}

const emptyForm: DeviceForm = {
  manufacturer: "",
  model: "",
  price: "0",
  isActive: true,
};

const formatPrice = (price: number, currency = "USD") =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
  }).format(price / 100);

export default function PricingManager() {
  const notify = useToast();

  const [query, setQuery] = useState("");
  const [list, setList] = useState<DevicePrice[]>([]);
  const [editing, setEditing] = useState<DevicePrice | null>(null);
  const [form, setForm] = useState<DeviceForm>(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Fetch device prices
  const fetchDevices = useCallback(async () => {
    try {
      setLoading(true);

      const res = await fetch(
        `/api/device-prices?search=${encodeURIComponent(query)}`
      );

      const result = await res.json();

      if (!res.ok || !result.success) {
        throw new Error(result.message || "Failed to fetch device prices");
      }

      setList(result.data);
    } catch (error) {
      console.error(error);
      notify(
        error instanceof Error ? error.message : "Failed to fetch device prices"
      );
    } finally {
      setLoading(false);
    }
  }, [query, notify]);

  useEffect(() => {
    fetchDevices();
  }, [fetchDevices]);

  // Open add modal
  const openAddModal = () => {
    setEditing(null);
    setForm(emptyForm);
  };

  // Open edit modal
  const openEditModal = (device: DevicePrice) => {
    setEditing(device);

    setForm({
      manufacturer: device.manufacturer,
      model: device.model,
      price: (device.price / 100).toString(),
      isActive: device.isActive,
    });
  };

  // Save device price (POST or PATCH)
  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const amount = Number(form.price);

    if (!Number.isFinite(amount) || amount < 0 || !Number.isSafeInteger(Math.round(amount * 100))) {
      notify("Please enter a valid price");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        manufacturer: form.manufacturer.trim(),
        model: form.model.trim(),
        price: Math.round(amount * 100),
        isActive: form.isActive,
      };

      const res = await fetch(
        editing
          ? `/api/device-prices/${editing._id}`
          : "/api/device-prices",
        {
          method: editing ? "PATCH" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      const result = await res.json();

      if (!res.ok || !result.success) {
        throw new Error(result.message || "Failed to save device pricing");
      }

      notify(
        editing
          ? "Device pricing updated successfully"
          : "Device pricing created successfully"
      );

      setForm(emptyForm);
      setEditing(null);

      await fetchDevices();
    } catch (error) {
      console.error(error);
      notify(
        error instanceof Error ? error.message : "Failed to save device pricing"
      );
    } finally {
      setSaving(false);
    }
  };

  // Toggle availability
  const toggleAvailability = async (device: DevicePrice) => {
    try {
      const res = await fetch(`/api/device-prices/${device._id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          isActive: !device.isActive,
        }),
      });

      const result = await res.json();

      if (!res.ok || !result.success) {
        throw new Error(result.message || "Failed to update availability");
      }

      setList((previous) =>
        previous.map((item) =>
          item._id === device._id
            ? { ...item, isActive: !item.isActive }
            : item
        )
      );

      notify("Device availability updated");
    } catch (error) {
      console.error(error);
      notify(
        error instanceof Error ? error.message : "Failed to update availability"
      );
    }
  };

  const closeModal = () => {
    setEditing(null);
    setForm(emptyForm);
  };

  return (
    <>
      <PageHeader
        title="Device pricing"
        subtitle="Configure encryption pricing by manufacturer and model."
        action={
          <Button icon="plus" onClick={openAddModal}>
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
        {loading ? (
          <p>Loading device prices...</p>
        ) : list.length === 0 ? (
          <p>No device pricing found.</p>
        ) : (
          list.map((device) => (
            <div className="pricing-row" key={device._id}>
              <div className="device-avatar">
                {device.manufacturer?.[0]?.toUpperCase()}
              </div>

              <div className="pricing-name">
                <strong>{device.model}</strong>
                <span>{device.manufacturer}</span>
              </div>

              <strong className="price">
                {formatPrice(device.price, device.currency)}
              </strong>

              <label className="switch">
                <input
                  type="checkbox"
                  checked={device.isActive}
                  onChange={() => toggleAvailability(device)}
                />
                <span />
              </label>

              <button
                className="icon-btn"
                onClick={() => openEditModal(device)}
                type="button"
              >
                <Icon name="edit" />
              </button>
            </div>
          ))
        )}
      </div>

      {(editing || form === form && !editing) && (
        <Modal
          title={editing ? "Edit device pricing" : "Add device pricing"}
          close={closeModal}
        >
          <form onSubmit={handleSave} className="form-stack">
            <label>
              Manufacturer
              <input
                value={form.manufacturer}
                onChange={(e) =>
                  setForm({ ...form, manufacturer: e.target.value })
                }
                placeholder="e.g. Apple"
                required
              />
            </label>

            <label>
              Device model
              <input
                value={form.model}
                onChange={(e) =>
                  setForm({ ...form, model: e.target.value })
                }
                placeholder="e.g. iPhone 16 Pro"
                required
              />
            </label>

            <label>
              Encryption price
              <input
                value={form.price}
                onChange={(e) =>
                  setForm({ ...form, price: e.target.value })
                }
                type="number"
                min="0"
                step="0.01"
                required
              />
            </label>

            <label className="check-row">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) =>
                  setForm({ ...form, isActive: e.target.checked })
                }
              />
              Available for encryption
            </label>

            <div className="form-actions">
              <Button
                type="button"
                variant="secondary"
                onClick={closeModal}
              >
                Cancel
              </Button>

              <Button type="submit" disabled={saving}>
                {saving
                  ? "Saving..."
                  : editing
                    ? "Update pricing"
                    : "Save pricing"}
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
