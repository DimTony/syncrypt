import type { Metadata } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import ToastProvider from "@/components/toast-provider";
import "./globals.css";

const dmSans = localFont({
  src: "./fonts/dm-sans-latin.woff2",
  weight: "100 1000",
  variable: "--font-dm-sans",
});
const manrope = localFont({
  src: "./fonts/manrope-latin.woff2",
  weight: "200 800",
  variable: "--font-manrope",
});

export const metadata: Metadata = {
  title: { default: "Telsyncrypt Admin", template: "%s · Telsyncrypt Admin" },
  description:
    "Manage SMS encryption requests, phone pair activations, transactions, device pricing, and platform settings from a streamlined admin dashboard.",
  robots: { index: false },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${dmSans.variable} ${manrope.variable}`}>
      <body>
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
