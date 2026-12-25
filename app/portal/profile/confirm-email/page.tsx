import type { Metadata } from "next";
import ConfirmEmail from "./confirm-email";

export const metadata: Metadata = { referrer: "no-referrer" };

type Query = { email?: string | string[]; token?: string | string[] };

export default async function ConfirmEmailPage({ searchParams }: { searchParams: Promise<Query> }) {
  const { email, token } = await searchParams;
  return (
    <ConfirmEmail
      email={typeof email === "string" ? email : ""}
      token={typeof token === "string" ? token : ""}
    />
  );
}
