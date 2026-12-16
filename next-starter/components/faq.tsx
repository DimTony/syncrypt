"use client";

import { useState } from "react";
import { Icon } from "./icon";

export function Faq({ items }: { items: { q: string; a: string }[] }) {
  const [openIndex, setOpenIndex] = useState(0);
  return (
    <div className="mt-7">
      {items.map(({ q, a }, i) => {
        const open = openIndex === i;
        return (
          <div key={q} className="border-b border-line">
            <button
              type="button"
              aria-expanded={open}
              onClick={() => setOpenIndex(open ? -1 : i)}
              className="flex w-full items-center justify-between gap-4 py-5 text-left text-[14px] font-medium text-white"
            >
              {q}
              <span className={`shrink-0 text-lime transition ${open ? "rotate-45" : ""}`}>
                <Icon name="plus" size={18} />
              </span>
            </button>
            {open && <p className="pb-5 pr-8 text-[13px] leading-5 text-muted">{a}</p>}
          </div>
        );
      })}
    </div>
  );
}
