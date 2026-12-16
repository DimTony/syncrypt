"use client";

import { useState } from "react";
import { useToast } from "@/components/toast-provider";
import Button from "@/components/ui/button";
import Icon from "@/components/ui/icon";
import Modal from "@/components/ui/modal";

export default function ManualEncryptionForm() {
  const notify = useToast();
  const [imei, setImei] = useState(["", ""]);
  const [confirm, setConfirm] = useState(false);
  const valid = imei.every((v) => v.replace(/\D/g, "").length === 15);
  return (
    <>
      <div className="manual-layout">
        <section className="panel manual-panel">
          <div className="security-note">
            <Icon name="shield" />
            <div>
              <strong>Secure administrator workflow</strong>
              <p>Both devices are validated against the TAC database before encryption.</p>
            </div>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (valid) setConfirm(true);
              else notify("Enter a valid 15-digit IMEI for both devices", "error");
            }}
          >
            {[0, 1].map((i) => (
              <div className="manual-device" key={i}>
                <div className="manual-number">{i + 1}</div>
                <div className="manual-fields">
                  <h2>Device {i === 0 ? "A" : "B"}</h2>
                  <div className="field-grid">
                    <label>
                      US phone number
                      <input type="tel" placeholder="(555) 000-0000" required />
                    </label>
                    <label>
                      IMEI number
                      <input
                        value={imei[i]}
                        onChange={(e) =>
                          setImei(imei.map((v, n) => (n === i ? e.target.value : v)))
                        }
                        placeholder="15-digit IMEI"
                        maxLength={15}
                        required
                      />
                    </label>
                  </div>
                  {imei[i].length >= 8 && (
                    <div className="identified">
                      <Icon name="check" size={15} />
                      <span>
                        {i ? "Samsung Galaxy S24 Ultra" : "Apple iPhone 15 Pro"} identified
                      </span>
                    </div>
                  )}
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
            Telsync uses device-bound encryption keys. Messages can only be decrypted by the paired
            devices.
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
        <Modal title="Confirm manual encryption" close={() => setConfirm(false)}>
          <div className="confirmation">
            <div className="confirm-icon">
              <Icon name="shield" size={25} />
            </div>
            <p>
              This will create an encrypted pair and immediately activate the connection between
              both devices.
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
              <Button
                onClick={() => {
                  setConfirm(false);
                  notify("Encrypted pair activated successfully");
                }}
              >
                Initiate encryption
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}
