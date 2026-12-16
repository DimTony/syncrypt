import type { Metadata } from "next";
import LoginForm from "@/components/features/login-form";
import Brand from "@/components/ui/brand";
import Icon from "@/components/ui/icon";
import { getAdmin } from "@/lib/auth/session";
import { redirect } from "next/navigation";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage() {
  if (await getAdmin()) redirect("/");
  return (
    <main className="login-page">
      <section className="login-brand">
        <div className="brand-lock">
          <Icon name="shield" size={36} />
        </div>
        <div className="login-brand-copy">
          <span>TELSYNCRYPT / SECURE NETWORK</span>
          <h1>Encryption without compromise.</h1>
          <p>
            Manage every request, device and encrypted connection from one
            secure command center.
          </p>
        </div>
        <div className="network-visual">
          <i />
          <i />
          <i />
          <span />
          <span />
          <span />
        </div>
        <small>Protected with 256-bit end-to-end encryption</small>
      </section>
      <section className="login-form-wrap">
        <div className="login-form">
          <div className="mobile-brand">
            <Brand />
          </div>
          <p className="eyebrow">ADMINISTRATOR PORTAL</p>
          <h2>Welcome back</h2>
          <p>Sign in to continue to your secure workspace.</p>
          <LoginForm />
          <small className="login-help">
            Need access? Contact your Telsyncrypt administrator.
          </small>
        </div>
      </section>
    </main>
  );
}
