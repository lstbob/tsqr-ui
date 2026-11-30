import { expect } from "@playwright/test";
import { When, Then } from "./fixtures";

When("the admin opens the page {string}", async ({ page }, path: string) => {
  await page.goto(path);
});

Then("the heading {string} is shown", async ({ page }, heading: string) => {
  await expect(page.getByRole("heading", { name: heading, level: 1, exact: true })).toBeVisible();
});
