import { boundedBody } from "@/lib/request-body";
import { NextResponse } from 'next/server';
import { newId, storeUpload, isAllowedPhotoType, MAX_UPLOAD_BYTES } from '@/lib/uploads';

export const runtime = 'nodejs';

// POST multipart: file, scene  ->  { id, url }
export async function POST(req: Request) {
  const input = await boundedBody(req, MAX_UPLOAD_BYTES + 64 * 1024);
  if (!input) return Response.json({ error: "Request too large" }, { status: 413 });
  const form = await input.formData();
  const file = form.get('file');
  const scene = String(form.get('scene') ?? 'photo').slice(0, 120);
  if (!(file instanceof Blob)) return NextResponse.json({ error: 'no file' }, { status: 400 });
  if (file.size > MAX_UPLOAD_BYTES) return NextResponse.json({ error: 'photo too large (max 15 MB)' }, { status: 413 });
  // The browser picker sends HEIC with an empty type on some systems; keep the old default for that case.
  const mime = (file.type || 'image/jpeg').toLowerCase();
  if (!isAllowedPhotoType(mime)) return NextResponse.json({ error: 'photos only (jpeg, png, webp, gif, heic, avif)' }, { status: 415 });
  const id = newId();
  storeUpload(id, { mime, data: Buffer.from(await file.arrayBuffer()), scene });
  return NextResponse.json({ id, url: `/api/upload/${id}`, scene });
}
