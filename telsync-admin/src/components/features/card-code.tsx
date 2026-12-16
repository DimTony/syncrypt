
"use client";

import { useState } from "react";
import Icon from "@/components/ui/icon";

interface CardCodeProps {
  code: string;
}

export default function CardCode({ code }: CardCodeProps) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="card-code">
      <small>{visible ? code : "••••••••"}</small>

      <button
        type="button"
        onClick={() => setVisible((prev) => !prev)}
        aria-label={visible ? "Hide card code" : "Show card code"}
        title={visible ? "Hide code" : "Show code"}
      >
        <Icon name={visible ? "eye-off" : "eye"} size={15} />
      </button>
    </div>
  );
}
