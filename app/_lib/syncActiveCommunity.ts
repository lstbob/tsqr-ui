const INTERVAL_MS = 2000;
const TIMEOUT_MS = 30000;

export type SyncResult = "synced" | "timeout" | "expired";

export async function waitForActiveCommunity(expectedId: number): Promise<SyncResult> {
  const started = Date.now();
  for (;;) {
    const res = await fetch("/api/auth/refresh", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ expectedCommunityId: expectedId }),
    }).catch(() => null);
    if (res?.status === 401) {
      return "expired";
    }
    if (res?.ok) {
      const data = await res.json().catch(() => null);
      if (data?.communityMatches) return "synced";
    }
    if (Date.now() - started >= TIMEOUT_MS) return "timeout";
    await new Promise((resolve) => setTimeout(resolve, INTERVAL_MS));
  }
}
