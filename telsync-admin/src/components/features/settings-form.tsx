"use client";

import { useState } from "react";
import { useToast } from "@/components/toast-provider";
import Button from "@/components/ui/button";
import Icon from "@/components/ui/icon";
import { logout } from "@/lib/auth/actions";

export default function SettingsForm() {
  const notify = useToast();
  const [tab, setTab] = useState("Platform");
  return (
    <>
      <div className="settings-layout">
        <aside className="settings-nav">
          {["Platform", "SMTP configuration", "Admin profile", "Security"].map(
            (t) => (
              <button
                className={tab === t ? "active" : ""}
                onClick={() => setTab(t)}
                key={t}
              >
                {t}
              </button>
            ),
          )}
        </aside>
        <section className="panel settings-panel">
          <h2>{tab}</h2>
          <p>Configure your {tab.toLowerCase()} preferences.</p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              notify("Settings saved successfully");
            }}
          >
            {tab === "Platform" && (
              <>
                <div className="field-grid">
                  <label>
                    Platform name
                    <input defaultValue="Telsyncrypt" />
                  </label>
                  <label>
                    Support email
                    <input
                      type="email"
                      defaultValue="support@telsyncrypt.com"
                    />
                  </label>
                  <label>
                    Default encryption term
                    <select>
                      <option>12 months</option>
                      <option>6 months</option>
                      <option>24 months</option>
                    </select>
                  </label>
                  <label>
                    Default currency
                    <select>
                      <option>USD — US Dollar</option>
                    </select>
                  </label>
                </div>
                <label className="check-row">
                  <input type="checkbox" defaultChecked />
                  Automatically expire encrypted pairs
                </label>
                <label className="check-row">
                  <input type="checkbox" defaultChecked />
                  Require card image verification
                </label>
              </>
            )}
            {tab === "SMTP configuration" && (
              <>
                <div className="field-grid">
                  <label>
                    SMTP host
                    <input defaultValue="smtp.telsyncrypt.com" />
                  </label>
                  <label>
                    Port
                    <input defaultValue="587" />
                  </label>
                  <label>
                    Username
                    <input defaultValue="notifications@telsyncrypt.com" />
                  </label>
                  <label>
                    Password
                    <input type="password" defaultValue="password" />
                  </label>
                </div>
                <label className="check-row">
                  <input type="checkbox" defaultChecked />
                  Use TLS encryption
                </label>
              </>
            )}
            {tab === "Admin profile" && (
              <>
                <div className="profile-block">
                  <div className="avatar large">AM</div>
                  <Button variant="secondary">Change photo</Button>
                </div>
                <div className="field-grid">
                  <label>
                    Full name
                    <input defaultValue="Alex Morgan" />
                  </label>
                  <label>
                    Email address
                    <input type="email" defaultValue="alex@telsyncrypt.com" />
                  </label>
                  <label>
                    Role
                    <input defaultValue="Super administrator" disabled />
                  </label>
                  <label>
                    Timezone
                    <select>
                      <option>Pacific Time (PT)</option>
                      <option>Eastern Time (ET)</option>
                    </select>
                  </label>
                </div>
              </>
            )}
            {tab === "Security" && (
              <>
                <div className="field-grid">
                  <label>
                    Current password
                    <input type="password" />
                  </label>
                  <label>
                    New password
                    <input type="password" />
                  </label>
                </div>
                <label className="check-row">
                  <input type="checkbox" defaultChecked />
                  Require two-factor authentication for all admins
                </label>
                <button
                  className="logout-link"
                  type="button"
                  onClick={() => void logout()}
                >
                  <Icon name="logout" />
                  Sign out of Telsyncrypt
                </button>
              </>
            )}
            <div className="form-actions">
              <Button type="submit">Save changes</Button>
            </div>
          </form>
        </section>
      </div>
    </>
  );
}
