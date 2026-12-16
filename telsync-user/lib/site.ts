// All product copy and prices live here. Everything in [brackets] is a
// placeholder: replace it with accurate statements about your real product.

export const site = {
  name: "Telsyncrypt",
  description: "Private SMS infrastructure for the conversations that matter.",
  badge: "Private Communication, Simplified.",
  headline: {
    before: "Messages meant",
    middle: "for ",
    accent: "two.",
    after: " Only.",
  },
  intro:
    "End-to-end SMS encryption between two phone numbers and their devices. No account. No login. No compromise.",
  highlights: ["No registration", "AES-256", "International converage"],
};

export const steps = [
  {
    title: "Add both devices",
    text: "Enter each phone number and device IMEI. No names or profiles needed.",
    icon: "device",
  },
  {
    title: "Verify & pay",
    text: "We identify compatibility and show one clear, combined price.",
    icon: "card",
  },
  {
    title: "Get started",
    text: "Your secure device-to-device channel activates after verification.",
    icon: "lock",
  },
] as const;

export const features = [
  {
    title: "Zero accounts",
    text: "Nothing to remember—or expose.",
    icon: "shield",
  },
  {
    title: "True E2EE",
    text: "Only paired devices hold the keys.",
    icon: "lock",
  },
  {
    title: "Fast activation",
    text: "Secure in as little as 15 minutes.",
    icon: "spark",
  },
  {
    title: "Always verifiable",
    text: "Check your link status at any time.",
    icon: "check",
  },
] as const;

export const faqs = [
  {
    q: "Do I need to create an account?",
    a: "No. Telsyncrypt is accountless by design. We only use the device details needed to establish and verify your encrypted link.",
  },
  {
    q: "What is an IMEI?",
    a: "An IMEI is your device's unique 15-digit identifier. Dial *#06# on most phones to find it.",
  },
  {
    q: "How long does setup take?",
    a: "Most encryption requests are processed within 15–30 minutes after payment verification.",
  },
  {
    q: "Can I encrypt any US number?",
    a: "Telsyncrypt supports active US mobile numbers and compatible iOS and Android devices.",
  },
];

// Amounts are in cents. The server reads prices from here, never from the browser.
export const plans = [
  {
    id: "basic",
    name: "[Basic option]",
    description: "[What is included.]",
    amount: 4900,
  },
  {
    id: "plus",
    name: "[Plus option]",
    description: "[What is included.]",
    amount: 5900,
  },
] as const;

export type Plan = (typeof plans)[number];
export type PlanId = Plan["id"];
export type PaymentMethod = "cards" | "credit";

export const findPlan = (id: string): Plan | undefined =>
  plans.find((p) => p.id === id);

export const formatMoney = (cents: number, currency = "usd") =>
  new Intl.NumberFormat("en-US", { style: "currency", currency }).format(
    cents / 100,
  );

export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
