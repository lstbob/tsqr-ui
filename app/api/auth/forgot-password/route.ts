import { NextRequest, NextResponse } from "next/server";
import { getGatewayUrl } from "@lib/config";

export async function POST(request: NextRequest) {
  const res = await fetch(`${getGatewayUrl()}/api/auth/forgot-password`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: await request.text(),
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({ message: "The request failed. Please try again." }));
    return NextResponse.json(data, { status: res.status });
  }

  return NextResponse.json({});
}
