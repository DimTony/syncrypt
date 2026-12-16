"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useEffect } from "react";
import { Icon } from "@/components/icon";
import { Button, FlowHeader } from "@/components/ui";
import { formatMoney, plans } from "@/lib/site";
import { useOrder } from "../order-context";
import { DeviceCard } from "@/components/device-card";

export default function IdentifyPage() {
  const router = useRouter();
  const { order, update } = useOrder();

  // A refresh clears the form, so send the visitor back to step 1.
  useEffect(() => {
    if (!order.email) router.replace("/start");
  }, [order.email, router]);

  useEffect(() => {
    if (!order.devices?.length) {
      router.replace("/start/devices");
    }
  }, [order.devices, router]);

  if (!order.devices?.length) return null;

  return (
    <>
      <FlowHeader
        title="Devices identified."
        subtitle="Both devices are compatible with Telsyncrypt encrypted messaging."
        step={3}
        backHref="/start/devices"
      />
      <div className="space-y-3 px-5 pb-10">
        {/* <DeviceCard
          name="Apple iPhone 15 Pro"
          model="Apple"
          price={59}
          tag="Device 1"
        />
        <DeviceCard
          name="Samsung Galaxy S24"
          model="Samsung"
          price={49}
          tag="Device 2"
        /> */}
        {order.devices.map((device, index) => (
          <DeviceCard
            key={device.tac}
            name={device.model}
            model={device.manufacturer}
            price={device.price}
            tag={`Device ${index + 1}`}
          />
        ))}
        <div className="rounded-[22px] border border-lime/20 bg-lime/[.06] p-5">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-[10px] uppercase tracking-[.14em] text-lime">
                Combined total
              </p>
              <p className="mt-2 text-xs text-muted">Two-device encryption</p>
            </div>
            <p className="text-[29px] font-medium tracking-tight text-white">
              {formatMoney(order.total)}
            </p>
          </div>
          <div className="mt-4 border-t border-lime/10 pt-3 text-[10px] text-muted">
            One-time payment
          </div>
        </div>
        <Button onClick={() => router.push("/start/payment")}>
          Choose Payment <Icon name="arrow" />
        </Button>
        <Button variant="ghost" onClick={() => router.push("/start/devices")}>
          Edit device details
        </Button>
      </div>
    </>
  );
}
