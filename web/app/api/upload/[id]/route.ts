import { uploads, isAllowedPhotoType } from '@/lib/uploads';

export const runtime = 'nodejs';

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const u = uploads.get(id);
  if (!u) return new Response('not found', { status: 404 });
  return new Response(new Uint8Array(u.data), {
    headers: {
      // Never echo back a type that a browser would run as a document.
      'content-type': isAllowedPhotoType(u.mime) ? u.mime : 'application/octet-stream',
      'x-content-type-options': 'nosniff',
      'content-security-policy': "default-src 'none'; sandbox",
      'cache-control': 'private, max-age=3600',
    },
  });
}
