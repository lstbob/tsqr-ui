import { expect } from "@playwright/test";
import { When, Then } from "./fixtures";

Then("the list shows the tool {string}", async ({ page }, model: string) => {
  await expect(page.getByRole("heading", { name: model, level: 3 }).first()).toBeVisible();
});

When("the admin selects the tool {string}", async ({ page, world }, model: string) => {
  world.toolModel = model;
  await page.getByRole("link", { name: model }).first().click();
});

Then("the link {string} is shown", async ({ page }, name: string) => {
  await expect(page.getByRole("link", { name: new RegExp(name) })).toBeVisible();
});
