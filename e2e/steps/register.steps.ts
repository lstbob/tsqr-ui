import { expect, type Page } from "@playwright/test";
import { Given, When, Then, ADMIN_EMAIL } from "./fixtures";

Given("the visitor is on the registration page", async ({ page }) => {
  await page.goto("/register");
  await expect(page.getByRole("heading", { name: "Create Account", level: 1 })).toBeVisible();
});

When(
  "the visitor registers as {string} with a new email and the password {string}",
  async ({ page, world }, fullName: string, password: string) => {
    world.userName = fullName;
    world.email = `e2e-${Date.now()}-${Math.floor(Math.random() * 1e6)}@example.com`;
    await fillRegistration(page, fullName, world.email, password);
  },
);

When(
  "the visitor registers as {string} with the admin email and the password {string}",
  async ({ page }, fullName: string, password: string) => {
    await fillRegistration(page, fullName, ADMIN_EMAIL, password);
  },
);

Then("the registration page is still shown", async ({ page }) => {
  await expect(page.locator("form").getByRole("alert")).toBeVisible();
  await expect(page).toHaveURL(/\/register$/);
  await expect(page.getByRole("heading", { name: "Create Account", level: 1 })).toBeVisible();
});

async function fillRegistration(
  page: Page,
  fullName: string,
  email: string,
  password: string,
) {
  await page.getByLabel("Full Name").fill(fullName);
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Create Account" }).click();
}
