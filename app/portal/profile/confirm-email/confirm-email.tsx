"use client";

import Link from "next/link";
import { useState } from "react";
import { readApiError } from "@lib/api-error";

export default function ConfirmEmail({ email, token }: { email: string; token: string }) {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  async function confirm() {
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/proxy/profile/email/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ newEmail: email, token }),
      });
      if (res.ok) {
        setDone(true);
      } else {
        setError(await readApiError(res, "Could not change the email. Please try again."));
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-8 text-2xl font-bold text-ui-50">Confirm your new email</h1>

      <div className="space-y-4 rounded-lg border border-ui-700 bg-ui-900 p-6">
        {!email || !token ? (
          <p className="text-sm text-ui-200">This link is not complete. Open the full link from the email.</p>
        ) : done ? (
          <p role="status" className="text-sm text-ui-100">
            Your email is now {email}. Use it the next time you sign in. If the sign-in does not work
            yet, wait a minute and try again.
          </p>
        ) : (
          <>
            <p className="text-sm text-ui-200">
              Change the email of your account to <strong className="text-ui-50">{email}</strong>?
            </p>
            {error && (
              <p role="alert" className="rounded-lg bg-red-50 dark:bg-red-900/30 px-4 py-2 text-sm text-red-700 dark:text-red-300">{error}</p>
            )}
            <button
              onClick={confirm}
              disabled={loading}
              className="rounded-lg bg-ui-50 px-4 py-2 text-sm font-medium text-ui-950 hover:bg-ui-200 disabled:opacity-50"
            >
              {loading ? "Confirming..." : "Confirm Email"}
            </button>
          </>
        )}
        <p className="text-sm">
          <Link href="/portal/profile" className="font-medium text-ui-300 hover:underline">Back to your profile</Link>
        </p>
      </div>
    </div>
  );
}
