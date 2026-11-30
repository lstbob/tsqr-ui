import { expect } from "@playwright/test";
import { Given, When, Then, ADMIN_EMAIL, ADMIN_PASSWORD, signIn, signInAsAdmin } from "./fixtures";

Given("the visitor is on the sign-in page", async ({ page }) => {
  await page.goto("/login");
  await expect(page.getByRole("heading", { name: "Sign In", level: 1 })).toBeVisible();
});

Given("the admin is signed in", async ({ page }) => {
  await signInAsAdmin(page);
});

Given("nobody is signed in", async ({ context }) => {
  await context.clearCookies();
});

When("the visitor signs in with the admin email and the admin password", async ({ page }) => {
  await signIn(page, ADMIN_EMAIL, ADMIN_PASSWORD);
});

When("the visitor signs in with the admin email and the password {string}", async ({ page }, password: string) => {
  await signIn(page, ADMIN_EMAIL, password);
});

When("the admin chooses {string} in the user menu", async ({ page }, item: string) => {
  await page.getByRole("banner").getByRole("button", { name: /Platform Administrator/ }).click();
  await page.getByRole("button", { name: item, exact: true }).click();
});

When("the visitor opens the page {string}", async ({ page }, path: string) => {
  await page.goto(path);
});

Then("the portal dashboard is shown", async ({ page }) => {
  await expect(page).toHaveURL(/\/portal$/);
  await expect(page.getByRole("heading", { name: /Welcome back/, level: 1 })).toBeVisible();
});

Then("the header shows the name {string}", async ({ page }, name: string) => {
  await expect(page.getByRole("banner").getByText(name, { exact: true })).toBeVisible();
});

Then("the sign-in page is still shown", async ({ page }) => {
  await expect(page.locator("form").getByRole("alert")).toBeVisible();
  await expect(page).toHaveURL(/\/login(\?|$)/);
  await expect(page.getByRole("heading", { name: "Sign In", level: 1 })).toBeVisible();
});

Then("the sign-in page is shown", async ({ page }) => {
  await expect(page).toHaveURL(/\/login(\?|$)/);
  await expect(page.getByRole("heading", { name: "Sign In", level: 1 })).toBeVisible();
});

Then("the landing page is shown", async ({ page }) => {
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("heading", { name: "TownsSquare", level: 1 })).toBeVisible();
});
