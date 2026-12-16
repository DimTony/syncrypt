"use client";

import { useState } from "react";
import { useToast } from "@/components/toast-provider";
import Button from "@/components/ui/button";
import Icon from "@/components/ui/icon";
import Status from "@/components/ui/status";

export default function TacImport() {
  const notify = useToast();
  const [uploaded, setUploaded] = useState(false);
  const [importing, setImporting] = useState(false);
  const importData = () => {
    setImporting(true);
    setTimeout(() => {
      setImporting(false);
      setUploaded(false);
      notify("1,204 TAC records imported successfully");
    }, 900);
  };
  return (
    <>
      <div className="stats-grid compact">
        <div className="stat-card">
          <div className="stat-copy">
            <span>Total TAC records</span>
            <strong>48,392</strong>
          </div>
          <small>+1,204 this month</small>
        </div>
        <div className="stat-card">
          <div className="stat-copy">
            <span>Manufacturers</span>
            <strong>184</strong>
          </div>
          <small>Globally indexed</small>
        </div>
        <div className="stat-card">
          <div className="stat-copy">
            <span>Last updated</span>
            <strong>Jun 16</strong>
          </div>
          <small>2 days ago</small>
        </div>
      </div>
      {!uploaded ? (
        <section className="panel upload-panel">
          <div className="upload-icon">
            <Icon name="upload" size={24} />
          </div>
          <h2>Import TAC database</h2>
          <p>Upload a CSV containing TAC, manufacturer and model columns.</p>
          <label className="btn btn-primary">
            <Icon name="upload" size={16} />
            Choose CSV file
            <input type="file" accept=".csv" hidden onChange={() => setUploaded(true)} />
          </label>
          <small>CSV only · Maximum file size 25 MB</small>
        </section>
      ) : (
        <section className="panel import-preview">
          <div className="panel-head">
            <div>
              <h2>Import preview</h2>
              <p>tac_database_june.csv · 1,247 rows</p>
            </div>
            <Status>Ready</Status>
          </div>
          <div className="import-stats">
            <div>
              <strong>1,204</strong>
              <span>New records</span>
            </div>
            <div>
              <strong>38</strong>
              <span>Duplicates</span>
            </div>
            <div>
              <strong>5</strong>
              <span>Invalid rows</span>
            </div>
          </div>
          <div className="duplicate-note">
            <Icon name="activity" />
            <div>
              <strong>Duplicate detection complete</strong>
              <p>Existing records will be skipped. Invalid rows won’t be imported.</p>
            </div>
          </div>
          <div className="preview-table">
            <div>
              <span>TAC</span>
              <span>Manufacturer</span>
              <span>Model</span>
              <span>Result</span>
            </div>
            {[
              ["35918211", "Apple", "iPhone 16 Pro", "New"],
              ["35281097", "Samsung", "Galaxy S25", "New"],
              ["35917154", "Apple", "iPhone 15 Pro", "Duplicate"],
            ].map((r) => (
              <div key={r[0]}>
                {r.map((c) => (
                  <span key={c}>{c}</span>
                ))}
              </div>
            ))}
          </div>
          <div className="form-actions">
            <Button variant="secondary" onClick={() => setUploaded(false)}>
              Cancel
            </Button>
            <Button icon="upload" disabled={importing} onClick={importData}>
              {importing ? "Importing…" : "Import 1,204 records"}
            </Button>
          </div>
        </section>
      )}
    </>
  );
}
