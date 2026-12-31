import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  ACCESS_TOKEN_COOKIE,
  REFRESH_TOKEN_COOKIE,
  TOKEN_COOKIE_OPTIONS,
} from "@lib/config";
import { fetchGateway } from "@lib/gateway";
import { readCommunityId } from "@lib/token-claims";

export async function POST(request: Request) {
  const cookieStore = await cookies();
  const refreshToken = cookieStore.get(REFRESH_TOKEN_COOKIE)?.value;

  if (!refreshToken) {
    return NextResponse.json({ error: "No refresh token" }, { status: 401 });
  }

  const res = await fetchGateway("/api/auth/refresh", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refreshToken }),
  });

  if (res.status === 429 || res.status >= 500) {
    return NextResponse.json(
      { error: res.status === 429 ? "Too many requests" : "Service unavailable" },
      { status: res.status === 429 ? 429 : 503 },
    );
  }

  if (!res.ok) {
    cookieStore.delete(ACCESS_TOKEN_COOKIE);
    cookieStore.delete(REFRESH_TOKEN_COOKIE);
    return NextResponse.json({ error: "Session expired" }, { status: 401 });
  }

  const data = await res.json();
  const body = await request.json().catch(() => null);

  cookieStore.set(ACCESS_TOKEN_COOKIE, data.accessToken, {
    ...TOKEN_COOKIE_OPTIONS,
    maxAge: data.expiresIn,
  });
  cookieStore.set(REFRESH_TOKEN_COOKIE, data.refreshToken, {
    ...TOKEN_COOKIE_OPTIONS,
    maxAge: 7 * 24 * 60 * 60,
  });

  if (body && body.expectedCommunityId !== undefined) {
    return NextResponse.json({
      ok: true,
      communityMatches: readCommunityId(data.accessToken) === Number(body.expectedCommunityId),
    });
  }
  if (body && body.leftCommunityId !== undefined) {
    return NextResponse.json({
      ok: true,
      communityMatches: readCommunityId(data.accessToken) !== Number(body.leftCommunityId),
    });
  }

  return NextResponse.json({ ok: true });
}