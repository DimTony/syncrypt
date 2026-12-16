export const requests = [
  {
    ref: "TS-24981",
    a: "(415) 836-9012",
    b: "(202) 555-0198",
    devices: "iPhone 15 Pro  →  Galaxy S24 Ultra",
    method: "Visa •••• 4821",
    amount: "$249.00",
    status: "Pending",
    time: "12 min ago",
  },
  {
    ref: "TS-24980",
    a: "(646) 555-0147",
    b: "(310) 555-0124",
    devices: "Pixel 9 Pro  →  iPhone 14",
    method: "Mastercard •••• 9014",
    amount: "$219.00",
    status: "Review",
    time: "38 min ago",
  },
  {
    ref: "TS-24979",
    a: "(512) 555-0177",
    b: "(917) 555-0163",
    devices: "Galaxy Z Fold6  →  Pixel 8",
    method: "Visa •••• 7710",
    amount: "$269.00",
    status: "Approved",
    time: "2 hr ago",
  },
  {
    ref: "TS-24978",
    a: "(305) 555-0189",
    b: "(213) 555-0115",
    devices: "iPhone 15  →  iPhone 15 Pro",
    method: "Amex •••• 3002",
    amount: "$239.00",
    status: "Rejected",
    time: "4 hr ago",
  },
];

export type RequestDetail = {
  status: string;
  submitted: string;
  amount: string;
  devices: {
    label: string;
    phone: string;
    imei: string;
    brand: string;
    model: string;
    finish: string;
  }[];
  card: { holder: string; network: string; last4: string; zip: string; status: string };
  /** The last entry is rendered as the current step. */
  timeline: { title: string; time: string }[];
};

const SAMPLE_REF = "TS-24981";

const requestDetails: Record<string, RequestDetail> = {
  [SAMPLE_REF]: {
    status: "Pending",
    submitted: "June 18, 2025 at 10:30 AM",
    amount: "$249.00",
    devices: [
      {
        label: "Phone A",
        phone: "(415) 836-9012",
        imei: "35 917154 102847 6",
        brand: "Apple",
        model: "iPhone 15 Pro",
        finish: "Natural Titanium",
      },
      {
        label: "Phone B",
        phone: "(202) 555-0198",
        imei: "35 091357 228410 2",
        brand: "Samsung",
        model: "Galaxy S24 Ultra",
        finish: "Titanium Gray",
      },
    ],
    card: { holder: "Olivia Martin", network: "Visa", last4: "4821", zip: "94107", status: "Paid" },
    timeline: [
      { title: "Request submitted", time: "Jun 18 · 10:30 AM" },
      { title: "Payment authorized", time: "Jun 18 · 10:31 AM" },
      { title: "Card images verified", time: "Jun 18 · 10:34 AM" },
      { title: "Awaiting admin review", time: "Current status" },
    ],
  },
};

export const getRequestDetail = (ref: string): RequestDetail | undefined =>
  Object.hasOwn(requestDetails, ref) ? requestDetails[ref] : undefined;

/**
 * The prototype only has detail data for one request, so every card opens it.
 * Cards link to their own page as soon as `requestDetails` has an entry for them.
 */
export const requestHref = (ref: string) =>
  `/requests/${Object.hasOwn(requestDetails, ref) ? ref : SAMPLE_REF}`;
