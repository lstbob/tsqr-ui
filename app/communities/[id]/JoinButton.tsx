"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { readMembershipError } from "@lib/api-error";
import { waitForActiveCommunity } from "@lib/syncActiveCommunity";

export default function JoinButton({ id }: { id: number }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState("");
  const [error, setError] = useState("");
  const [timedOut, setTimedOut] = useState(false);

  async function join() {
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`/api/proxy/communities/${id}/membership`, { method: "POST" });
      if (!res.ok) {
        setError(await readMembershipError(res, "Failed to join the community"));
        setBusy(false);
        return;
      }
      setProgress("Switching your active community…");
      const result = await waitForActiveCommunity(id);
      setProgress("");
      if (result === "expired") {
        router.push("/login");
        return;
      }
      if (result === "timeout") {
        setError("The change is not visible yet. Try again later.");
        setTimedOut(true);
        return;
      }
      router.refresh();
    } catch {
      setError("Network error");
      setBusy(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={join}
        disabled={busy}
        className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
      >
        Join
      </button>
      {progress && (
        <p role="status" className="mt-2 text-sm text-ui-200">
          {progress}
        </p>
      )}
      {error && (
        <p role="alert" className="mt-2 rounded-lg border border-red-800 bg-red-950/40 px-3 py-2 text-sm text-red-300">
          {error}
          {timedOut && (
            <>
              {" "}
              <Link href="/communities/memberships" className="underline">
                My communities
              </Link>
            </>
          )}
        </p>
      )}
    </div>
  );
}
