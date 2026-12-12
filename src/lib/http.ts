import Anthropic from "@anthropic-ai/sdk";
import { NextResponse } from "next/server";

export function fail(err: unknown) {
  let status = 500;
  let message = err instanceof Error ? err.message : "Unexpected error";
  if (err instanceof Anthropic.AuthenticationError) {
    status = 500;
    message = "Anthropic API key missing or invalid (set ANTHROPIC_API_KEY).";
  } else if (err instanceof Anthropic.RateLimitError) {
    status = 429;
    message = "Rate limited by the model API. Try again in a few seconds.";
  } else if (err instanceof Anthropic.APIError) {
    status = 502;
    message = `Model API error ${err.status}: ${err.message}`;
  }
  console.error(err);
  return NextResponse.json({ error: message }, { status });
}

export function idFrom(params: { id: string }) {
  const id = Number(params.id);
  if (!Number.isInteger(id)) throw new Error("Bad id");
  return id;
}
