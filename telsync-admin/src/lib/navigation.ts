import type { IconName } from "@/components/ui/icon";

export type NavItem = {
  href: string;
  label: string;
  shortLabel?: string;
  icon: IconName;
  badge?: string;
};

export const navItems: NavItem[] = [
  { href: "/", label: "Overview", icon: "grid" },
  { href: "/requests", label: "Requests", icon: "inbox", badge: "18" },
  { href: "/pairs", label: "Encrypted Pairs", shortLabel: "Pairs", icon: "link" },
  { href: "/transactions", label: "Transactions", icon: "card" },
];

export const moreItems: NavItem[] = [
  { href: "/devices", label: "Device Database", icon: "database" },
  { href: "/pricing", label: "Device Pricing", icon: "tag" },
  { href: "/manual", label: "Manual Encryption", icon: "shield" },
  { href: "/logs", label: "Activity Logs", icon: "activity" },
  { href: "/settings", label: "Settings", icon: "settings" },
];

/** True for the item's own page and anything nested below it. */
export function isActive(href: string, pathname: string) {
  return pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));
}

export function breadcrumbTitle(pathname: string) {
  if (pathname.startsWith("/requests/")) return "Request details";
  return [...navItems, ...moreItems].find((item) => item.href === pathname)?.label ?? "Not found";
}
