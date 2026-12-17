import { IconName } from "@/components/ui/icon";

export type DashboardStat = {
  label: string;
  value: string;
  delta: string;
  icon: IconName;
  tone: string;
};

export type IdentifiedDevice = {
  phone: string;
  tac: string;
  imei: string;
  manufacturer: string;
  model: string;
  price: number;
  currency: string;
};