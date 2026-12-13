import { NextResponse } from "next/server";
import { resumeAgent } from "@/server/container";
import { route } from "@/server/http";

/** Resume sweep. In production a scheduler calls this every 3 hours; admins can also run it from the team page. */
export const POST = route(async () => NextResponse.json(await resumeAgent.sweep()));
