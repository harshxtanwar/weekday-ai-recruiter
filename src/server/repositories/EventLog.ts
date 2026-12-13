import { sql } from "../db";
import type { EventRow, EventType } from "./models";

/** Append-only audit log. Powers the activity timeline and every metric. */
export class EventLog {
  async log(candidateId: number, type: EventType, detail: string) {
    await sql()`insert into events (candidate_id, type, detail) values (${candidateId}, ${type}, ${detail})`;
  }

  async forCandidate(candidateId: number): Promise<EventRow[]> {
    return (await sql()`select * from events where candidate_id = ${candidateId} order by created_at desc, id desc limit 50`) as EventRow[];
  }

  /** Seconds since the candidate's last hang-up, if any. */
  async secondsSinceLastCall(candidateId: number): Promise<number | null> {
    const [row] = (await sql()`select extract(epoch from now() - created_at)::int as s from events
      where candidate_id = ${candidateId} and type = 'call_ended' order by created_at desc limit 1`) as { s: number }[];
    return row?.s ?? null;
  }
}
