import type { Metadata } from "next";
import type { ReactNode } from "react";
import { site } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: site.name, template: `%s · ${site.name}` },
  description: site.description,
  icons: {
    icon: "/favicon.svg",
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      {/* <body className="min-h-full flex flex-col">{children}</body> */}
      <body>
        <main className="mx-auto min-h-screen max-w-[440px] overflow-hidden bg-ink shadow-[0_0_80px_rgba(0,0,0,.4)]">
          {children}
        </main>
      </body>
    </html>
  );
}
