import { revalidatePath, revalidateTag } from 'next/cache';

const modelTags: Record<string, string[]> = {
  'site-setting': ['site-settings'],
  homepage: ['homepage'],
  track: ['tracks'],
  'gallery-item': ['gallery'],
  'press-kit': ['press-kit'],
  'press-asset': ['press-kit'],
};

function safeEqual(left: string, right: string): boolean {
  const size = Math.max(left.length, right.length);
  let difference = left.length ^ right.length;
  for (let index = 0; index < size; index += 1) {
    difference |= (left.charCodeAt(index) || 0) ^ (right.charCodeAt(index) || 0);
  }
  return difference === 0;
}

export async function POST(request: Request) {
  const expected = process.env.STRAPI_WEBHOOK_SECRET;
  const provided = request.headers.get('x-strapi-webhook-secret') ?? '';
  if (!expected || !safeEqual(provided, expected)) {
    return Response.json({ ok: false }, { status: 401 });
  }

  let payload: { model?: string; uid?: string };
  try {
    payload = (await request.json()) as { model?: string; uid?: string };
  } catch {
    return Response.json({ ok: false, error: 'invalid-payload' }, { status: 400 });
  }

  const model = payload.model ?? payload.uid?.split('.').at(-1);
  const tags = model ? modelTags[model] : undefined;
  if (!tags) {
    return Response.json({ ok: true, revalidated: [] });
  }

  for (const tag of tags) await revalidateTag(tag, 'max');
  if (tags.some((tag) => ['homepage', 'tracks', 'gallery', 'site-settings'].includes(tag))) {
    await revalidatePath('/');
  }
  if (tags.some((tag) => ['press-kit', 'site-settings'].includes(tag))) {
    await revalidatePath('/presskit');
  }

  return Response.json({ ok: true, revalidated: tags });
}