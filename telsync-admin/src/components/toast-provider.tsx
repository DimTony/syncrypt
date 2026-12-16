"use client";

import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import Icon from "@/components/ui/icon";

type ToastType = "success" | "error";
type Notify = (message: string, type?: ToastType) => void;

const ToastContext = createContext<Notify | null>(null);

export function useToast(): Notify {
  const notify = useContext(ToastContext);
  if (!notify) throw new Error("useToast must be used inside <ToastProvider>");
  return notify;
}

/** Lives in the root layout so a toast survives navigation between routes. */
export default function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<{ message: string; type: ToastType } | null>(null);

  const notify = useCallback<Notify>((message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3200);
  }, []);

  return (
    <ToastContext value={notify}>
      {children}
      {toast && (
        <div className={`toast ${toast.type}`}>
          <span>
            <Icon name={toast.type === "success" ? "check" : "x"} size={15} />
          </span>
          <div>
            <strong>{toast.type === "success" ? "Success" : "Action required"}</strong>
            <p>{toast.message}</p>
          </div>
          <button onClick={() => setToast(null)}>
            <Icon name="x" size={15} />
          </button>
        </div>
      )}
    </ToastContext>
  );
}
