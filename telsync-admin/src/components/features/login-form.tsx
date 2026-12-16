"use client";

import { useRouter } from "next/navigation";
import { useState, type SubmitEvent } from "react";
import { useToast } from "@/components/toast-provider";
import Button from "@/components/ui/button";
import Icon from "@/components/ui/icon";
import { login } from "@/lib/auth/actions";

export default function LoginForm() {
  const notify = useToast();
  const router = useRouter();
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);

  const submit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    setLoading(true);
    try {
      const { error } = await login(formData);
      if (!error) {
        router.replace("/");
        notify("Secure session established");
        return;
      }
      notify(error, "error");
    } catch {
      notify("Sign-in is unavailable right now. Please try again.", "error");
    }
    setLoading(false);
  };

  return (
    <form onSubmit={submit}>
      <label>
        Email address
        <div className="input-icon">
          <Icon name="mail" />
          <input
            type="email"
            name="email"
            autoComplete="username"
            placeholder="admin@Telsyncrypt.com"
            required
          />
        </div>
      </label>
      <label>
        Password
        <div className="input-icon">
          <Icon name="lock" />
          <input
            type={show ? "text" : "password"}
            name="password"
            autoComplete="current-password"
            placeholder="Enter your password"
            required
          />
          <button
            type="button"
            onClick={() => setShow(!show)}
            aria-label={show ? "Hide password" : "Show password"}
          >
            <Icon name="eye" />
          </button>
        </div>
      </label>
      <label>
        Authenticator code
        <div className="input-icon">
          <Icon name="shield" />
          <input
            name="code"
            inputMode="numeric"
            autoComplete="one-time-code"
            placeholder="6-digit code"
            pattern="[0-9 ]{6,7}"
            required
          />
        </div>
      </label>
      <div className="login-options">
        <label className="check-row">
          <input type="checkbox" name="remember" />
          Remember me
        </label>
        <button type="button">Forgot password?</button>
      </div>
      <Button type="submit" disabled={loading}>
        {loading ? "Securing session…" : "Secure login"}
      </Button>
    </form>
  );
}
