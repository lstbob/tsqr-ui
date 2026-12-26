"use client";

import { useState } from "react";
import { readApiError } from "@lib/api-error";

export default function EmailForm() {
  const [email, setEmail] = useState("");
  const [sentTo, setSentTo] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSentTo("");
    setSending(true);
    try {
      const res = await fetch("/api/proxy/profile/email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ newEmail: email }),
      });
      if (res.ok) {
        setSentTo(email);
        setEmail("");
      } else {
        setError(await readApiError(res, "Could not send the email. Please try again."));
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mb-8 space-y-4 rounded-lg border border-ui-700 bg-ui-900 p-6">
      <h2 className="text-lg font-semibold text-ui-50">Email</h2>
      <div>
        <label htmlFor="newEmail" className="block text-sm font-medium text-ui-100">New Email</label>
        <input
          id="newEmail"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          autoComplete="email"
          className="mt-1 w-full rounded-lg border border-ui-600 px-3 py-2 text-sm focus:border-ui-400 focus:outline-none focus:ring-1 focus:ring-ui-400"
        />
        <p className="mt-1 text-xs text-ui-400">Your email changes only after you open the link that we send to the new address.</p>
      </div>
      {sentTo && (
        <p role="status" className="text-sm text-ui-100">We sent a link to {sentTo}. It works for 24 hours.</p>
      )}
      {error && (
        <p role="alert" className="rounded-lg bg-red-50 dark:bg-red-900/30 px-4 py-2 text-sm text-red-700 dark:text-red-300">{error}</p>
      )}
      <button
        type="submit"
        disabled={sending}
        className="rounded-lg bg-ui-50 px-4 py-2 text-sm font-medium text-ui-950 hover:bg-ui-200 disabled:opacity-50"
      >
        {sending ? "Sending..." : "Change Email"}
      </button>
    </form>
  );
}
