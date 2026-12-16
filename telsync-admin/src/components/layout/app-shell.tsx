"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import Brand from "@/components/ui/brand";
import Icon from "@/components/ui/icon";
import { logout } from "@/lib/auth/actions";
import { breadcrumbTitle, isActive, moreItems, navItems, type NavItem } from "@/lib/navigation";

type AppShellProps = { userName: string; children: ReactNode };

export default function AppShell({ userName, children }: AppShellProps) {
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);

  const initials = userName
    .split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  const signOut = () => void logout();

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Brand />
        <nav aria-label="Main navigation">
          <p>Workspace</p>
          {navItems.map((item) => (
            <NavLink key={item.href} item={item} pathname={pathname} />
          ))}
          <p>Management</p>
          {moreItems.map((item) => (
            <NavLink key={item.href} item={item} pathname={pathname} />
          ))}
        </nav>
        <div className="sidebar-profile">
          <div className="avatar">{initials}</div>
          <div>
            <strong>{userName}</strong>
            <span>Super admin</span>
          </div>
          <button onClick={signOut} aria-label="Sign out">
            <Icon name="logout" />
          </button>
        </div>
      </aside>

      <div className="app-body">
        <header className="topbar">
          <div className="mobile-top-brand">
            <Brand />
          </div>
          <span className="breadcrumb">
            Telsync <i>/</i> {breadcrumbTitle(pathname)}
          </span>
          <div className="top-actions">
            <button className="icon-btn" aria-label="Notifications">
              <Icon name="bell" />
              <i />
            </button>
            <div className="avatar">{initials}</div>
          </div>
        </header>
        <main className="content">{children}</main>
      </div>

      <nav className="bottom-nav" aria-label="Mobile navigation">
        {navItems.map((item) => (
          <NavLink key={item.href} item={item} pathname={pathname} short />
        ))}
        <button
          className={moreItems.some((item) => isActive(item.href, pathname)) ? "active" : ""}
          onClick={() => setMoreOpen(true)}
        >
          <Icon name="more" />
          <span>More</span>
        </button>
      </nav>

      {moreOpen && <MoreSheet close={() => setMoreOpen(false)} signOut={signOut} />}
    </div>
  );
}

function NavLink({
  item,
  pathname,
  short = false,
}: {
  item: NavItem;
  pathname: string;
  short?: boolean;
}) {
  const active = isActive(item.href, pathname);
  return (
    <Link
      href={item.href}
      className={active ? "active" : ""}
      aria-current={active ? "page" : undefined}
    >
      <Icon name={item.icon} />
      <span>{short ? (item.shortLabel ?? item.label) : item.label}</span>
      {item.badge && <b>{item.badge}</b>}
    </Link>
  );
}

function MoreSheet({ close, signOut }: { close: () => void; signOut: () => void }) {
  return (
    <div className="sheet-backdrop" onMouseDown={(e) => e.target === e.currentTarget && close()}>
      <div className="more-sheet">
        <div className="sheet-handle" />
        <div className="modal-head">
          <div>
            <p className="eyebrow">MANAGEMENT</p>
            <h2>More tools</h2>
          </div>
          <button onClick={close} aria-label="Close">
            <Icon name="x" />
          </button>
        </div>
        <div className="more-grid">
          {moreItems.map((item) => (
            <Link href={item.href} onClick={close} key={item.href}>
              <span>
                <Icon name={item.icon} />
              </span>
              <strong>{item.label}</strong>
              <Icon name="chevron" size={16} />
            </Link>
          ))}
        </div>
        <button className="mobile-signout" onClick={signOut}>
          <Icon name="logout" />
          Sign out
        </button>
      </div>
    </div>
  );
}
