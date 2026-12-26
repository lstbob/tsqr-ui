import { expect } from "@playwright/test";

const MAIL_URL = process.env.TSQR_MAIL_URL ?? "http://localhost:8025";

export const REGISTRATION_SUBJECT = "Finish your TownsSquare registration";
export const RESET_SUBJECT = "Reset your TownsSquare password";

export async function linkFromEmail(recipient: string, pathname: string, subject?: string): Promise<string> {
  let text = "";
  await expect(async () => {
    const query = encodeURIComponent(`to:"${recipient}"` + (subject ? ` subject:"${subject}"` : ""));
    const found = await (await fetch(`${MAIL_URL}/api/v1/search?query=${query}`)).json();
    expect(found.messages.length).toBeGreaterThan(0);
    text = (await (await fetch(`${MAIL_URL}/api/v1/message/${found.messages[0].ID}`)).json()).Text;
  }).toPass({ timeout: 15_000 });

  const url = (text.match(/https?:\/\/\S+/g) ?? []).map((link) => new URL(link)).find((link) => link.pathname === pathname);
  if (!url) throw new Error(`The email has no link to ${pathname}.`);
  return url.pathname + url.search;
}
