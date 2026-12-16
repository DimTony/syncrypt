import Link from "next/link";
import type { ReactNode } from "react";
import Icon, { type IconName } from "@/components/ui/icon";

export type Variant = "primary" | "secondary" | "danger" | "ghost";

type ButtonProps = {
  children: ReactNode;
  variant?: Variant;
  icon?: IconName;
  onClick?: () => void;
  type?: "button" | "submit";
  disabled?: boolean;
};

export default function Button({
  children,
  variant = "primary",
  icon,
  onClick,
  type = "button",
  disabled = false,
}: ButtonProps) {
  return (
    <button type={type} className={`btn btn-${variant}`} onClick={onClick} disabled={disabled}>
      {icon && <Icon name={icon} size={16} />}
      {children}
    </button>
  );
}

type ButtonLinkProps = { children: ReactNode; href: string; variant?: Variant; icon?: IconName };

export function ButtonLink({ children, href, variant = "primary", icon }: ButtonLinkProps) {
  return (
    <Link href={href} className={`btn btn-${variant}`}>
      {icon && <Icon name={icon} size={16} />}
      {children}
    </Link>
  );
}
