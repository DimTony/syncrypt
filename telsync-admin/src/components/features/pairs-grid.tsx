"use client";

import { useEffect, useState } from "react";
import Icon from "@/components/ui/icon";
import Segmented from "@/components/ui/segmented";
import Status from "@/components/ui/status";

interface EncryptionPair {
  phone: string;
  imei: string;
  tac: string;
  manufacturer: string;
  model: string;
  price: number;
}

interface PairRequest {
  id: string;
  reference: string;
  status: "Active" | "Expiring soon" | "Expired";
  encryptionStatus: string;
  activatedAt: string | null;
  expiresAt: string | null;
  pairs: EncryptionPair[];
  devices: number;
}

export default function PairsGrid() {
  const [filter, setFilter] = useState("All");
  const [pairs, setPairs] = useState<PairRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function fetchPairs() {
      try {
        setLoading(true);
        setError("");

        const filterMap: Record<string, string> = {
          All: "all",
          Active: "active",
          "Expiring soon": "expiring",
          Expired: "expired",
        };

        const response = await fetch(
          `/api/requests/pairs?filter=${
            filterMap[filter]
          }`,
          { signal: controller.signal }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Failed to fetch pairs");
        }

        setPairs(result.pairs);
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") {
          return;
        }

        setError(
          error instanceof Error
            ? error.message
            : "Something went wrong"
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchPairs();

    return () => controller.abort();
  }, [filter]);

  const formatDate = (date: string | null) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const getDaysRemaining = (date: string | null) => {
    if (!date) return 0;

    return Math.max(
      0,
      Math.ceil(
        (new Date(date).getTime() - Date.now()) /
          (1000 * 60 * 60 * 24)
      )
    );
  };

  return (
    <>
      <div className="toolbar">
        <Segmented
          items={["All", "Active", "Expiring soon", "Expired"]}
          value={filter}
          onChange={setFilter}
        />
      </div>

      {loading && <p>Loading encryption pairs...</p>}

      {error && <p className="error">{error}</p>}

      {!loading && !error && pairs.length === 0 && (
        <p>No encryption pairs found.</p>
      )}

      {!loading && !error && (
        <div className="pairs-grid">
          {pairs.map((request) => {
            const days = getDaysRemaining(request.expiresAt);

            return (
              <article className="pair-card" key={request.id}>
                <div className="pair-card-head">
                  <Status>{request.status}</Status>

                  <button aria-label="Pair options">
                    <Icon name="more" />
                  </button>
                </div>

                <small>{request.reference}</small>

                {request.pairs.map((pair, index) => (
                  <div className="numbers" key={index}>
                    <strong>{pair.imei}</strong>
                    {index === 0 && (
                      <span>
                        <Icon name="link" size={15} />
                      </span>
                    )}
                  </div>
                ))}

                <p>
                  <Icon name="phone" size={15} />
                  {request.pairs.map((pair) => pair.model).join(" / ")}
                </p>

                <div className="date-grid">
                  <div>
                    <span>Activated</span>
                    <strong>
                      {formatDate(request.activatedAt)}
                    </strong>
                  </div>

                  <div>
                    <span>Expires</span>
                    <strong>
                      {formatDate(request.expiresAt)}
                    </strong>
                  </div>
                </div>

                <div className="days-bar">
                  <div
                    style={{
                      width: `${
                        request.status === "Expired"
                          ? 0
                          : Math.min(100, Math.max(3, days / 3.65))
                      }%`,
                    }}
                  />

                  <span>
                    {request.status === "Expired"
                      ? "Encryption expired"
                      : `${days} days remaining`}
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </>
  );
}