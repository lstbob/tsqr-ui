import { readFile } from "node:fs/promises";
import path from "node:path";
import { expect } from "@playwright/test";
import { Given, When, Then } from "./fixtures";

const ROOT_USERS = ["root", "0"];

Given("the Dockerfile of the web app", async ({ world }) => {
  world.dockerfile = await readFile(path.join(process.cwd(), "Dockerfile"), "utf8");
});

When("the runtime stage is read", async ({ world }) => {
  const lines = world.dockerfile.split(/\r?\n/);
  const lastFrom = lines.map((line) => /^FROM\s/i.test(line.trim())).lastIndexOf(true);
  world.runtimeStage = lines.slice(lastFrom + 1).join("\n");
});

Then("the last USER instruction before the ENTRYPOINT names a user other than root", async ({ world }) => {
  const lines = world.runtimeStage.split(/\r?\n/).map((line) => line.trim());
  const entrypointIndex = lines.findIndex((line) => /^ENTRYPOINT\s/i.test(line));
  expect(entrypointIndex, "the runtime stage has no ENTRYPOINT").toBeGreaterThanOrEqual(0);

  const userLines = lines.slice(0, entrypointIndex).filter((line) => /^USER\s+\S/i.test(line));
  expect(userLines, "the runtime stage has no USER instruction before the ENTRYPOINT").not.toHaveLength(0);

  const user = userLines[userLines.length - 1].split(/\s+/)[1];
  const userName = user.split(":")[0];
  expect(ROOT_USERS, `the last USER instruction names ${user}`).not.toContain(userName);
});

When("the visitor requests the page {string}", async ({ page, world }, pagePath: string) => {
  world.status = (await page.goto(pagePath))?.status();
});

Then("the server answers with status {int}", async ({ world }, status: number) => {
  expect(world.status).toBe(status);
});
