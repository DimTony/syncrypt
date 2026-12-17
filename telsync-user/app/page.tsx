"use client";

import Link from "next/link";
import { Faq } from "@/components/faq";
import { HeroVisual } from "@/components/hero-visual";
import { Icon } from "@/components/icon";
import { Topbar } from "@/components/topbar";
import { Brand, ButtonLink, Eyebrow } from "@/components/ui";
import { faqs, features, site, steps } from "@/lib/site";
import { useIsMobile } from "@/hooks/useIsMobile";
import { useEffect, useRef, useState } from "react";
import { CheckEncryptionResponse, EncryptionStatus, GeoInfo, IpInfo } from "@/lib/types";
import axios from "axios";
import { useToaster } from "@/components/toaster";
import MobileWarning from "@/components/mobile-warning";

export default function HomePage() {
  const [ipInfo, setIpInfo] = useState<IpInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [isEncrypted, setIsEncrypted] = useState(false);
  const [encryptionStatus, setEncryptionStatus] =
    useState<EncryptionStatus>("pending");
  const initialized = useRef(false);
  const isMobile = useIsMobile();
  const { toast, toaster } = useToaster();


  useEffect(() => {
    if (!isMobile || initialized.current) return;
    initialized.current = true;

    const initializeApp = async () => {
      try {
        // ALWAYS record the visit, including app version 2
        await axios
          .post("/api/record-visit")
          .catch((error) => console.error("Failed to record visit:", error));

        // Version 2 bypasses encryption verification
        if (process.env.NEXT_PUBLIC_APP_VERSION === "2") {
          setIsEncrypted(true);
          setEncryptionStatus("verified");
          return;
        }

        // // The server resolves the IP itself; geo lookup runs in parallel for display.
        // const [encryptionResult, geoResult] = await Promise.allSettled([
        //   axios.get<CheckEncryptionResponse>("/api/check-encryption"),
        //   axios.get<GeoInfo>("https://ipwho.is/"),
        // ]);

        // if (geoResult.status === "fulfilled" && geoResult.value.data?.ip) {
        //   setIpInfo(geoResult.value.data);
        // } else if (geoResult.status === "rejected") {
        //   console.warn("Location lookup failed:", geoResult.reason);
        // }

        // if (encryptionResult.status === "fulfilled") {
        //   const data = encryptionResult.value.data;
        //   setIsEncrypted(data.encrypted);
        //   if (data.encryptionStatus) setEncryptionStatus(data.encryptionStatus);

        //   // Fall back to the server-seen IP if the geo lookup failed
        //   if (data.ip) {
        //     setIpInfo((prev) => prev ?? { ip: data.ip as string });
        //   }
        // } else {
        //   console.error("Encryption check failed:", encryptionResult.reason);
        //   setIsEncrypted(false);
        //   toast({
        //     title: "Encryption Check Failed",
        //     description: "Could not verify if your connection is encrypted",
        //     type: "warning",
        //   });
        // }
      } catch (error) {
        console.error("App initialization failed:", error);
      } finally {
        setLoading(false);
      }
    };

    initializeApp();
  }, [isMobile, toast]);

    if (isMobile === undefined) return null;

  // Hide Landing on desktop
  if (!isMobile) return <MobileWarning />;

  return (
    <>
      <Topbar />
      <section className="px-5 pb-9 pt-5">
        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-lime/20 bg-lime/[.06] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[.15em] text-lime">
          <span className="h-1.5 w-1.5 rounded-full bg-lime" />
          {site.badge}
        </div>
        <h1 className="max-w-[390px] text-[46px] font-medium leading-[.96] tracking-[-.055em] text-white">
          {site.headline.before}
          <br />
          {site.headline.middle}
          <span className="text-lime">{site.headline.accent}</span>
          {site.headline.after}
        </h1>
        <p className="mt-5 max-w-[350px] text-[15px] leading-6 text-muted">{site.intro}</p>
        <HeroVisual />
        <div className="space-y-3">
          <ButtonLink href="/start">
            Secure now <Icon name="arrow" />
          </ButtonLink>
          <ButtonLink href="/status" variant="secondary">
            Check status
          </ButtonLink>
        </div>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[10px] uppercase tracking-[.1em] text-muted">
          {site.highlights.map((h) => (
            <span key={h} className="flex items-center gap-1.5">
              <Icon name="check" size={13} /> {h}
            </span>
          ))}
        </div>
      </section>

      <section className="border-y border-line bg-panel/50 px-5 py-16">
        <Eyebrow n="01" text="How it works" />
        <h2 className="section-title">Private in three simple steps.</h2>
        <div className="mt-9 space-y-3">
          {steps.map(({ title, text, icon }, i) => (
            <div key={title} className="relative rounded-[22px] border border-line bg-ink p-5">
              <span className="absolute right-5 top-5 text-[10px] tracking-[.15em] text-white/25">
                0{i + 1}
              </span>
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-lime/10 text-lime">
                <Icon name={icon} size={19} />
              </span>
              <h3 className="mt-5 text-[17px] font-medium text-white">{title}</h3>
              <p className="mt-2 text-[13px] leading-5 text-muted">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="px-5 py-16">
        <Eyebrow n="02" text={`Why ${site.name}`} />
        <h2 className="section-title">Security without the friction.</h2>
        <div className="mt-7 grid grid-cols-2 gap-3">
          {features.map(({ title, text, icon }) => (
            <div
              key={title}
              className="min-h-[165px] rounded-[22px] border border-line bg-panel p-4"
            >
              <span className="grid h-9 w-9 place-items-center rounded-xl border border-lime/15 bg-lime/[.06] text-lime">
                <Icon name={icon} size={17} />
              </span>
              <h3 className="mt-7 text-[15px] font-medium text-white">{title}</h3>
              <p className="mt-1.5 text-xs leading-[18px] text-muted">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-t border-line bg-panel/50 px-5 py-16">
        <Eyebrow n="03" text="Questions" />
        <h2 className="section-title">Good to know.</h2>
        <Faq items={faqs} />
      </section>

      <footer className="px-5 pb-8 pt-12">
        <Brand />
        <p className="mt-4 max-w-[280px] text-xs leading-5 text-muted">{site.description}</p>
        <div className="mt-10 flex gap-5 border-b border-line pb-8 text-xs text-white/70">
          <Link href="/start">Encrypt</Link>
          <Link href="/status">Status</Link>
          {/* <Link href="/status">Privacy</Link> */}
          <Link href="/support">Support</Link>
        </div>
        <p className="mt-6 text-[10px] text-muted">
          © {new Date().getFullYear()} {site.name}
        </p>
      </footer>

      {toaster}
    </>
  );
}
