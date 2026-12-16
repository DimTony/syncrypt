"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import type { PlanId } from "@/lib/site";
import { IdentifiedDevice, Pair, PaymentMethod } from "@/lib/types";

type Order = {
  name: string;
  email: string;
  pairs: [Pair, Pair] | null;
  devices: IdentifiedDevice[];
  total: number;
  currency: string;
  planId: PlanId | null;
  method: PaymentMethod | null;
};
type OrderContextValue = {
  order: Order;
  update: (patch: Partial<Order>) => void;
};

const OrderContext = createContext<OrderContextValue | null>(null);

/** Holds the form in memory across the /start steps. Nothing is persisted. */
export function OrderProvider({ children }: { children: ReactNode }) {
  const [order, setOrder] = useState<Order>({
    name: "",
    email: "",
    pairs: null,
    devices: [],
    total: 0,
    currency: "",
    planId: null,
    method: null,
  });
  const update = (patch: Partial<Order>) =>
    setOrder((o) => ({ ...o, ...patch }));
  return <OrderContext value={{ order, update }}>{children}</OrderContext>;
}

export function useOrder() {
  const value = useContext(OrderContext);
  if (!value) throw new Error("useOrder must be used inside OrderProvider");
  return value;
}
