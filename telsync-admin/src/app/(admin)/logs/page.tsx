import type { Metadata } from "next";
import Button from "@/components/ui/button";
import Icon from "@/components/ui/icon";
import PageHeader from "@/components/ui/page-header";
import { activityLog } from "@/data/activity";

export const metadata: Metadata = { title: "Activity logs" };

export default function LogsPage() {
  return (
    <>
      <PageHeader
        title="Activity logs"
        subtitle="A secure, immutable history of platform events."
        action={
          <Button variant="secondary" icon="download">
            Export logs
          </Button>
        }
      />
      <div className="toolbar">
        <label className="search">
          <Icon name="search" />
          <input placeholder="Search activity" />
        </label>
        <select className="field-select">
          <option>All activity</option>
          <option>Admin actions</option>
          <option>System events</option>
        </select>
      </div>
      <section className="panel log-list">
        {activityLog.map((item, i) => (
          <div className="log-row" key={item[3]}>
            <div className={`activity-icon ${i === 1 || i === 4 ? "system" : ""}`}>
              <Icon name={i === 1 ? "card" : i === 2 ? "upload" : i === 4 ? "clock" : "user"} />
            </div>
            <div>
              <strong>{item[1]}</strong>
              <p>
                {item[0]} · {item[2]}
              </p>
            </div>
            <div className="log-meta">
              <span>{item[3]}</span>
              <small>{item[4]}</small>
            </div>
          </div>
        ))}
      </section>
    </>
  );
}
