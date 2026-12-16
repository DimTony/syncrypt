"use client";

import { useState } from "react";
import Icon from "@/components/ui/icon";
import Segmented from "@/components/ui/segmented";
import Status from "@/components/ui/status";
import { pairs } from "@/data/pairs";

export default function PairsGrid() {
  const [filter, setFilter] = useState("All");
  const visible = pairs.filter((pair) => filter === "All" || pair.status === filter);
  return (
    <>
      <div className="toolbar">
        <Segmented
          items={["All", "Active", "Expiring soon", "Expired"]}
          value={filter}
          onChange={setFilter}
        />
      </div>
      <div className="pairs-grid">
        {visible.map((pair) => (
          <article className="pair-card" key={pair.a}>
            <div className="pair-card-head">
              <Status>{pair.status}</Status>
              <button aria-label="Pair options">
                <Icon name="more" />
              </button>
            </div>
            <div className="numbers">
              <strong>{pair.a}</strong>
              <span>
                <Icon name="link" size={15} />
              </span>
              <strong>{pair.b}</strong>
            </div>
            <p>
              <Icon name="phone" size={15} />
              {pair.devices}
            </p>
            <div className="date-grid">
              <div>
                <span>Activated</span>
                <strong>{pair.activated}</strong>
              </div>
              <div>
                <span>Expires</span>
                <strong>{pair.expires}</strong>
              </div>
            </div>
            <div className="days-bar">
              <div style={{ width: `${Math.min(100, Math.max(3, pair.days / 3.65))}%` }} />
              <span>{pair.days ? `${pair.days} days remaining` : "Encryption expired"}</span>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
