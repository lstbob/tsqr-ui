import { expect } from "@playwright/test";
import { Given, When, Then } from "./fixtures";

Given("the web app runs with a stub gateway", async ({ stubStack }) => {
  stubStack.received.length = 0;
});

When(
  "a signed-in user with the address {string} sends {string} to {string}",
  async ({ stubStack, request }, address: string, method: string, path: string) => {
    await request.fetch(stubStack.appUrl + path, {
      method,
      headers: { "X-Forwarded-For": address, Cookie: "tsqr_at=stub; tsqr_rt=stub" },
      data: method === "POST" ? {} : undefined,
    });
  },
);

Then("the stub gateway receives {string} from {string}", async ({ stubStack }, path: string, address: string) => {
  const calls = stubStack.received.filter((call) => call.path === path);
  expect(calls).not.toHaveLength(0);
  expect(calls.map((call) => call.clientAddress)).toEqual(calls.map(() => address));
});
