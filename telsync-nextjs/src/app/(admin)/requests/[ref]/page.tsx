import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import CardImages from "@/components/features/card-images";
import RequestActions from "@/components/features/request-actions";
import Icon from "@/components/ui/icon";
import Status from "@/components/ui/status";
import { getRequestDetail } from "@/data/requests";

export async function generateMetadata({
  params,
}: PageProps<"/requests/[ref]">): Promise<Metadata> {
  const { ref } = await params;
  return { title: `Request ${ref}` };
}

export default async function RequestDetailPage({ params }: PageProps<"/requests/[ref]">) {
  const { ref } = await params;
  const request = getRequestDetail(ref);
  if (!request) notFound();
  const { card, devices, timeline } = request;

  return (
    <>
      <Link className="back-link" href="/requests">
        <Icon name="arrow" />
        Back to requests
      </Link>
      <div className="detail-heading">
        <div>
          <div className="heading-row">
            <h1>Request {ref}</h1>
            <Status>{request.status}</Status>
          </div>
          <p>Submitted {request.submitted}</p>
        </div>
        <strong>{request.amount}</strong>
      </div>
      <div className="detail-layout">
        <div className="detail-main">
          <section className="panel detail-panel">
            <div className="panel-head">
              <div>
                <h2>Encryption pair</h2>
                <p>Customer-provided device information</p>
              </div>
            </div>
            <div className="device-pair">
              {devices.map((device) => (
                <div className="device-card" key={device.label}>
                  <div className="device-title">
                    <span>{device.label}</span>
                    <div className="brand-mark">{device.brand[0]}</div>
                  </div>
                  <strong>{device.phone}</strong>
                  <dl>
                    <div>
                      <dt>IMEI</dt>
                      <dd>{device.imei}</dd>
                    </div>
                    <div>
                      <dt>Device</dt>
                      <dd>
                        {device.brand} {device.model}
                      </dd>
                    </div>
                    <div>
                      <dt>Finish</dt>
                      <dd>{device.finish}</dd>
                    </div>
                  </dl>
                </div>
              ))}
            </div>
          </section>
          <section className="panel detail-panel">
            <div className="panel-head">
              <div>
                <h2>Card verification</h2>
                <p>Uploaded payment card images</p>
              </div>
              <Status>Verified</Status>
            </div>
            <CardImages holder={card.holder} network={card.network} last4={card.last4} />
          </section>
          <section className="panel detail-panel">
            <div className="panel-head">
              <div>
                <h2>Payment details</h2>
              </div>
            </div>
            <div className="info-grid">
              <div>
                <span>Cardholder</span>
                <strong>{card.holder}</strong>
              </div>
              <div>
                <span>Payment method</span>
                <strong>
                  {card.network} ending {card.last4}
                </strong>
              </div>
              <div>
                <span>Billing ZIP</span>
                <strong>{card.zip}</strong>
              </div>
              <div>
                <span>Payment status</span>
                <Status>{card.status}</Status>
              </div>
            </div>
          </section>
        </div>
        <aside className="detail-aside">
          <RequestActions requestRef={ref} />
          <section className="panel timeline">
            <h2>Request timeline</h2>
            {timeline.map((step, i) => {
              const current = i === timeline.length - 1;
              return (
                <div className={current ? "current" : ""} key={step.title}>
                  <span>
                    <Icon name={current ? "clock" : "check"} size={12} />
                  </span>
                  <p>
                    <strong>{step.title}</strong>
                    <small>{step.time}</small>
                  </p>
                </div>
              );
            })}
          </section>
        </aside>
      </div>
    </>
  );
}
