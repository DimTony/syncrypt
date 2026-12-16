"use client";

import Link from "next/link";
import Icon, { type IconName } from "@/components/ui/icon";
import { ButtonLink } from "@/components/ui/button";
import PageHeader from "@/components/ui/page-header";
import { useEffect, useState, useCallback } from "react";
import { DashboardStat } from "@/lib/types";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from "recharts";

const COLORS = [
  "#b7f344",
  "#f5b942",
  "#5798ed",
  "#ed6464",
  "#999999",
  "#777777",
  "#a78bfa",
];

const STATUS_LABELS: Record<string, string> = {
  pending_payment: "Pending payment",
  payment_verified: "Payment verified",
  processing: "Processing",
  completed: "Completed",
  expired: "Expired",
  cancelled: "Cancelled",
  failed: "Failed",
};

type ChartPoint = { date: string; revenue: number };
type DistributionItem = { status: string; count: number; percentage: number };

export default function Dashboard({
  user,
}: {
  user: { name: string; email: string };
}) {
  const [stats, setStats] = useState<DashboardStat[]>([]);
  const [statsLoading, setStatsLoading] = useState(true);
  const [period, setPeriod] = useState("30d");
  const [chart, setChart] = useState<ChartPoint[]>([]);
  const [chartLoading, setChartLoading] = useState(true);
  const [distribution, setDistribution] = useState<DistributionItem[]>([]);
  const [distributionLoading, setDistributionLoading] = useState(true);

  // ✅ Stats + distribution load once on mount
  useEffect(() => {
    let cancelled = false;

    const fetchBase = async () => {
      setStatsLoading(true);
      setDistributionLoading(true);
      try {
        const res = await fetch(`/api/dashboard?period=30d`, {
          cache: "no-store",
        });
        const data = await res.json();
        if (!res.ok || !data.success)
          throw new Error(data.error || "Failed to load dashboard");
        if (cancelled) return;
        setStats(data.stats ?? []);
        setDistribution(data.distribution ?? []);
      } catch (error) {
        console.error("Dashboard base error:", error);
      } finally {
        if (!cancelled) {
          setStatsLoading(false);
          setDistributionLoading(false);
        }
      }
    };

    fetchBase();
    return () => {
      cancelled = true;
    };
  }, []);

  // ✅ Chart reloads whenever period changes
  useEffect(() => {
    let cancelled = false;

    const fetchChart = async () => {
      setChartLoading(true);
      try {
        const res = await fetch(`/api/dashboard?period=${period}`, {
          cache: "no-store",
        });
        const data = await res.json();
        if (!res.ok || !data.success)
          throw new Error(data.error || "Failed to load chart");
        if (cancelled) return;
        // ✅ Read the nested chart array; default to [] so recharts never gets null
        setChart(Array.isArray(data.revenue?.chart) ? data.revenue.chart : []);
      } catch (error) {
        console.error("Dashboard chart error:", error);
        if (!cancelled) setChart([]);
      } finally {
        if (!cancelled) setChartLoading(false);
      }
    };

    fetchChart();
    return () => {
      cancelled = true;
    };
  }, [period]);

  const totalRequests = distribution.reduce((sum, d) => sum + d.count, 0);
  const hasChartData = chart.some((p) => p.revenue > 0);

  const chartData = distribution.map((item, index) => ({
    ...item,
    fill: COLORS[index % COLORS.length],
  }));

  return (
    <>
      <PageHeader
        eyebrow="Wednesday, June 18"
        title={`Good morning, ${user.name.split(" ")[0]}.`}
        subtitle="Here’s what’s happening across your encryption network."
        action={
          <ButtonLink icon="plus" href="/manual">
            New encryption
          </ButtonLink>
        }
      />

      <div className="stats-grid">
        {statsLoading
          ? Array.from({ length: 4 }).map((_, index) => (
              <div className="stat-card stat-skeleton" key={index}>
                <div className="skeleton skeleton-icon" />
                <div className="stat-copy">
                  <div className="skeleton skeleton-label" />
                  <div className="skeleton skeleton-value" />
                </div>
                <div className="skeleton skeleton-delta" />
              </div>
            ))
          : stats.map((stat) => (
              <div className="stat-card" key={stat.label}>
                <div className={`stat-icon ${stat.tone}`}>
                  <Icon name={stat.icon} />
                </div>
                <div className="stat-copy">
                  <span>{stat.label}</span>
                  <strong>{stat.value}</strong>
                </div>
                <small>{stat.delta}</small>
              </div>
            ))}
      </div>

      <div className="dashboard-grid">
        <section className="panel revenue-panel">
          <div className="panel-head">
            <div>
              <h2>Revenue</h2>
              <p>Payment volume over time</p>
            </div>
            <select
              aria-label="Revenue period"
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
            >
              <option value="6m">Last 6 months</option>
              <option value="30d">Last 30 days</option>
            </select>
          </div>

          <div className="chart-summary">
            {chartLoading ? (
              <>
                <div className="skeleton" style={{ width: 120, height: 30 }} />
                <div className="skeleton" style={{ width: 150, height: 14 }} />
              </>
            ) : hasChartData ? (
              <>
                <strong>
                  {new Intl.NumberFormat("en-US", {
                    style: "currency",
                    currency: "USD",
                    notation: "compact",
                    maximumFractionDigits: 1,
                  }).format(chart.reduce((s, p) => s + p.revenue, 0))}
                </strong>
                <span>Total for selected period</span>
              </>
            ) : (
              <>
                <strong>—</strong>
                <span>No revenue data available</span>
              </>
            )}
          </div>

          <div className="chart">
            {chartLoading ? (
              <div
                className="skeleton"
                style={{ width: "100%", height: 250 }}
              />
            ) : (
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={chart}>
                  <CartesianGrid vertical={false} strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="revenue"
                    stroke="#b7f344"
                    strokeWidth={3}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </section>

        <section className="panel distribution">
          <div className="panel-head">
            <div>
              <h2>Request distribution</h2>
              <p>Current request status</p>
            </div>
          </div>

          {distributionLoading ? (
            <div className="skeleton" style={{ width: "100%", height: 220 }} />
          ) : (
            <div style={{ position: "relative", width: "100%", height: 220 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    dataKey="count"
                    nameKey="status"
                    innerRadius={65}
                    outerRadius={90}
                    paddingAngle={3}
                  />
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>

              {/* Center content */}
              <div
                style={{
                  position: "absolute",
                  top: "50%",
                  left: "50%",
                  transform: "translate(-50%, -50%)",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  pointerEvents: "none",
                }}
              >
                <strong style={{ fontSize: "24px", fontWeight: 700 }}>
                  {totalRequests.toLocaleString("en-US")}
                </strong>
                <span style={{ fontSize: "12px", color: "#888" }}>
                  Total Requests
                </span>
              </div>
            </div>
          )}

          <div className="legend">
            {distribution.map((item, index) => (
              <div key={item.status}>
                <span
                  className="legend-dot"
                  style={{ background: COLORS[index % COLORS.length] }}
                />
                {STATUS_LABELS[item.status] ?? item.status}{" "}
                <b>{item.percentage}%</b>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="panel activity-panel">
        <div className="panel-head">
          <div>
            <h2>Recent activity</h2>
            <p>Latest actions across the platform</p>
          </div>
          <Link className="text-btn" href="/logs">
            View activity <Icon name="chevron" size={15} />
          </Link>
        </div>
        <div className="activity-list">
          {[
            [
              "check",
              "Encryption approved",
              "Request TS-24979 was approved by Alex Morgan",
              "2 min ago",
            ],
            [
              "card",
              "Payment received",
              "$249.00 received for request TS-24981",
              "12 min ago",
            ],
            [
              "upload",
              "Device database updated",
              "1,204 new TAC records imported",
              "1 hr ago",
            ],
          ].map(([icon, title, copy, time]) => (
            <div className="activity-row" key={title}>
              <div className="activity-icon">
                <Icon name={icon as IconName} />
              </div>
              <div>
                <strong>{title}</strong>
                <p>{copy}</p>
              </div>
              <time>{time}</time>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
