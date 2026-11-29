import { expect } from "@playwright/test";
import { When, Then } from "./fixtures";

When("the admin selects the card {string}", async ({ page }, title: string) => {
  await page.getByRole("link", { name: new RegExp(title) }).first().click();
});

Then("the list shows the community {string}", async ({ page }, name: string) => {
  await expect(page.getByRole("heading", { name, level: 3 })).toBeVisible();
});
