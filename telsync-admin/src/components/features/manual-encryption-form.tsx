"use client";

import { useState } from "react";
import { useToast } from "@/components/toast-provider";
import Button from "@/components/ui/button";
import Icon from "@/components/ui/icon";
import Modal from "@/components/ui/modal";
import { isEmail } from "@/lib/helpers";

export default function ManualEncryptionForm() {
  const notify = useToast();
  const [devices, setDevices] = useState([
    { phone: "", imei: "" },
    { phone: "", imei: "" },
  ]);
  const [confirm, setConfirm] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [paymentWaived, setPaymentWaived] = useState(false);
  const [loading, setLoading] = useState(false);

  const valid =
    devices.every(
      (device) =>
        device.imei.replace(/\D/g, "").length === 15 &&
        device.phone.trim().length > 0,
    ) &&
    name.trim() &&
    isEmail(email.trim());

  const initiateEncryption = async () => {
    try {
      setLoading(true);

      const response = await fetch("/api/requests/manual", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          pairs: devices,
          name,
          email,
        }),
      });

      const result = await response.json();

      console.log("ReSULT", result);

      if (!response.ok || !result.reference) {
        throw new Error(result.message || "Encryption failed");
      }

      setConfirm(false);

      notify(`Encryption request created with reference: ${result.reference}`);

      setDevices([
        { phone: "", imei: "" },
        { phone: "", imei: "" },
      ]);

      setName("");
      setEmail("");
    } catch (error) {
      notify(
        error instanceof Error
          ? error.message
          : "Unable to initiate encryption",
        "error",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="manual-layout">
        <section className="panel manual-panel">
          <div className="security-note">
            <Icon name="shield" />
            <div>
              <strong>Secure administrator workflow</strong>
              <p>
                Both devices are validated against the TAC database before
                encryption.
              </p>
            </div>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (valid) setConfirm(true);
              else
                notify("Enter a valid 15-digit IMEI for both devices", "error");
            }}
          >
            <div className="flex flex-col mt-4 gap-4">
              <div className="field-grid">
                <label>
                  Name
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Customer name"
                    required
                  />
                </label>
              </div>
              <div className="field-grid">
                <label>
                  Email
                  <input
                    value={email}
                    type="email"
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Customer email"
                    required
                  />
                </label>
              </div>
            </div>

            {[0, 1].map((i) => (
              <div className="manual-device" key={i}>
                <div className="manual-number">{i + 1}</div>

                <div className="manual-fields">
                  <h2>Device {i === 0 ? "A" : "B"}</h2>

                  <div className="field-grid">
                    <label>
                      Phone number
                      <input
                        type="tel"
                        value={devices[i].phone}
                        onChange={(e) =>
                          setDevices((prev) =>
                            prev.map((device, index) =>
                              index === i
                                ? { ...device, phone: e.target.value }
                                : device,
                            ),
                          )
                        }
                        placeholder="Phone number"
                        required
                      />
                    </label>

                    <label>
                      IMEI number
                      <input
                        value={devices[i].imei}
                        onChange={(e) =>
                          setDevices((prev) =>
                            prev.map((device, index) =>
                              index === i
                                ? {
                                    ...device,
                                    imei: e.target.value
                                      .replace(/\D/g, "")
                                      .slice(0, 15),
                                  }
                                : device,
                            ),
                          )
                        }
                        placeholder="15-digit IMEI"
                        maxLength={15}
                        required
                      />
                    </label>
                  </div>
                </div>
              </div>
            ))}
            <div className="form-actions">
              <Button type="submit" icon="shield">
                Review encryption
              </Button>
            </div>
          </form>
        </section>
        <aside className="panel help-panel">
          <div className="upload-icon">
            <Icon name="lock" />
          </div>
          <h2>End-to-end protected</h2>
          <p>
            Telsync uses device-bound encryption keys. Messages can only be
            decrypted by the paired devices.
          </p>
          <ul>
            <li>
              <Icon name="check" />
              US numbers only
            </li>
            <li>
              <Icon name="check" />
              Device identity verified
            </li>
            <li>
              <Icon name="check" />
              Full audit trail retained
            </li>
          </ul>
        </aside>
      </div>
      {confirm && (
        <Modal
          title="Confirm manual encryption"
          close={() => setConfirm(false)}
        >
          <div className="confirmation">
            <div className="confirm-icon">
              <Icon name="shield" size={25} />
            </div>
            <p>
              This will create an encrypted pair and immediately activate the
              connection between both devices.
            </p>
            <div className="confirm-pair">
              <span>Device A</span>
              <Icon name="link" />
              <span>Device B</span>
            </div>
            <div className="form-actions">
              <Button variant="secondary" onClick={() => setConfirm(false)}>
                Go back
              </Button>
              <Button onClick={initiateEncryption} disabled={loading}>
                {loading ? "Initiating..." : "Initiate encryption"}
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}
