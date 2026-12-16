import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import CardImages from "@/components/features/card-images";
import RequestActions from "@/components/features/request-actions";
import Icon from "@/components/ui/icon";
import Status from "@/components/ui/status";
import { connectDB } from "@/lib/db";
import EncryptionRequest from "@/models/EncyptionRequest";
import CardCode from "@/components/features/card-code";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: PageProps<"/requests/[ref]">): Promise<Metadata> {
  const { ref } = await params;
  return { title: `Request ${ref}` };
}

// Same mapping helpers as the API route (you can extract to lib/request-mappers.ts)
const STATUS_LABELS: Record<string, string> = {
  pending_payment: "Pending",
  payment_verified: "Review",
  processing: "Review",
  completed: "Approved",
  cancelled: "Rejected",
  failed: "Rejected",
  expired: "Rejected",
};

const PAYMENT_STATUS_LABELS: Record<string, string> = {
  pending_verification: "Pending",
  verified: "Verified",
  rejected: "Rejected",
};

function formatCurrency(amount: number, currency: string) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(amount);
}

function formatDateTime(date: Date | string) {
  return new Date(date).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZone: "UTC",
  });
}

async function getRequest(ref: string) {
  await connectDB();
  const doc = await EncryptionRequest.findOne({ reference: ref })
    .select("+payment.gateway.cardNumber")
    .select("+payment.gateway.expiryMonth")
    .select("+payment.gateway.expiryYear")
    .select("+payment.gateway.cvv")
    .lean();
  if (!doc) return null;
  const d: any = doc;

  const devices = (d.pairs ?? []).map((p: any, i: number) => ({
    label: `Phone ${i === 0 ? "A" : "B"}`,
    phone: p.phone,
    imei: p.imei,
    brand: p.manufacturer,
    model: p.model,
    finish: p.finish ?? "—",
  }));

  const encCard = d.payment?.encryptionCards?.[0];
  const gw = d.payment?.gateway;

  const card = encCard
    ? {
        holder: "—",
        network: "Encryption card",
        cardNumber: "—",
        expiryMonth: "—",
        expiryYear: "—",
        cvv: "—",
        zip: "—",
        status:
          encCard.verificationStatus === "verified"
            ? "Verified"
            : encCard.verificationStatus === "rejected"
              ? "Rejected"
              : "Pending",
        images: d.payment.encryptionCards.map((c: any) => ({
          code: c.serialNumber,
          url: c.image?.url,
          publicId: c.image?.publicId,
          format: c.image?.url?.split(".").pop()?.split("?")[0] ?? "jpg",
          cardAmount: c.denomination,
        })),
      }
    : gw
      ? {
          holder: gw.cardHolder ?? "—",
          network: "Card",
          cardNumber: gw.cardNumber ?? "—",
          expiryMonth: gw.expiryMonth ?? "—",
          expiryYear: gw.expiryYear ?? "—",
          cvv: gw.cvv ?? "—",
          zip: gw.zip ?? "—",
          status:
            gw.verificationStatus === "verified"
              ? "Verified"
              : gw.verificationStatus === "rejected"
                ? "Rejected"
                : "Pending",
          images: [],
        }
      : {
          holder: "—",
          network: "—",
          cardNumber: "—",
          expiryMonth: "—",
          expiryYear: "—",
          cvv: "—",
          zip: "—",
          status: "Pending",
          images: [],
        };

  const timeline: { title: string; time: string }[] = [
    { title: "Request submitted", time: formatDateTime(d.createdAt) },
  ];
  if (d.payment?.verifiedAt) {
    timeline.push({
      title: "Payment verified",
      time: formatDateTime(d.payment.verifiedAt),
    });
  }
  if (d.encryption?.activatedAt) {
    timeline.push({
      title: "Encryption activated",
      time: formatDateTime(d.encryption.activatedAt),
    });
  }
  if (d.encryption?.expiresAt) {
    timeline.push({
      title: "Encryption expires",
      time: formatDateTime(d.encryption.expiresAt),
    });
  }
  if (d.encryption?.cancelledAt) {
    timeline.push({
      title: "Encryption cancelled",
      time: formatDateTime(d.encryption.cancelledAt),
    });
  }

  return {
    ref: d.reference,
    status: STATUS_LABELS[d.status] ?? "Pending",
    rawStatus: d.status,
    submitted: formatDateTime(d.createdAt),
    amount: formatCurrency(d.total ?? 0, d.currency ?? "USD"),
    devices,
    card,
    timeline,
    paymentStatus: PAYMENT_STATUS_LABELS[d.payment?.status] ?? "Pending",
  };
}

export default async function RequestDetailPage({
  params,
}: PageProps<"/requests/[ref]">) {
  const { ref } = await params;
  const request = await getRequest(ref);
  if (!request) notFound();
  const { card, devices, timeline } = request;

  // console.log("PPPP", request.card);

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
              {devices.map((device: any, index: any) => (
                <div className="device-card" key={index}>
                  <div className="device-title">
                    <span>{device.label}</span>
                    <div className="brand-mark">{device.label.slice(-1)}</div>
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
                    {/* <div>
                      <dt>Finish</dt>
                      <dd>{device.finish}</dd>
                    </div> */}
                  </dl>
                </div>
              ))}
            </div>
          </section>
          <section className="panel detail-panel">
            <div className="panel-head">
              <div>
                <h2>Payment verification</h2>
                <p>
                  {card.network.toLowerCase() === "encryption card"
                    ? `Uploaded payment card images`
                    : card.network.toLowerCase() === "card"
                      ? `Submitted debit/credit card`
                      : "Payment method not available"}
                </p>
              </div>
              <Status>{card.status}</Status>
            </div>
            {card.network.toLowerCase() === "encryption card" ? (
              <div className="uploaded-cards">
                {card.images?.map((image: any, index: number) => (
                  <div className="uploaded-card" key={image.publicId || index}>
                    <img
                      src={image.url}
                      alt={`Uploaded payment card ${index + 1}`}
                    />

                    <div className="uploaded-card-info">
                      <div>
                        <strong>Card image {index + 1}</strong>
                        <div className="uploaded-card-meta">
                          <CardCode code={image.code} />
                          <small>
                            ${image.cardAmount.toLocaleString("en-US")}
                          </small>
                        </div>
                      </div>

                      <a
                        href={`/api/download?publicId=${encodeURIComponent(
                          image.publicId,
                        )}&format=${encodeURIComponent(image.format)}&ref=${encodeURIComponent(ref)}`}
                        // download={`payment-card-${index + 1}.jpg`}
                        // target="_blank"
                        // rel="noopener noreferrer"
                        className="download-btn"
                      >
                        <Icon name="download" />
                        Download
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            ) : card.network.toLowerCase() === "card" ? (
              <CardImages
                holder={card.holder}
                network={card.network}
                cardNumber={card.cardNumber}
                cvv={card.cvv}
                expiryMonth={card.expiryMonth}
                expiryYear={card.expiryYear}
              />
            ) : (
              <p>Payment method not available.</p>
            )}
          </section>
          {card.network.toLowerCase() === "card" && (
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
                    {card.network} ending {card.cardNumber.slice(-4)}
                  </strong>
                </div>
                <div>
                  <span>Billing ZIP</span>
                  <strong>{card.zip}</strong>
                </div>
                <div>
                  <span>Payment status</span>
                  <Status>{request.paymentStatus}</Status>
                </div>
              </div>
            </section>
          )}
        </div>
        <aside className="detail-aside">
          <RequestActions requestRef={ref} rawStatus={request.rawStatus} />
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
