import { IconName } from "@/components/ui/icon";

export type DashboardStat = {
  label: string;
  value: string;
  delta: string;
  icon: IconName;
  tone: string;
};
