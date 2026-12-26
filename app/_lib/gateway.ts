import { headers } from "next/headers";
import { getGatewayUrl } from "@lib/config";

const CLIENT_ADDRESS_HEADER = "x-forwarded-for";

// The gateway and autheo limit requests per client address. Without this header, all users count as one client.
export async function fetchGateway(path: string, init: RequestInit = {}): Promise<Response> {
  const clientAddress = (await headers()).get(CLIENT_ADDRESS_HEADER);
  const requestHeaders = new Headers(init.headers);
  if (clientAddress) requestHeaders.set(CLIENT_ADDRESS_HEADER, clientAddress);

  return fetch(`${getGatewayUrl()}${path}`, { ...init, headers: requestHeaders });
}
