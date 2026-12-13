import Anthropic from "@anthropic-ai/sdk";
import { NextResponse } from "next/server";
import { NotFoundError } from "./services/CandidateService";

/** Maps any error to a JSON response with the right status. Typed SDK errors, never string matching. */
export function fail(err: unknown) {
  if (err instanceof NotFoundError) return NextResponse.json({ error: err.message }, { status: 404 });
  if (err instanceof Anthropic.AuthenticationError) return NextResponse.json({ error: "AI key missing or invalid" }, { status: 500 });
  if (err instanceof Anthropic.RateLimitError) return NextResponse.json({ error: "AI rate limited, try again shortly" }, { status: 429 });
  if (err instanceof Anthropic.APIError) return NextResponse.json({ error: `AI error ${err.status}` }, { status: 502 });
  console.error(err);
  return NextResponse.json({ error: err instanceof Error ? err.message : "Unexpected error" }, { status: 500 });
}

export function parseId(raw: string): number {
  const id = Number(raw);
  if (!Number.isInteger(id) || id <= 0) throw new NotFoundError("Bad id");
  return id;
}

/** Wraps a route handler with error mapping. */
export function route<C>(fn: (req: Request, ctx: C) => Promise<Response>) {
  return async (req: Request, ctx: C) => {
    try {
      return await fn(req, ctx);
    } catch (e) {
      return fail(e);
    }
  };
}
