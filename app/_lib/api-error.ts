export async function readApiError(res: Response, fallback: string): Promise<string> {
  if (res.status === 429) return "Too many requests. Wait a minute and try again.";
  const data = await res.json().catch(() => null);
  return data?.message || data?.error || fallback;
}
