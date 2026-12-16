"use client";

import Link from "next/link";
import { useEffect, useState, useCallback } from "react";
import Icon from "@/components/ui/icon";
import Segmented from "@/components/ui/segmented";
import Status from "@/components/ui/status";
import { requestHref } from "@/data/requests";

type RequestItem = {
  ref: string;
  status: "Pending" | "Review" | "Approved" | "Rejected";
  time: string;
  a: string;
  b: string;
  devices: string;
  method: string;
  amount: string;
};

const FILTERS: string[] = [
  "All",
  "Pending",
  "Review",
  "Approved",
  "Rejected",
] as const;

export default function RequestsList() {
  const [filter, setFilter] = useState<string>("All");
  const [query, setQuery] = useState("");
  const [requests, setRequests] = useState<RequestItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Debounce the search so we don't hit the API on every keystroke
  const [debouncedQuery, setDebouncedQuery] = useState("");
  useEffect(() => {
    const t = setTimeout(() => setDebouncedQuery(query), 300);
    return () => clearTimeout(t);
  }, [query]);

  const fetchRequests = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (filter !== "All") params.set("status", filter);
      if (debouncedQuery) params.set("q", debouncedQuery);

      const res = await fetch(`/api/requests?${params.toString()}`, {
        cache: "no-store",
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to load requests");
      }
      setRequests(data.requests ?? []);
    } catch (err) {
      console.error("Requests fetch error:", err);
      setError(err instanceof Error ? err.message : "Failed to load requests");
      setRequests([]);
    } finally {
      setLoading(false);
    }
  }, [filter, debouncedQuery]);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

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
        <Segmented items={FILTERS} value={filter} onChange={setFilter} />
      </div>

      <div className="request-list">
        {loading &&
          Array.from({ length: 4 }).map((_, i) => (
            <div className="request-card request-skeleton" key={i}>
              <div className="skeleton" style={{ width: 120, height: 18 }} />
              <div className="skeleton" style={{ width: "100%", height: 48 }} />
              <div className="skeleton" style={{ width: 180, height: 14 }} />
              <div className="skeleton" style={{ width: "100%", height: 20 }} />
            </div>
          ))}

        {!loading &&
          requests.map((request) => (
            <Link
              className="request-card"
              key={request.ref}
              href={requestHref(request.ref)}
            >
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

        {!loading && !error && !requests.length && (
          <div className="empty">
            <div className="flex w-full items-center justify-center">
              <Icon name="search" size={28} />
            </div>
            <h3>No matching requests</h3>
            <p>Try another reference, phone number, or status.</p>
          </div>
        )}

        {!loading && error && (
          <div className="empty">
            <Icon name="alert" size={28} />
            <h3>Couldn’t load requests</h3>
            <p>{error}</p>
            <button className="text-btn" onClick={fetchRequests}>
              Retry
            </button>
          </div>
        )}
      </div>
    </>
  );
}
