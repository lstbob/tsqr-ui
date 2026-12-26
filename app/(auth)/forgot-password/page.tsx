"use client";

import Link from "next/link";
import { useState } from "react";
import { readApiError } from "@lib/api-error";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sentTo, setSentTo] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      if (res.ok) {
        setSentTo(email);
      } else {
        setError(await readApiError(res, "Could not send the email. Please try again."));
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  if (sentTo) {
    return (
      <div className="rounded-xl border border-ui-700 bg-ui-900 p-8 shadow-sm shadow-black/20">
        <h1 className="text-2xl font-bold text-ui-50">Check your email</h1>
        <p role="status" className="mt-2 text-sm text-ui-200">
          If {sentTo} has an account, we sent it a link to set a new password. The link works for one hour.
        </p>
        <p className="mt-6 text-center text-sm text-ui-200">
          <Link href="/login" className="font-medium text-ui-300 hover:underline">Back to sign in</Link>
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-ui-700 bg-ui-900 p-8 shadow-sm shadow-black/20">
      <h1 className="text-2xl font-bold text-ui-50">Forgot your password?</h1>
      <p className="mt-1 text-sm text-ui-200">We will email you a link to set a new one</p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label htmlFor="email" className="mb-1 block text-sm font-medium text-ui-100">Email</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
            className="w-full rounded-lg border border-ui-600 bg-ui-950 px-4 py-2 text-sm text-ui-50 outline-none placeholder:text-ui-600 focus:border-ui-400 focus:ring-1 focus:ring-ui-400"
          />
        </div>
        {error && (
          <p role="alert" className="rounded-lg bg-red-50 dark:bg-red-900/30 px-4 py-2 text-sm text-red-700 dark:text-red-300">{error}</p>
        )}
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-ui-50 px-4 py-2.5 text-sm font-semibold text-ui-950 shadow-sm shadow-black/20 transition hover:bg-ui-200 disabled:opacity-50"
        >
          {loading ? "Sending..." : "Send Link"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-ui-200">
        <Link href="/login" className="font-medium text-ui-300 hover:underline">Back to sign in</Link>
      </p>
    </div>
  );
}
