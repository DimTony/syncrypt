"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui";
import { Icon } from "@/components/icon";

export default function SupportPage() {
  const router = useRouter();

  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const [ticketId, setTicketId] = useState("");

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/support", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to submit support request.");
      }

      setTicketId(data.ticketId);
      setSuccess(true);
      setForm({
        name: "",
        email: "",
        subject: "",
        message: "",
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-ink px-5 py-16">
        <div className="mx-auto max-w-md">
          <div className="rounded-[24px] border border-lime/20 bg-lime/10 p-6 text-center">
            <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-lime/10 text-lime">
              <Icon name="check" size={30} />
            </div>

            <h1 className="mt-5 text-xl font-medium text-white">
              Message received!
            </h1>

            <p className="mt-3 text-sm leading-6 text-muted">
              Your support request has been successfully submitted. Our team
              will review your message and get back to you as soon as possible.
            </p>

            <div className="mt-5 rounded-xl border border-line bg-panel p-4">
              <p className="text-[10px] uppercase tracking-wider text-muted">
                Your ticket reference
              </p>

              <p className="mt-2 break-all text-sm font-medium text-white">
                {ticketId}
              </p>
            </div>

            <div className="mt-6">
              <Button onClick={() => router.push("/")}>
                Back to home <Icon name="arrow" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ink px-5 py-12">
      <div className="mx-auto max-w-lg">
        {/* Header */}
        <button
          type="button"
          onClick={() => router.back()}
          className="mb-8 flex items-center gap-2 text-xs text-muted transition hover:text-white"
        >
          <Icon name="back" />
          Go back
        </button>

        <div className="mb-8">
          <div className="mb-5 grid h-14 w-14 place-items-center rounded-2xl border border-line bg-panel text-white">
            <Icon name="help" size={26} />
          </div>

          <p className="text-[10px] font-semibold uppercase tracking-[.15em] text-lime">
            We're here to help
          </p>

          <h1 className="mt-2 text-3xl font-medium tracking-tight text-white">
            Contact Support
          </h1>

          <p className="mt-3 text-sm leading-6 text-muted">
            Have a question or experiencing an issue with your encryption
            request? Send us a message and our support team will get back to
            you.
          </p>
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-[24px] border border-line bg-panel p-5"
        >
          <div>
            <label
              htmlFor="name"
              className="mb-2 block text-xs font-medium text-white"
            >
              Full name
            </label>

            <input
              id="name"
              name="name"
              type="text"
              required
              maxLength={100}
              value={form.name}
              onChange={handleChange}
              placeholder="Enter your name"
              className="w-full rounded-xl border border-line bg-ink px-4 py-3 text-sm text-white outline-none transition placeholder:text-muted focus:border-lime"
            />
          </div>

          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-xs font-medium text-white"
            >
              Email address
            </label>

            <input
              id="email"
              name="email"
              type="email"
              required
              maxLength={254}
              value={form.email}
              onChange={handleChange}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-line bg-ink px-4 py-3 text-sm text-white outline-none transition placeholder:text-muted focus:border-lime"
            />
          </div>

          <div>
            <label
              htmlFor="subject"
              className="mb-2 block text-xs font-medium text-white"
            >
              Subject
            </label>

            <select
              id="subject"
              name="subject"
              required
              value={form.subject}
              onChange={handleChange}
              className="w-full rounded-xl border border-line bg-ink px-4 py-3 text-sm text-white outline-none transition focus:border-lime"
            >
              <option value="" disabled>
                Select a subject
              </option>
              <option value="Payment Issue">Payment Issue</option>
              <option value="Encryption Setup">Encryption Setup</option>
              <option value="Request Status">Request Status</option>
              <option value="Technical Issue">Technical Issue</option>
              <option value="Account Issue">Account Issue</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="message"
              className="mb-2 block text-xs font-medium text-white"
            >
              How can we help?
            </label>

            <textarea
              id="message"
              name="message"
              required
              minLength={10}
              maxLength={5000}
              rows={6}
              value={form.message}
              onChange={handleChange}
              placeholder="Describe your issue in detail..."
              className="w-full resize-none rounded-xl border border-line bg-ink px-4 py-3 text-sm leading-6 text-white outline-none transition placeholder:text-muted focus:border-lime"
            />

            <p className="mt-2 text-right text-[10px] text-muted">
              {form.message.length}/5000
            </p>
          </div>

          {error && (
            <div className="rounded-xl border border-red-400/20 bg-red-400/10 p-3 text-xs leading-5 text-red-300">
              {error}
            </div>
          )}

          <Button type="submit" disabled={loading}>
            {loading ? (
              <>
                Sending message... <Icon name="loader" />
              </>
            ) : (
              <>
                Send message <Icon name="arrow" />
              </>
            )}
          </Button>
        </form>

        {/* Additional information */}
        <div className="mt-5 rounded-2xl border border-line bg-panel p-4">
          <div className="flex items-start gap-3">
            <Icon name="lock" size={18} />

            <div>
              <p className="text-xs font-medium text-white">
                Your information is protected
              </p>

              <p className="mt-1 text-[11px] leading-5 text-muted">
                Your support message is securely stored and only shared with our
                support team for assistance.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
