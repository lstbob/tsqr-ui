"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { readMembershipError } from "@lib/api-error";
import { waitForActiveCommunity, waitForLeftCommunity } from "@lib/syncActiveCommunity";
import type { Membership } from "@lib/types";

export default function MembershipRow({ membership, onChanged }: { membership: Membership; onChanged: () => void }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [progress, setProgress] = useState("");
  const [error, setError] = useState("");

  async function request(method: string, path: string, fallback: string) {
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`/api/proxy/communities/${membership.communityId}/${path}`, { method });
      if (!res.ok) {
        setError(await readMembershipError(res, fallback));
        setBusy(false);
        return false;
      }
      return true;
    } catch {
      setError("Network error");
      setBusy(false);
      return false;
    }
  }

  async function makeActive() {
    if (!(await request("PUT", "membership/active", "Failed to change the active community"))) return;
    setProgress("Switching your active community…");
    const result = await waitForActiveCommunity(membership.communityId);
    setProgress("");
    setBusy(false);
    if (result === "expired") {
      router.push("/login");
      return;
    }
    if (result === "timeout") {
      setError("The change is not visible yet. Try again later.");
      return;
    }
    onChanged();
  }

  async function leave() {
    setConfirming(false);
    if (!(await request("DELETE", "membership", "Failed to leave the community"))) return;
    setProgress("Leaving the community…");
    const result = await waitForLeftCommunity(membership.communityId);
    setProgress("");
    if (result === "expired") {
      router.push("/login");
      return;
    }
    if (result === "timeout") {
      setError("You left the community, but the change is not visible yet. Try again later.");
      return;
    }
    setBusy(false);
    onChanged();
  }

  return (
    <li className="rounded-lg border border-ui-700 bg-ui-900 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link href={`/communities/${membership.communityId}`} className="font-semibold text-ui-50 hover:underline">
            {membership.communityName}
          </Link>
          <p className="text-sm text-ui-400">Joined {new Date(membership.joinedAt).toLocaleDateString()}</p>
        </div>
        <div className="flex items-center gap-2">
          {membership.isActive && (
            <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700 dark:bg-green-900/40 dark:text-green-300">
              Active
            </span>
          )}
          {!membership.isActive && (
            <button
              type="button"
              onClick={makeActive}
              disabled={busy}
              className="rounded-lg border border-ui-600 px-3 py-1.5 text-sm font-medium text-ui-200 hover:bg-ui-800 disabled:opacity-50"
            >
              Make active
            </button>
          )}
          <button
            type="button"
            onClick={() => setConfirming(true)}
            disabled={busy || confirming}
            className="rounded-lg border border-red-700 px-3 py-1.5 text-sm font-medium text-red-400 hover:bg-red-950 disabled:opacity-50"
          >
            Leave
          </button>
        </div>
      </div>
      {confirming && (
        <div className="mt-3 flex items-center gap-2 text-sm text-ui-100">
          <span>Leave {membership.communityName}?</span>
          <button
            type="button"
            onClick={leave}
            className="rounded-lg bg-red-700 px-3 py-1.5 font-semibold text-white hover:bg-red-800"
          >
            Yes, leave
          </button>
          <button
            type="button"
            onClick={() => setConfirming(false)}
            className="rounded-lg border border-ui-600 px-3 py-1.5 font-medium text-ui-200 hover:bg-ui-800"
          >
            Cancel
          </button>
        </div>
      )}
      {progress && (
        <p role="status" className="mt-3 text-sm text-ui-200">
          {progress}
        </p>
      )}
      {error && (
        <p role="alert" className="mt-3 rounded-lg border border-red-800 bg-red-950/40 px-3 py-2 text-sm text-red-300">
          {error}
        </p>
      )}
    </li>
  );
}
