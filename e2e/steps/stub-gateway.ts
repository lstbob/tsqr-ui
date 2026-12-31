import { spawn } from "node:child_process";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { expect } from "@playwright/test";

export type StubAction = "join" | "switch" | "leave";

export interface StubCommunity {
  id: number;
  name: string;
  statusName: string;
}

export interface StubMembership {
  communityId: number;
  joinedAt: string;
}

export interface StubState {
  scripted: boolean;
  role: string;
  communities: StubCommunity[];
  memberships: StubMembership[];
  activeId: number | null;
  tokenCommunityId: number | null;
  pendingId: number | null;
  pendingLeave: boolean;
  refreshFailures: number[];
  refreshesSincePending: number;
  refreshesBeforeSync: number;
  neverSync: boolean;
  errors: Partial<Record<StubAction, { status: number; code: string }>>;
}

export interface StubCall {
  method: string;
  path: string;
  body: string;
  clientAddress: string | undefined;
}

export interface StubStack {
  appUrl: string;
  received: StubCall[];
  state: StubState;
  reset(): void;
}

export const newStubState = (): StubState => ({
  scripted: false,
  role: "Member",
  communities: [],
  memberships: [],
  activeId: null,
  tokenCommunityId: null,
  pendingId: null,
  pendingLeave: false,
  refreshFailures: [],
  refreshesSincePending: 0,
  refreshesBeforeSync: 0,
  neverSync: false,
  errors: {},
});

export function communityByName(state: StubState, name: string, statusName = "Active"): StubCommunity {
  let community = state.communities.find((c) => c.name === name);
  if (!community) {
    community = { id: state.communities.length + 1, name, statusName };
    state.communities.push(community);
  }
  return community;
}

export function actionOf(call: Pick<StubCall, "method" | "path">): StubAction | null {
  const path = call.path.split("?")[0];
  if (call.method === "GET" || call.method === "HEAD") return null;
  if (!path.startsWith("/api/communities")) return null;
  if (call.method === "DELETE" || /leave/i.test(path)) return "leave";
  if (/active|switch|activate/i.test(path) || call.method === "PUT" || call.method === "PATCH") return "switch";
  return call.method === "POST" ? "join" : null;
}

const base64Url = (value: object) => Buffer.from(JSON.stringify(value)).toString("base64url");

function unsignedToken(state: StubState): string {
  const claims: Record<string, unknown> = { sub: "stub-user", role: state.role };
  if (state.tokenCommunityId !== null) claims.community_id = String(state.tokenCommunityId);
  return `${base64Url({ alg: "none", typ: "JWT" })}.${base64Url(claims)}.stub`;
}

function nextToken(state: StubState): string {
  if (state.pendingId !== null || state.pendingLeave) {
    state.refreshesSincePending++;
    if (!state.neverSync && state.refreshesSincePending > state.refreshesBeforeSync) {
      state.tokenCommunityId = state.pendingId;
      state.pendingId = null;
      state.pendingLeave = false;
    }
  }
  return unsignedToken(state);
}

function communityJson(community: StubCommunity) {
  return {
    id: community.id,
    name: community.name,
    description: "A stub community",
    neighbourhood: "Centre",
    city: "Sofia",
    country: "Bulgaria",
    contactEmail: "",
    contactPhone: "",
    status: community.statusName === "Active" ? 1 : 0,
    statusName: community.statusName,
    createdAt: "2026-01-01T00:00:00Z",
  };
}

function applyAction(state: StubState, action: StubAction, call: StubCall): number {
  const fromPath = /^\/api\/communities\/(?:memberships\/(?:me\/)?)?(\d+)/.exec(call.path.split("?")[0]);
  let id = fromPath ? Number(fromPath[1]) : NaN;
  if (Number.isNaN(id)) {
    try {
      id = Number(JSON.parse(call.body).communityId);
    } catch {
      id = NaN;
    }
  }
  if (action === "leave") {
    state.memberships = state.memberships.filter((m) => m.communityId !== id);
    if (state.activeId === id) state.activeId = null;
    if (state.tokenCommunityId === id) {
      state.pendingLeave = true;
      state.refreshesSincePending = 0;
    }
    return 204;
  }
  if (action === "join" && !state.memberships.some((m) => m.communityId === id)) {
    state.memberships.push({ communityId: id, joinedAt: "2026-12-01T09:00:00Z" });
  }
  state.activeId = id;
  state.pendingId = id;
  state.refreshesSincePending = 0;
  return action === "join" ? 201 : 200;
}

function handle(stack: StubStack, call: StubCall): { status: number; body?: unknown } {
  const state = stack.state;
  if (!state.scripted) return { status: 200, body: {} };
  const path = call.path.split("?")[0];

  if (path === "/api/auth/me") return { status: 200, body: { fullName: "Stub User", role: state.role } };
  if (path === "/api/auth/refresh" && call.method === "POST") {
    const failure = state.refreshFailures.shift();
    if (failure) return { status: failure, body: {} };
    return { status: 200, body: { accessToken: nextToken(state), refreshToken: "stub-rt", expiresIn: 900 } };
  }

  const action = actionOf(call);
  if (action) {
    const error = state.errors[action];
    if (error) return { status: error.status, body: { code: error.code, error: error.code } };
    return { status: applyAction(state, action, call), body: {} };
  }

  if (call.method === "GET" && /^\/api\/communities\/memberships/.test(path)) {
    const page = Number(new URLSearchParams(call.path.split("?")[1] ?? "").get("page") ?? "1");
    const items =
      page > 1
        ? []
        : state.memberships.map((m) => ({
            communityId: m.communityId,
            communityName: state.communities.find((c) => c.id === m.communityId)?.name ?? "",
            joinedAt: m.joinedAt,
            isActive: m.communityId === state.activeId,
          }));
    return { status: 200, body: { items, totalCount: state.memberships.length, page, pageSize: 50, totalPages: 1 } };
  }

  const detail = /^\/api\/communities\/(\d+)$/.exec(path);
  if (call.method === "GET" && detail) {
    const community = state.communities.find((c) => c.id === Number(detail[1]));
    return community ? { status: 200, body: communityJson(community) } : { status: 404, body: {} };
  }

  return { status: 200, body: {} };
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
  const stack: StubStack = {
    appUrl: "",
    received,
    state: newStubState(),
    reset() {
      received.length = 0;
      stack.state = newStubState();
    },
  };
  const gateway = createServer((request, response) => {
    const chunks: Buffer[] = [];
    request.on("data", (chunk: Buffer) => chunks.push(chunk));
    request.on("end", () => {
      const call: StubCall = {
        method: request.method ?? "GET",
        path: request.url ?? "",
        body: Buffer.concat(chunks).toString("utf8"),
        clientAddress: request.headers["x-forwarded-for"]?.toString(),
      };
      received.push(call);
      const { status, body } = handle(stack, call);
      if (status === 204) {
        response.writeHead(204).end();
        return;
      }
      response.writeHead(status, { "Content-Type": "application/json" }).end(JSON.stringify(body ?? {}));
    });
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
    stack.appUrl = appUrl;
    await run(stack);
  } finally {
    const exited = new Promise((resolve) => app.once("exit", resolve));
    if (app.exitCode === null && app.kill()) await exited;
    gateway.closeAllConnections();
    gateway.close();
  }
}
