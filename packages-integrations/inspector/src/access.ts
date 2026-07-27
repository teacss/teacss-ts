import { BlockList, isIP } from "node:net";

const loopbackAddresses = new BlockList();
loopbackAddresses.addSubnet("127.0.0.0", 8, "ipv4");
loopbackAddresses.addAddress("::1", "ipv6");

function isLoopbackAddress(value: string | undefined): boolean {
  if (!value) return false;
  const address = value.startsWith("[") && value.endsWith("]") ? value.slice(1, -1) : value;
  const family = isIP(address);
  if (!family) return false;
  return loopbackAddresses.check(address, family === 4 ? "ipv4" : "ipv6");
}

function hostnameFromHeader(header: string | undefined): string | undefined {
  if (!header) return undefined;
  const value = header.trim().toLowerCase();
  if (!value) return undefined;
  if (isIP(value)) return value;

  if (value.startsWith("[")) {
    const match = value.match(/^\[([^\]]+)\](?::(\d+))?$/);
    if (!match || !validPort(match[2])) return undefined;
    return match[1];
  }

  const match = value.match(/^([^:]+)(?::(\d+))?$/);
  if (!match || !validPort(match[2])) return undefined;
  return match[1].replace(/\.$/, "");
}

function validPort(port: string | undefined): boolean {
  return port === undefined || Number(port) <= 65_535;
}

export function isInspectorRequestAllowed(hostHeader: string | undefined, remoteAddress: string | undefined): boolean {
  const hostname = hostnameFromHeader(hostHeader);
  const loopbackHost = hostname === "localhost" || isLoopbackAddress(hostname);
  return loopbackHost && isLoopbackAddress(remoteAddress);
}
