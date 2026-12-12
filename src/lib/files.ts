import { get, put } from "@vercel/blob";

/** Private Blob storage: resumes and call recordings are never public URLs. */
export async function saveFile(pathname: string, body: Buffer | Blob, contentType: string) {
  await put(pathname, body, { access: "private", contentType, addRandomSuffix: false, allowOverwrite: true });
  return pathname;
}

export async function readFile(pathname: string): Promise<{ data: Buffer; contentType: string } | null> {
  const res = await get(pathname, { access: "private" });
  if (!res || res.statusCode !== 200) return null;
  const data = Buffer.from(await new Response(res.stream).arrayBuffer());
  return { data, contentType: res.blob.contentType };
}

/** Serves a buffer with HTTP Range support so <audio> can seek. */
export function serve(data: Buffer, contentType: string, req: Request) {
  const range = req.headers.get("range");
  const base = { "content-type": contentType, "accept-ranges": "bytes", "cache-control": "private, max-age=300" };
  if (range) {
    const m = /bytes=(\d*)-(\d*)/.exec(range);
    const start = m?.[1] ? Number(m[1]) : 0;
    const end = m?.[2] ? Math.min(Number(m[2]), data.length - 1) : data.length - 1;
    return new Response(new Uint8Array(data.subarray(start, end + 1)), {
      status: 206,
      headers: { ...base, "content-range": `bytes ${start}-${end}/${data.length}`, "content-length": String(end - start + 1) },
    });
  }
  return new Response(new Uint8Array(data), { headers: { ...base, "content-length": String(data.length) } });
}
