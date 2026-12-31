import { expect, type Page } from "@playwright/test";
import { Given, When, Then } from "./fixtures";

const REGISTER_PATH = "/api/proxy/members/register";

const labelPattern = (label: string) => new RegExp(`^${label}( \\*)?$`);

const memberForm = (page: Page) => page.locator("form");

Given("the member registration is accepted", async ({ page }) => {
  await page.route(`**${REGISTER_PATH}`, (route) =>
    route.fulfill({ status: 201, contentType: "application/json", body: "{}" }),
  );
});

Given(
  "the member {int} {string} exists with the email {string} and the phone number {string}",
  async ({ page }, id: number, fullName: string, email: string, phoneNumber: string) => {
    const member = {
      id,
      fullName,
      email,
      phoneNumber,
      age: 36,
      address: "1 Analytical Way",
      statusName: "Active",
      membershipTypeName: null,
      isVerified: true,
      startDate: null,
      endDate: null,
    };
    await page.route(`**/api/proxy/members/${id}`, (route) =>
      route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(member) }),
    );
  },
);

When(
  "the admin registers the member {string} with the email {string} and the phone number {string}",
  async ({ page, world }, fullName: string, email: string, phoneNumber: string) => {
    const [firstName, ...rest] = fullName.split(" ");
    await memberForm(page).getByLabel(labelPattern("First Name")).fill(firstName);
    await memberForm(page).getByLabel(labelPattern("Last Name")).fill(rest.join(" "));
    await memberForm(page).getByLabel(labelPattern("Email")).fill(email);
    await memberForm(page).getByLabel(labelPattern("Phone Number")).fill(phoneNumber);

    const registerRequest = page.waitForRequest(
      (request) => request.method() === "POST" && new URL(request.url()).pathname === REGISTER_PATH,
    );
    await page.getByRole("button", { name: "Register Member", exact: true }).click();
    world.registration = (await registerRequest).postDataJSON();
  },
);

Then("the member form has the fields {string}", async ({ page }, fields: string) => {
  for (const label of fields.split(", ")) {
    await expect(memberForm(page).getByLabel(labelPattern(label))).toBeVisible();
  }
});

Then("the member form has no field {string}", async ({ page }, label: string) => {
  await expect(memberForm(page).getByLabel(labelPattern(label))).toHaveCount(0);
});

Then("the registration request has the property {string}", async ({ world }, name: string) => {
  expect(world.registration).toHaveProperty(name);
});

Then("the registration request has no property {string}", async ({ world }, name: string) => {
  expect(world.registration).not.toHaveProperty(name);
});

Then("the member page shows the email {string}", async ({ page }, email: string) => {
  await expect(page.getByText(email, { exact: true })).toBeVisible();
});

Then("the member page shows the phone number {string}", async ({ page }, phoneNumber: string) => {
  await expect(page.getByText(phoneNumber, { exact: true })).toBeVisible();
});

Then("the member page has no label {string}", async ({ page }, label: string) => {
  await expect(page.locator("dt").filter({ hasText: new RegExp(`^${label}$`) })).toHaveCount(0);
});
