import type { Metadata } from "next";
import type { ReactNode } from "react";
import { OrderProvider } from "./order-context";

export const metadata: Metadata = { title: "Get started" };

export default function StartLayout({ children }: { children: ReactNode }) {
  return <OrderProvider>{children}</OrderProvider>;
}
