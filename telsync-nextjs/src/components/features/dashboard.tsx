"use client";

import Link from "next/link";
import Icon, { type IconName } from "@/components/ui/icon";
import { ButtonLink } from "@/components/ui/button";
import PageHeader from "@/components/ui/page-header";
import { useEffect, useState } from "react";
import { DashboardStat } from "@/lib/types";

export default function Dashboard({
  user,
}: {
  user: { name: string; email: string };
}) {
  const [stats, setStats] = useState<DashboardStat[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await fetch("/api/admin/dashboard", {
          cache: "no-store",
        });

        const data = await res.json();

        if (!res.ok) throw new Error(data.error);

        setStats(data.stats);
      } catch (error) {
        console.error("Dashboard error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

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
        {stats.map((stat) => (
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
            <select aria-label="Revenue period">
              <option>Last 6 months</option>
              <option>Last 30 days</option>
            </select>
          </div>
          <div className="chart-summary">
            <strong>$182,420</strong>
            <span>+14.2% vs previous period</span>
          </div>
          <div className="chart">
            <div className="chart-lines">
              <i />
              <i />
              <i />
              <i />
            </div>
            <svg viewBox="0 0 700 210" preserveAspectRatio="none">
              <defs>
                <linearGradient id="chartFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#b7f344" stopOpacity=".3" />
                  <stop offset="1" stopColor="#b7f344" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path
                className="area"
                d="M0 180 C70 160 90 115 150 134 S250 170 300 110 S390 125 430 78 S520 105 560 55 S650 76 700 28 L700 210 L0 210Z"
              />
              <path
                className="line"
                d="M0 180 C70 160 90 115 150 134 S250 170 300 110 S390 125 430 78 S520 105 560 55 S650 76 700 28"
              />
            </svg>
            <div className="chart-labels">
              <span>Jan</span>
              <span>Feb</span>
              <span>Mar</span>
              <span>Apr</span>
              <span>May</span>
              <span>Jun</span>
            </div>
          </div>
        </section>
        <section className="panel distribution">
          <div className="panel-head">
            <div>
              <h2>Request distribution</h2>
              <p>Current request status</p>
            </div>
          </div>
          <div className="donut-wrap">
            <div className="donut">
              <div>
                <strong>1,284</strong>
                <span>Total</span>
              </div>
            </div>
          </div>
          <div className="legend">
            <div>
              <span className="legend-dot lime" />
              Approved <b>68%</b>
            </div>
            <div>
              <span className="legend-dot amber" />
              Pending <b>18%</b>
            </div>
            <div>
              <span className="legend-dot blue" />
              In review <b>9%</b>
            </div>
            <div>
              <span className="legend-dot red" />
              Rejected <b>5%</b>
            </div>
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
