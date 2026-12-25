"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { readApiError } from "@lib/api-error";

export default function ResetPasswordForm({ token }: { token: string }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [repeated, setRepeated] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (password !== repeated) {
      setError("The passwords do not match.");
      return;
    }
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, newPassword: password }),
      });

      if (res.ok) {
        router.replace("/login?reset=done");
        return;
      }
      setError(await readApiError(res, "Could not set the password. Please try again."));
    } catch {
      setError("Network error. Please try again.");
    }
    setLoading(false);
  }

  if (!token) {
    return (
      <div className="rounded-xl border border-ui-700 bg-ui-900 p-8 shadow-sm shadow-black/20">
        <h1 className="text-2xl font-bold text-ui-50">This link is not complete</h1>
        <p className="mt-2 text-sm text-ui-200">
          Open the full link from the email, or{" "}
          <Link href="/forgot-password" className="font-medium text-ui-300 hover:underline">ask for a new one</Link>.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-ui-700 bg-ui-900 p-8 shadow-sm shadow-black/20">
      <h1 className="text-2xl font-bold text-ui-50">Set a new password</h1>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label htmlFor="password" className="mb-1 block text-sm font-medium text-ui-100">New Password</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={12}
            autoComplete="new-password"
            className="w-full rounded-lg border border-ui-600 bg-ui-950 px-4 py-2 text-sm text-ui-50 outline-none placeholder:text-ui-600 focus:border-ui-400 focus:ring-1 focus:ring-ui-400"
          />
          <p className="mt-1 text-xs text-ui-500">Minimum 12 characters</p>
        </div>
        <div>
          <label htmlFor="repeated" className="mb-1 block text-sm font-medium text-ui-100">Repeat Password</label>
          <input
            id="repeated"
            type="password"
            value={repeated}
            onChange={(e) => setRepeated(e.target.value)}
            required
            minLength={12}
            autoComplete="new-password"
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
          {loading ? "Saving..." : "Set Password"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-ui-200">
        <Link href="/forgot-password" className="font-medium text-ui-300 hover:underline">Ask for a new link</Link>
      </p>
    </div>
  );
}
