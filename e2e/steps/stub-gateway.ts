import { spawn } from "node:child_process";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { expect } from "@playwright/test";

export interface StubStack {
  appUrl: string;
  received: { path: string; clientAddress: string | undefined }[];
}

async function listen(server: Server): Promise<number> {
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  return (server.address() as AddressInfo).port;
}

async function freePort(): Promise<number> {
  const server = createServer();
  const port = await listen(server);
  await new Promise((resolve) => server.close(resolve));
  return port;
}

export async function withStubStack(run: (stack: StubStack) => Promise<void>) {
  const received: StubStack["received"] = [];
  const gateway = createServer((request, response) => {
    const clientAddress = request.headers["x-forwarded-for"];
    received.push({ path: request.url ?? "", clientAddress: clientAddress?.toString() });
    response.writeHead(200, { "Content-Type": "application/json" }).end("{}");
  });
  const gatewayPort = await listen(gateway);
  const appPort = await freePort();
  const app = spawn(process.execPath, ["node_modules/next/dist/bin/next", "dev", "-H", "127.0.0.1", "-p", String(appPort)], {
    env: { ...process.env, NODE_ENV: "development", API_URL: `http://127.0.0.1:${gatewayPort}` },
    stdio: "ignore",
  });

  try {
    const appUrl = `http://127.0.0.1:${appPort}`;
    await expect(async () => {
      expect((await fetch(`${appUrl}/login`)).status).toBe(200);
    }).toPass({ timeout: 60_000 });
    await run({ appUrl, received });
  } finally {
    const exited = new Promise((resolve) => app.once("exit", resolve));
    if (app.exitCode === null && app.kill()) await exited;
    gateway.closeAllConnections();
    gateway.close();
  }
}
