"use client";

import Link from "next/link";
import { useState } from "react";
import Icon from "@/components/ui/icon";
import Segmented from "@/components/ui/segmented";
import Status from "@/components/ui/status";
import { requestHref, requests } from "@/data/requests";

export default function RequestsList() {
  const [filter, setFilter] = useState("All");
  const [query, setQuery] = useState("");
  const filtered = requests.filter(
    (r) =>
      (filter === "All" || r.status === filter) &&
      `${r.ref} ${r.a} ${r.b}`.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <>
      <div className="toolbar">
        <label className="search">
          <Icon name="search" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search reference or phone number"
          />
        </label>
        <Segmented
          items={["All", "Pending", "Review", "Approved", "Rejected"]}
          value={filter}
          onChange={setFilter}
        />
      </div>
      <div className="request-list">
        {filtered.map((request) => (
          <Link className="request-card" key={request.ref} href={requestHref(request.ref)}>
            <div className="request-top">
              <div>
                <span className="ref">{request.ref}</span>
                <time>{request.time}</time>
              </div>
              <Status>{request.status}</Status>
            </div>
            <div className="phone-pair">
              <div>
                <span>Phone A</span>
                <strong>{request.a}</strong>
              </div>
              <div className="pair-link">
                <Icon name="link" size={16} />
              </div>
              <div>
                <span>Phone B</span>
                <strong>{request.b}</strong>
              </div>
            </div>
            <p className="device-line">
              <Icon name="phone" size={15} />
              {request.devices}
            </p>
            <div className="request-bottom">
              <span>{request.method}</span>
              <strong>{request.amount}</strong>
              <Icon name="chevron" size={16} />
            </div>
          </Link>
        ))}
        {!filtered.length && (
          <div className="empty">
            <Icon name="search" size={28} />
            <h3>No matching requests</h3>
            <p>Try another reference, phone number, or status.</p>
          </div>
        )}
      </div>
    </>
  );
}
