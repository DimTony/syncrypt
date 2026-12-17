"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Icon } from "./icon";
import { Brand } from "./ui";

const links = [
  { label: "Home", href: "/" },
  { label: "Encrypt a line", href: "/start" },
  { label: "Check status", href: "/status" },
  { label: "Contact support", href: "/support" },
];

const iconButton =
  "grid h-10 w-10 place-items-center rounded-xl border border-line bg-white/[.03] text-white";

export function Topbar() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <header className="flex h-[76px] items-center justify-between px-5">
        <Brand />
        <button
          type="button"
          onClick={() => setOpen(true)}
          className={iconButton}
          aria-label="Open menu"
          aria-expanded={open}
        >
          <Icon name="menu" />
        </button>
      </header>
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className="fixed inset-0 z-50 mx-auto max-w-[440px] bg-ink/95 p-5 backdrop-blur-xl"
        >
          <div className="flex items-center justify-between">
            <Brand />
            <button
              type="button"
              autoFocus
              onClick={close}
              className={iconButton}
              aria-label="Close menu"
            >
              <Icon name="x" />
            </button>
          </div>
          <nav className="mt-16 space-y-2">
            {links.map(({ label, href }, i) => (
              <Link
                key={href}
                href={href}
                onClick={close}
                className="flex w-full items-center justify-between border-b border-line py-5 text-2xl font-medium tracking-tight text-white"
              >
                <span>
                  <span className="mr-4 text-xs text-lime">0{i + 1}</span>
                  {label}
                </span>
                <Icon name="arrow" />
              </Link>
            ))}
          </nav>
        </div>
      )}
    </>
  );
}
