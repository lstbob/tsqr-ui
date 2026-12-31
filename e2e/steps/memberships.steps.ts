import { expect, type Page } from "@playwright/test";
import { Given, When, Then } from "./fixtures";
import { actionOf, communityByName, type StubAction, type StubStack } from "./stub-gateway";

const REFRESH_PATH = "/api/auth/refresh";
const SLOW = { timeout: 25_000 };

const ACTION_BY_PHRASE: Record<string, StubAction> = {
  "join a community": "join",
  "switch the active community": "switch",
  "leave a community": "leave",
};

async function signIn(page: Page, stack: StubStack) {
  stack.state.scripted = true;
  await page.context().addCookies([
    { name: "tsqr_at", value: "stub-at", url: stack.appUrl },
    { name: "tsqr_rt", value: "stub-rt", url: stack.appUrl },
  ]);
}

function seedMemberships(stack: StubStack, names: string[], active?: string) {
  names.forEach((name, index) => {
    const community = communityByName(stack.state, name);
    stack.state.memberships.push({ communityId: community.id, joinedAt: `2026-0${index + 1}-15T10:00:00Z` });
  });
  if (active) {
    const id = communityByName(stack.state, active).id;
    stack.state.activeId = id;
    stack.state.tokenCommunityId = id;
  }
}

const rowFor = (page: Page, name: string, action: string) =>
  page
    .locator("li, tr, article, section, div")
    .filter({ hasText: name })
    .filter({ has: page.getByRole("button", { name: action, exact: true }) })
    .filter({ hasNot: page.locator(`xpath=(.//button[normalize-space(.)="${action}"])[2]`) })
    .last();

const joinAction = (page: Page) =>
  page.getByRole("button", { name: "Join", exact: true }).or(page.getByRole("link", { name: "Join", exact: true }));

const confirmButton = (page: Page) => page.getByRole("button", { name: /^(yes|confirm)/i });

async function openDetail(page: Page, stack: StubStack, name: string) {
  const community = communityByName(stack.state, name);
  await page.goto(`${stack.appUrl}/communities/${community.id}`);
  await expect(page.getByRole("heading", { name })).toBeVisible(SLOW);
}

async function openPage(page: Page, stack: StubStack, path: string) {
  await page.goto(`${stack.appUrl}${path}`);
}

async function selectFor(page: Page, stack: StubStack, action: string, name: string) {
  await rowFor(page, name, action).getByRole("button", { name: action, exact: true }).click(SLOW);
  if (action === "Leave" && stack.state.errors.leave) await confirmButton(page).click(SLOW);
}

Given(
  "a signed-in user who is a member of {string} and {string} and has {string} as the active community",
  async ({ page, stubStack }, first: string, second: string, active: string) => {
    await signIn(page, stubStack);
    seedMemberships(stubStack, [first, second], active);
  },
);

Given(
  "a signed-in user who is a member of {string} and {string}",
  async ({ page, stubStack }, first: string, second: string) => {
    await signIn(page, stubStack);
    seedMemberships(stubStack, [first, second]);
  },
);

Given("a signed-in user who is a member of {string}", async ({ page, stubStack }, name: string) => {
  await signIn(page, stubStack);
  seedMemberships(stubStack, [name]);
});

Given("a signed-in user who is a member of no community", async ({ page, stubStack }) => {
  await signIn(page, stubStack);
});

Given("a signed-in user who is community staff", async ({ page, stubStack }) => {
  await signIn(page, stubStack);
  stubStack.state.role = "Staff";
  seedMemberships(stubStack, ["Sofia Community Center", "Plovdiv Makers"], "Sofia Community Center");
  communityByName(stubStack.state, "Varna Garden Club");
});

Given("an active community {string} exists", async ({ stubStack }, name: string) => {
  communityByName(stubStack.state, name, "Active");
});

Given(
  "a community {string} with the status {string} exists",
  async ({ stubStack }, name: string, status: string) => {
    communityByName(stubStack.state, name, status).statusName = status;
  },
);

Given(
  "the session token carries the new community after {int} refresh calls",
  async ({ stubStack }, calls: number) => {
    stubStack.state.refreshesBeforeSync = calls;
  },
);

Given("the session token never carries the new community", async ({ stubStack }) => {
  stubStack.state.neverSync = true;
});

Given("the first refresh call answers {int}", async ({ stubStack }, status: number) => {
  stubStack.state.refreshFailures = [status];
});

Given("the browser clock is controlled", async ({ page }) => {
  await page.clock.install();
});

Given("the session token carries the community {int}", async ({ stubStack }, id: number) => {
  stubStack.state.scripted = true;
  stubStack.state.tokenCommunityId = id;
});

Given(
  "the API answers {string} with {int} {string}",
  async ({ stubStack }, phrase: string, status: number, code: string) => {
    stubStack.state.errors[ACTION_BY_PHRASE[phrase]] = { status, code };
  },
);

When("the user selects the link {string} in the communities navigation", async ({ page, stubStack }, text: string) => {
  await openPage(page, stubStack, "/communities");
  await page.getByRole("link", { name: text, exact: true }).first().click(SLOW);
  await expect(page).toHaveURL(/\/communities\/memberships$/, SLOW);
});

When("the user opens the detail page of {string}", async ({ page, stubStack }, name: string) => {
  await openDetail(page, stubStack, name);
});

When("the user opens the page {string}", async ({ page, stubStack }, path: string) => {
  await openPage(page, stubStack, path);
});

When("the user selects {string}", async ({ page }, action: string) => {
  await page.getByRole("button", { name: action, exact: true }).click(SLOW);
});

When("the user selects {string} for {string}", async ({ page, stubStack }, action: string, name: string) => {
  await selectFor(page, stubStack, action, name);
});

When(
  "the user opens the detail page of {string} and selects {string}",
  async ({ page, stubStack }, name: string, action: string) => {
    await openDetail(page, stubStack, name);
    await page.getByRole("button", { name: action, exact: true }).click(SLOW);
  },
);

When(
  "the user opens the page {string} and selects {string} for {string}",
  async ({ page, stubStack }, path: string, action: string, name: string) => {
    await openPage(page, stubStack, path);
    await selectFor(page, stubStack, action, name);
  },
);

When("the user cancels the confirmation", async ({ page }) => {
  await page.getByRole("button", { name: "Cancel", exact: true }).click(SLOW);
});

When("the user confirms the confirmation", async ({ page }) => {
  await confirmButton(page).click(SLOW);
});

When("{int} seconds pass", async ({ page }, seconds: number) => {
  for (let elapsed = 0; elapsed < seconds; elapsed++) {
    await page.clock.runFor(1000);
    await page.waitForTimeout(150);
  }
});

When(
  "a signed-in user sends a refresh request that expects the community {int}",
  async ({ stubStack, request, world }, id: number) => {
    const response = await request.post(`${stubStack.appUrl}${REFRESH_PATH}`, {
      headers: { Cookie: "tsqr_at=stub; tsqr_rt=stub" },
      data: { expectedCommunityId: id },
    });
    world.refreshBody = await response.text();
    world.refreshCookies = response
      .headersArray()
      .filter((header) => header.name.toLowerCase() === "set-cookie")
      .map((header) => header.value);
  },
);

Then("the list of memberships shows {string} and {string}", async ({ page }, first: string, second: string) => {
  await expect(rowFor(page, first, "Leave")).toBeVisible(SLOW);
  await expect(rowFor(page, second, "Leave")).toBeVisible(SLOW);
});

Then("the list of memberships shows {string}", async ({ page }, name: string) => {
  await expect(rowFor(page, name, "Leave")).toBeVisible(SLOW);
});

Then("the list of memberships does not show {string}", async ({ page }, name: string) => {
  await expect(rowFor(page, "Sofia Community Center", "Leave")).toBeVisible(SLOW);
  await expect(rowFor(page, name, "Leave")).toHaveCount(0, SLOW);
});

Then("{string} is marked as the active community", async ({ page, stubStack }, name: string) => {
  await expect(rowFor(page, name, "Leave").getByText("Active", { exact: true })).toBeVisible(SLOW);
  const changeIndex = stubStack.received.findIndex((call) => {
    const action = actionOf(call);
    return action === "join" || action === "switch";
  });
  if (changeIndex >= 0) {
    const refreshCalls = stubStack.received.slice(changeIndex).filter((call) => call.path === REFRESH_PATH);
    expect(refreshCalls.length).toBeGreaterThanOrEqual(stubStack.state.refreshesBeforeSync + 1);
  }
});

Then("{string} is not marked as the active community", async ({ page }, name: string) => {
  await expect(rowFor(page, name, "Leave")).toBeVisible(SLOW);
  await expect(rowFor(page, name, "Leave").getByText("Active", { exact: true })).toHaveCount(0, SLOW);
});

Then("the action {string} is shown", async ({ page }, action: string) => {
  expect(action).toBe("Join");
  await expect(joinAction(page)).toBeVisible(SLOW);
});

Then("the action {string} is not shown", async ({ page }, action: string) => {
  expect(action).toBe("Join");
  await expect(joinAction(page)).toHaveCount(0);
});

Then("a progress message is shown", async ({ page }) => {
  await expect(page.getByRole("status").first()).toBeVisible(SLOW);
});

Then("the page is loaded again", async ({ page, stubStack }) => {
  await expect(page.getByRole("status")).toHaveCount(0, SLOW);
  await expect(joinAction(page)).toHaveCount(0);
  await openPage(page, stubStack, "/communities/memberships");
});

Then("the stub gateway received a call to {string}", async ({ stubStack }, path: string) => {
  expect(stubStack.received.filter((call) => call.path === path)).not.toHaveLength(0);
});

Then("the stub gateway received no leave request", async ({ stubStack }) => {
  expect(stubStack.received.filter((call) => actionOf(call) === "leave")).toHaveLength(0);
});

Then("the stub gateway received no more than {int} calls to {string}", async ({ stubStack }, max: number, path: string) => {
  const calls = stubStack.received.filter((call) => call.path === path);
  expect(calls.length).toBeGreaterThan(0);
  expect(calls.length).toBeLessThanOrEqual(max);
});

Then("a confirmation for {string} is shown", async ({ page }, name: string) => {
  const confirmation = page
    .locator("li, tr, article, section, div, p, span")
    .filter({ hasText: name })
    .filter({ has: page.getByRole("button", { name: "Cancel", exact: true }) })
    .last();
  await expect(confirmation).toBeVisible(SLOW);
});

Then("the user is told to try again later", async ({ page }) => {
  await expect(page.getByText(/try again later/i).first()).toBeVisible(SLOW);
});

Then("the session token carried no community after {int} refresh calls", async ({ stubStack }, calls: number) => {
  expect(stubStack.state.tokenCommunityId).toBeNull();
  const leave = stubStack.received.findIndex((call) => actionOf(call) === "leave");
  const refreshes = stubStack.received.slice(leave).filter((call) => call.path === REFRESH_PATH);
  expect(refreshes).toHaveLength(calls);
});

Then("the user is still signed in", async ({ page }) => {
  await expect(page).not.toHaveURL(/\/login/);
  const names = (await page.context().cookies()).map((cookie) => cookie.name);
  expect(names).toEqual(expect.arrayContaining(["tsqr_at", "tsqr_rt"]));
});

Then("a link {string} is shown next to the message", async ({ page }, text: string) => {
  await expect(page.getByRole("alert").getByRole("link", { name: text, exact: true })).toBeVisible(SLOW);
});

Then("the message {string} is shown", async ({ page }, message: string) => {
  await expect(page.getByText(message).first()).toBeVisible(SLOW);
});

Then("the response body is {string}", async ({ world }, body: string) => {
  expect(world.refreshBody).toBe(body);
});

Then("the response sets the token cookies as httpOnly", async ({ world }) => {
  for (const name of ["tsqr_at", "tsqr_rt"]) {
    const cookie = world.refreshCookies.find((value) => value.startsWith(`${name}=`));
    expect(cookie, `${name} cookie`).toBeDefined();
    expect(cookie).toMatch(/httponly/i);
  }
});
