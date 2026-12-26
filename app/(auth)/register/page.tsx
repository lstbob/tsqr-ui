"use client";

import Link from "next/link";
import { useState } from "react";
import { readApiError } from "@lib/api-error";

export default function RegisterPage() {
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [sentTo, setSentTo] = useState("");
  const [resent, setResent] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function post(path: string, body: object, fallback: string) {
    setError("");
    setLoading(true);

    try {
      const res = await fetch(path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (res.ok) return true;
      setError(await readApiError(res, fallback));
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
    return false;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (await post("/api/auth/register", { email, fullName }, "Registration failed")) {
      setSentTo(email);
    }
  }

  async function handleResend() {
    setResent(false);
    if (await post("/api/auth/forgot-password", { email: sentTo }, "Could not send the email. Please try again.")) {
      setResent(true);
    }
  }

  if (sentTo) {
    return (
      <div className="rounded-xl border border-ui-700 bg-ui-900 p-8 shadow-sm shadow-black/20">
        <h1 className="text-2xl font-bold text-ui-50">Check your email</h1>
        <p role="status" className="mt-2 text-sm text-ui-200">
          We sent an email to {sentTo}. Open the link in it to set your password. The link works for 24 hours.
        </p>
        <p className="mt-2 text-sm text-ui-200">No email? Look in the spam folder, or send it again.</p>
        {resent && (
          <p role="status" className="mt-4 rounded-lg bg-ui-950 px-4 py-2 text-sm text-ui-200">We sent the email again. Use the newest link.</p>
        )}
        {error && (
          <p role="alert" className="mt-4 rounded-lg bg-red-50 dark:bg-red-900/30 px-4 py-2 text-sm text-red-700 dark:text-red-300">{error}</p>
        )}
        <button
          type="button"
          onClick={handleResend}
          disabled={loading}
          className="mt-6 w-full rounded-lg bg-ui-50 px-4 py-2.5 text-sm font-semibold text-ui-950 shadow-sm shadow-black/20 transition hover:bg-ui-200 disabled:opacity-50"
        >
          {loading ? "Sending..." : "Send Again"}
        </button>
        <p className="mt-6 text-center text-sm text-ui-200">
          <Link href="/login" className="font-medium text-ui-300 hover:underline">Back to sign in</Link>
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-ui-700 bg-ui-900 p-8 shadow-sm shadow-black/20">
      <h1 className="text-2xl font-bold text-ui-50">Create Account</h1>
      <p className="mt-1 text-sm text-ui-200">Join the TownsSquare community</p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label htmlFor="fullName" className="mb-1 block text-sm font-medium text-ui-100">Full Name</label>
          <input
            id="fullName"
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
            className="w-full rounded-lg border border-ui-600 bg-ui-950 px-4 py-2 text-sm text-ui-50 outline-none placeholder:text-ui-600 focus:border-ui-400 focus:ring-1 focus:ring-ui-400"
          />
        </div>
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
          {loading ? "Creating account..." : "Create Account"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-ui-200">
        Already have an account?{" "}
        <a href="/login" className="font-medium text-ui-300 hover:underline">Sign in</a>
      </p>
    </div>
  );
}
