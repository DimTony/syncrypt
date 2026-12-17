"use client";

import { Icon } from "@/components/icon";
import { Button, FlowHeader } from "@/components/ui";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useOrder } from "../order-context";
import { formatMoney } from "@/lib/site";

type UploadItem = {
  id: number;
  preview: string;
  publicId: string;
  serial: string;
  amount: string;
};

export default function CardUploadPage() {
  const router = useRouter();
  const { order } = useOrder();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [items, setItems] = useState<UploadItem[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState("");

  useEffect(() => {
      if (!order.email) router.replace("/start");
    }, [order.email, router]);

  const totalInCents = items.reduce(
    (sum, item) => sum + Math.round((Number(item.amount) || 0) * 100),
    0,
  );

  const requiredInCents = Number(order.total) / 100;

  const total = items.reduce(
    (sum, item) => sum + (Number(item.amount) || 0),
    0,
  );

  const canSubmit =
    total >= requiredInCents &&
    items.length > 0 &&
    items.every((x) => x.serial.trim() && Number(x.amount) > 0) &&
    !uploading &&
    !submitting &&
    deletingId === null;

  const update = (id: number, patch: Partial<UploadItem>) =>
    setItems((v) => v.map((x) => (x.id === id ? { ...x, ...patch } : x)));

  // Obtain a signed upload signature from your Next.js API.
  const getSignature = async () => {
    const timestamp = Math.floor(Date.now() / 1000);

    const res = await fetch("/api/sign-params", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ timestamp }),
    });

    if (!res.ok) {
      throw new Error("Could not generate upload signature");
    }

    return {
      ...(await res.json()),
      timestamp,
    };
  };

  // Upload a single file directly to Cloudinary.
  // const uploadFile = async (file: File) => {
  //   const formData = new FormData();

  //   formData.append("file", file);

  //   const response = await fetch("/api/upload", {
  //     method: "POST",
  //     body: formData,
  //   });

  //   const data = await response.json();

  //   if (!response.ok) {
  //     throw new Error(data.error || "Image upload failed");
  //   }

  //   return data;
  // };
  const uploadFile = async (file: File) => {
    const signatureData = await getSignature();

    const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;

    if (!cloudName) {
      throw new Error("Cloudinary cloud name is not configured");
    }

    const formData = new FormData();

    formData.append("file", file);
    formData.append("api_key", signatureData.apiKey);
    formData.append("timestamp", String(signatureData.timestamp));
    formData.append("signature", signatureData.signature);
    formData.append("folder", signatureData.folder);

    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
      {
        method: "POST",
        body: formData,
      },
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error?.message || "Image upload failed");
    }

    return data;
  };

  const handleDelete = async (item: UploadItem) => {
    setDeletingId(item.id);

    try {
      const res = await fetch("/api/delete-upload", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          publicId: item.publicId,
        }),
      });

      if (!res.ok) {
        throw new Error("Could not delete image");
      }

      setItems((v) => v.filter((x) => x.id !== item.id));
    } catch {
      alert("Failed to delete image. Please try again.");
    } finally {
      setDeletingId(null);
    }
  };

  // Handle multiple file uploads.
  const handleFiles = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);

    // Allow selecting the same file again later.
    event.target.value = "";

    if (!files.length) return;

    setUploadError("");
    setUploading(true);
    setUploadProgress(0);

    const validFiles = files.filter((file) => {
      if (!["image/jpeg", "image/png"].includes(file.type)) {
        setUploadError("Only JPG and PNG images are allowed.");
        return false;
      }

      if (file.size > 10 * 1024 * 1024) {
        setUploadError("Each image must be less than 10MB.");
        return false;
      }

      return true;
    });

    let completed = 0;

    try {
      for (const file of validFiles) {
        const data = await uploadFile(file);

        setItems((old) => [
          ...old,
          {
            id: Date.now() + Math.random(),
            preview: data.secure_url,
            publicId: data.public_id,
            serial: "",
            amount: "",
          },
        ]);

        completed++;
        setUploadProgress(Math.round((completed / validFiles.length) * 100));
      }
    } catch (error) {
      setUploadError(
        error instanceof Error ? error.message : "An upload error occurred.",
      );
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async () => {
    setSubmitting(true);

    try {
      const res = await fetch("/api/encryption-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: order.name,
          email: order.email,
          devices: order.devices,
          total: Number(order.total) / 100,
          currency: order.currency,
          method: order.method,
          pairs: order.pairs,
          uploadedImageTotal: total,
          payment: {
            method: "encryption_cards",
            encryptionCards: items.map((x) => ({
              serialNumber: x.serial,
              denomination: Number(x.amount),
              image: {
                url: x.preview,
                publicId: x.publicId,
              },
            })),
          },
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Submission failed");
      }

      console.log("DATA", data)

      router.push(`/start/confirmation?ref=${data.reference}`);
    } catch (e) {
      alert(e instanceof Error ? e.message : "Submission failed");
    } finally {
      setSubmitting(false);
    }
  };

  console.log({
    orderTotal: order.total,
    requiredInCents,
    total,
    totalInCents,
    items,
    canSubmit,
  });

  return (
    <>
      <FlowHeader
        title="Upload encryption cards."
        subtitle="Add clear photos of your physical cards, then enter each card's details."
        step={4}
        backHref="/start/payment"
      />

      <div className="space-y-4 px-5 pb-10">
        {/* Native file upload */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png"
          multiple
          onChange={handleFiles}
          className="hidden"
          disabled={uploading}
        />

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className="flex min-h-36 w-full cursor-pointer flex-col items-center justify-center rounded-[22px] border border-dashed border-lime/30 bg-lime/[.035] text-center disabled:opacity-50"
        >
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-lime/10 text-lime">
            <Icon name="upload" />
          </span>

          <span className="mt-3 text-sm font-medium text-white">
            {uploading ? "Uploading images..." : "Add card images"}
          </span>

          <span className="mt-1 text-[10px] text-muted">
            JPG, PNG · up to 10MB
          </span>
        </button>

        {/* Upload progress */}
        {uploading && (
          <div className="space-y-2">
            <div className="h-1.5 overflow-hidden rounded-full bg-panel">
              <div
                className="h-full rounded-full bg-lime transition-all"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>

            <p className="text-right text-[10px] text-muted">
              {uploadProgress}% uploaded
            </p>
          </div>
        )}

        {uploadError && <p className="text-xs text-red-400">{uploadError}</p>}

        {/* Uploaded cards */}
        {items.map((item, i) => (
          <div
            key={item.id}
            className={`rounded-[22px] border border-line bg-panel p-4 transition-opacity duration-200 ${
              deletingId === item.id ? "opacity-50" : ""
            }`}
          >
            <div className="mb-4 flex items-center gap-3">
              <img
                src={item.preview}
                className="h-14 w-20 rounded-lg object-cover"
                alt={`Card ${i + 1}`}
              />

              <div className="flex-1">
                <p className="text-xs font-medium text-white">
                  Encryption Card {i + 1}
                </p>
                <p className="mt-1 text-[10px] text-lime">Uploaded</p>
              </div>

              <button
                type="button"
                onClick={() => handleDelete(item)}
                disabled={deletingId !== null}
                className="flex items-center gap-2 text-muted disabled:cursor-not-allowed"
              >
                {deletingId === item.id ? (
                  <>
                    <Icon name="loader" size={17} />
                    <span className="text-[10px]">Deleting...</span>
                  </>
                ) : (
                  <Icon name="x" size={17} />
                )}
              </button>
            </div>

            <div className="grid grid-cols-[1fr_100px] gap-2">
              <input
                value={item.serial}
                onChange={(e) =>
                  update(item.id, {
                    serial: e.target.value.toUpperCase(),
                  })
                }
                placeholder="Serial number"
                className="h-12 min-w-0 rounded-xl border border-line bg-ink px-3 text-xs text-white outline-none focus:border-lime/40"
              />

              <label className="flex h-12 items-center rounded-xl border border-line bg-ink px-3 text-xs text-white">
                <span className="mr-1 text-muted">$</span>

                <input
                  value={item.amount}
                  onChange={(e) =>
                    update(item.id, {
                      amount: e.target.value.replace(/[^\d.]/g, ""),
                    })
                  }
                  placeholder="0.00"
                  inputMode="decimal"
                  className="min-w-0 w-full bg-transparent outline-none"
                />
              </label>
            </div>
          </div>
        ))}

        {/* Payment total */}
        <div className="flex items-center justify-between rounded-2xl border border-line bg-panel px-4 py-4">
          <span className="text-xs text-muted">Payment total</span>

          <div className="text-right">
            <span
              className={`text-xl font-medium ${
                total >= requiredInCents ? "text-lime" : "text-white"
              }`}
            >
              ${total.toFixed(2)}
            </span>

            <span className="block text-[9px] text-muted">
              of {formatMoney(order.total)} required
            </span>
          </div>
        </div>

        <Button disabled={!canSubmit} onClick={handleSubmit}>
          {submitting ? "Submitting..." : "Submit for Verification"}
          <Icon name="arrow" />
        </Button>
      </div>
    </>
  );
}
