import { sql } from "../db";
import type { Job } from "./models";

export class JobRepository {
  async list(): Promise<Job[]> {
    return (await sql()`select * from jobs order by created_at desc`) as Job[];
  }

  async get(id: number): Promise<Job | null> {
    const [row] = (await sql()`select * from jobs where id = ${id}`) as Job[];
    return row ?? null;
  }

  async create(input: Pick<Job, "company" | "role" | "location" | "jd" | "extra_questions">): Promise<number> {
    const [row] = (await sql()`insert into jobs (company, role, location, jd, extra_questions)
      values (${input.company}, ${input.role}, ${input.location}, ${input.jd}, ${JSON.stringify(input.extra_questions)})
      returning id`) as { id: number }[];
    return row.id;
  }
}
