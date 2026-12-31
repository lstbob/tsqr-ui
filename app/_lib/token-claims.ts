export function readCommunityId(token: string): number | null {
  const payload = token.split(".")[1];
  if (!payload) return null;
  try {
    const claims = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    const id = Number(claims.community_id);
    return Number.isFinite(id) ? id : null;
  } catch {
    return null;
  }
}
