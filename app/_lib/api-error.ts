export async function readApiError(res: Response, fallback: string): Promise<string> {
  if (res.status === 429) return "Too many requests. Wait a minute and try again.";
  const data = await res.json().catch(() => null);
  return data?.message || data?.error || fallback;
}

const MEMBERSHIP_ERRORS: Record<string, string> = {
  AlreadyMember: "You are already a member of this community.",
  MembershipNotFound: "You are not a member of this community.",
  CommunityNotActive: "This community is not active, so it cannot be joined or chosen.",
  StaffCannotChangeCommunity: "Community staff cannot join, leave or switch communities.",
};

export async function readMembershipError(res: Response, fallback: string): Promise<string> {
  if (res.status === 429) return readApiError(res, fallback);
  const data = await res.clone().json().catch(() => null);
  const code = data?.code ?? data?.error;
  if (typeof code === "string" && MEMBERSHIP_ERRORS[code]) return MEMBERSHIP_ERRORS[code];
  return readApiError(res, fallback);
}
