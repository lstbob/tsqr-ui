import { expect, type Page } from "@playwright/test";
import { Given, When, Then, ADMIN_EMAIL, newAddress } from "./fixtures";
import { linkFromEmail, REGISTRATION_SUBJECT } from "./mailbox";

Given("the visitor is on the registration page", async ({ page }) => {
  await page.goto("/register");
  await expect(page.getByRole("heading", { name: "Create Account", level: 1 })).toBeVisible();
});

When("the visitor registers as {string} with a new email", async ({ page, world }, fullName: string) => {
  world.userName = fullName;
  world.email = newAddress();
  await fillRegistration(page, fullName, world.email);
});

When("the visitor registers as {string} with the admin email", async ({ page, world }, fullName: string) => {
  world.email = ADMIN_EMAIL;
  await fillRegistration(page, fullName, world.email);
});

When("the visitor opens the registration link in the email", async ({ page, world }) => {
  await page.goto(await linkFromEmail(world.email, "/reset-password", REGISTRATION_SUBJECT));
});

When("the visitor asks for the registration email again", async ({ page }) => {
  await page.getByRole("button", { name: "Send Again" }).click();
});

Then("the page tells the visitor to check the email", async ({ page, world }) => {
  await expect(page.getByRole("heading", { name: "Check your email", level: 1 })).toBeVisible();
  await expect(page.getByRole("status")).toHaveText(
    `We sent an email to ${world.email}. Open the link in it to set your password. The link works for 24 hours.`,
  );
});

async function fillRegistration(page: Page, fullName: string, email: string) {
  await page.getByLabel("Full Name").fill(fullName);
  await page.getByLabel("Email").fill(email);
  await page.getByRole("button", { name: "Create Account" }).click();
}
