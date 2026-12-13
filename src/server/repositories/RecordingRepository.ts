import { sql } from "../db";
import type { Recording } from "./models";

export class RecordingRepository {
  async forCandidate(candidateId: number): Promise<Recording[]> {
    return (await sql()`select * from recordings where candidate_id = ${candidateId} order by created_at desc`) as Recording[];
  }

  async get(id: number): Promise<Recording | null> {
    const [r] = (await sql()`select * from recordings where id = ${id}`) as Recording[];
    return r ?? null;
  }

  async create(r: Omit<Recording, "id" | "created_at">): Promise<number> {
    const [row] = (await sql()`insert into recordings (candidate_id, path, content_type, duration_sec, source)
      values (${r.candidate_id}, ${r.path}, ${r.content_type}, ${r.duration_sec}, ${r.source}) returning id`) as { id: number }[];
    return row.id;
  }
}
