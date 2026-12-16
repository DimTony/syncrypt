"use client";

import { useState } from "react";
import { Icon } from "./icon";

export function CopyReference({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
    } catch {
      // Clipboard blocked: the reference stays visible to select by hand.
    }
  };
  return (
    <button
      type="button"
      onClick={copy}
      aria-label={copied ? "Reference copied" : "Copy reference"}
      className="mt-2 flex w-full items-center justify-between gap-3 text-left text-sm font-medium text-white"
    >
      <span className="min-w-0 break-all">{value}</span>
      <span className="shrink-0 text-lime">
        <Icon name={copied ? "check" : "copy"} size={18} />
      </span>
    </button>
  );
}
