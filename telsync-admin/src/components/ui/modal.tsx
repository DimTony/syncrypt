"use client";

import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { createPortal } from "react-dom";
import Icon from "@/components/ui/icon";

type ModalProps = {
  title: string;
  close: () => void;
  children: ReactNode;
};

export default function Modal({ title, close, children }: ModalProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return createPortal(
    <div
      className="modal-backdrop"
      role="presentation"
      onMouseDown={(e) => e.target === e.currentTarget && close()}
    >
      <div className="modal" role="dialog" aria-modal="true" aria-label={title}>
        <div className="modal-head">
          <h2>{title}</h2>

          <button onClick={close} aria-label="Close">
            <Icon name="x" />
          </button>
        </div>

        {children}
      </div>
    </div>,
    document.body,
  );
}
