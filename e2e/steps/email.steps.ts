import { expect } from "@playwright/test";
import { Given, When, Then, newAddress, signIn, test } from "./fixtures";
import { linkFromEmail, REGISTRATION_SUBJECT, RESET_SUBJECT } from "./mailbox";

Given("a registered visitor with the password {string}", async ({ page, world }, password: string) => {
  world.email = newAddress();
  const registered = await page.request.post("/api/auth/register", {
    data: { email: world.email, fullName: "E2E Email" },
  });
  expect(registered.ok()).toBe(true);
  const link = new URL(await linkFromEmail(world.email, "/reset-password", REGISTRATION_SUBJECT), "http://localhost");
  const set = await page.request.post("/api/auth/reset-password", {
    data: { token: link.searchParams.get("token"), newPassword: password },
  });
  expect(set.ok()).toBe(true);
});

When("the visitor chooses {string}", async ({ page }, name: string) => {
  await page.getByRole("link", { name, exact: true }).click();
});

When("the visitor asks for a reset link", async ({ page, world }) => {
  await page.getByLabel("Email").fill(world.email);
  await page.getByRole("button", { name: "Send Link" }).click();
  await expect(page.getByRole("heading", { name: "Check your email", level: 1 })).toBeVisible();
});

When("the visitor opens the reset link in the email", async ({ page, world }) => {
  await page.goto(await linkFromEmail(world.email, "/reset-password", RESET_SUBJECT));
});

When("the visitor sets the password {string}", async ({ page }, password: string) => {
  await page.getByLabel("New Password").fill(password);
  await page.getByLabel("Repeat Password").fill(password);
  await page.getByRole("button", { name: "Set Password" }).click();
});

Then("the page says {string}", async ({ page }, text: string) => {
  await expect(page.getByRole("status").filter({ hasText: text })).toBeVisible();
});

When("the visitor signs in with the password {string}", async ({ page, world }, password: string) => {
  await signIn(page, world.email, password);
});

When("the visitor asks to change the email to a new address", async ({ page, world }) => {
  world.newEmail = newAddress();
  await page.goto("/portal/profile");
  await page.getByLabel("New Email").fill(world.newEmail);
  await page.getByRole("button", { name: "Change Email" }).click();
  await expect(page.getByRole("status").filter({ hasText: world.newEmail })).toBeVisible();
});

When("the visitor signs out and opens the confirmation link in the email", async ({ page, context, world }) => {
  const link = await linkFromEmail(world.newEmail, "/portal/profile/confirm-email");
  await context.clearCookies();
  await page.goto(link);
  await expect(page).toHaveURL(/\/login\?/);
});

When("the visitor signs in on this page with the password {string}", async ({ page, world }, password: string) => {
  await page.getByLabel("Email").fill(world.email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Sign In" }).click();
});

When("the visitor confirms the new email", async ({ page, world }) => {
  await page.getByRole("button", { name: "Confirm Email" }).click();
  await expect(page.getByRole("status").filter({ hasText: world.newEmail })).toBeVisible();
});

When("the visitor signs in with the new email and the password {string}", async ({ page, context, world }, password: string) => {
  test.info().setTimeout(90_000);
  await context.clearCookies();
  await expect(async () => {
    await signIn(page, world.newEmail, password);
    await expect(page).toHaveURL(/\/portal$/, { timeout: 5_000 });
  }).toPass({ timeout: 45_000, intervals: [5_000, 10_000] });
});
