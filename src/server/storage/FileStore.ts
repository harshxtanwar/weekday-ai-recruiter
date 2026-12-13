import { get, put } from "@vercel/blob";

/** Private Vercel Blob storage. Resumes and call recordings never get public URLs; they stream through our API. */
export class FileStore {
  async save(pathname: string, body: Buffer, contentType: string): Promise<string> {
    await put(pathname, body, { access: "private", contentType, addRandomSuffix: false, allowOverwrite: true });
    return pathname;
  }

  async read(pathname: string): Promise<{ data: Buffer; contentType: string } | null> {
    const res = await get(pathname, { access: "private" });
    if (!res || res.statusCode !== 200) return null;
    return { data: Buffer.from(await new Response(res.stream).arrayBuffer()), contentType: res.blob.contentType };
  }

  /** HTTP response with Range support, so <audio> can seek and PDFs stream. */
  static respond(data: Buffer, contentType: string, req: Request): Response {
    const headers = { "content-type": contentType, "accept-ranges": "bytes", "cache-control": "private, max-age=300" };
    const m = /bytes=(\d*)-(\d*)/.exec(req.headers.get("range") ?? "");
    if (!m) return new Response(new Uint8Array(data), { headers: { ...headers, "content-length": String(data.length) } });
    const start = m[1] ? Number(m[1]) : 0;
    const end = m[2] ? Math.min(Number(m[2]), data.length - 1) : data.length - 1;
    return new Response(new Uint8Array(data.subarray(start, end + 1)), {
      status: 206,
      headers: { ...headers, "content-range": `bytes ${start}-${end}/${data.length}`, "content-length": String(end - start + 1) },
    });
  }
}
