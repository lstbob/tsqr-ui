import { expect, type BrowserContext, type Page } from "@playwright/test";
import { test as base, createBdd } from "playwright-bdd";
import { withStubStack, type StubStack } from "./stub-gateway";

export const ADMIN_EMAIL = process.env.TSQR_ADMIN_EMAIL ?? "admin@townssquare.local";
export const ADMIN_PASSWORD = process.env.TSQR_ADMIN_PASSWORD ?? "ChangeMe!123";

export const newAddress = () => `e2e-${Date.now()}-${Math.floor(Math.random() * 1e6)}@example.com`;

export interface World {
  userName: string;
  email: string;
  newEmail: string;
  toolModel: string;
  dockerfile: string;
  runtimeStage: string;
  status: number | undefined;
  registration: Record<string, unknown> | undefined;
  refreshBody: string;
  refreshCookies: string[];
}

export const test = base.extend<{ world: World }, { stubStack: StubStack }>({
  stubStack: [async ({}, provide) => withStubStack(provide), { scope: "worker", timeout: 90_000 }],
  world: async ({}, provide) => {
    await provide({ userName: "", email: "", newEmail: "", toolModel: "", dockerfile: "", runtimeStage: "", status: undefined, registration: undefined, refreshBody: "", refreshCookies: [] });
  },
});

export const { Given, When, Then } = createBdd(test);

export async function signIn(page: Page, email: string, password: string) {
  await page.goto("/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Sign In" }).click();
}

// Autheo allows 5 logins per minute for each client IP.
let adminCookies: Awaited<ReturnType<BrowserContext["cookies"]>> | null = null;

export async function signInAsAdmin(page: Page) {
  if (adminCookies) {
    await page.context().addCookies(adminCookies);
    await page.goto("/portal");
  } else {
    await signIn(page, ADMIN_EMAIL, ADMIN_PASSWORD);
  }
  await expect(page).toHaveURL(/\/portal$/);
  adminCookies ??= await page.context().cookies();
}
