import type { IncomingMessage, ServerResponse } from "node:http";
import {
  createKismetGuestAuthNextHandlers,
  createKismetGuestAuthServerClient,
} from "@kismet-tech/sdk/next";

const methods = {
  csrf: "GET",
  session: "GET",
  me: "GET",
  challenge: "POST",
  verify: "POST",
  googleStart: "POST",
  googleComplete: "POST",
  refresh: "POST",
  logout: "POST",
  saves: "GET",
} as const;

async function readBody(req: IncomingMessage & { body?: unknown }) {
  if (req.body !== undefined) {
    const text =
      typeof req.body === "string" ? req.body : JSON.stringify(req.body);
    if (Buffer.byteLength(text) > 8192) throw new RangeError();
    return text;
  }
  let size = 0;
  const chunks = [];
  for await (const chunk of req) {
    const buf = Buffer.from(chunk);
    size += buf.length;
    if (size > 8192) throw new RangeError();
    chunks.push(buf);
  }
  return Buffer.concat(chunks).toString();
}

export default async function guest(req: IncomingMessage, res: ServerResponse) {
  res.setHeader("Cache-Control", "private, no-store");
  res.setHeader("Content-Type", "application/json");
  const fail = (status: number, code: string) => {
    res.statusCode = status;
    res.end(JSON.stringify({ code }));
  };
  const origin = process.env.KISMET_GUEST_ORIGIN;
  const serverKey = process.env.KISMET_GUEST_SERVER_KEY;
  const sessionSecret = process.env.KISMET_GUEST_SESSION_SECRET;
  if (!origin || !serverKey || !sessionSecret)
    return fail(503, "GUEST_AUTH_UNCONFIGURED");
  try {
    const url = new URL(req.url || "/", origin);
    if (
      req.headers.host !== new URL(origin).host ||
      (req.headers.origin !== origin &&
        !(
          req.method === "GET" &&
          !req.headers.origin &&
          req.headers["sec-fetch-site"] === "same-origin"
        ))
    )
      return fail(403, "ORIGIN_NOT_ALLOWED");
    const action =
      url.searchParams.get("action") || url.pathname.split("/").pop() || "";
    const slug = url.searchParams.get("slug");
    const savedHome = action === "saves" && !!slug;
    if (
      savedHome
        ? !["PUT", "DELETE"].includes(req.method || "")
        : !Object.hasOwn(methods, action) ||
          req.method !== methods[action as keyof typeof methods]
    )
      return fail(405, "METHOD_NOT_ALLOWED");
    const headers = new Headers({ origin });
    for (const key of ["cookie", "content-type", "x-kismet-csrf"]) {
      const value = req.headers[key];
      if (typeof value === "string") headers.set(key, value);
    }
    let body: string | undefined;
    if (req.method === "POST") {
      body = await readBody(req);
      if (action === "challenge" || action === "verify") {
        const kidSid = /(?:^|;\s*)_kid_sid=(kid_[A-Za-z0-9]{6,40})(?:;|$)/.exec(
          headers.get("cookie") || "",
        )?.[1];
        if (!kidSid) return fail(409, "CANONICAL_SESSION_REQUIRED");
        const input = JSON.parse(body);
        body = JSON.stringify(
          action === "verify"
            ? { challengeId: input.challengeId, code: input.code, kidSid }
            : { email: input.email, kidSid },
        );
      }
    }
    const request = new Request(url, { method: req.method, headers, body });
    const handlers = createKismetGuestAuthNextHandlers({
      client: createKismetGuestAuthServerClient({
        serverKey,
        origin,
        baseUrl: "https://api.ksmt.app/v1",
      }),
      googleReturnPath: "/auth/google/return",
      sessionSecret,
      allowedOrigins: [origin],
      production: origin.startsWith("https://"),
    });
    const result = savedHome
      ? await handlers[req.method === "PUT" ? "save" : "unsave"](request, slug)
      : await handlers[
          action === "saves"
            ? "listSaves"
            : (action as Exclude<keyof typeof methods, "saves">)
        ](request);
    res.statusCode = result.status;
    const cookies = result.headers.getSetCookie();
    if (cookies.length) res.setHeader("Set-Cookie", cookies);
    res.end(await result.text());
  } catch (error) {
    if (error instanceof RangeError) return fail(413, "REQUEST_TOO_LARGE");
    if (error instanceof SyntaxError) return fail(400, "INVALID_INPUT");
    return fail(503, "GUEST_SERVICE_UNAVAILABLE");
  }
}
