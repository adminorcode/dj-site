import { draftMode } from 'next/headers';

const allowedPaths = new Set(['/', '/presskit']);
const encoder = new TextEncoder();

function signatureBytes(value: string): Uint8Array | null {
  if (!/^[a-f0-9]{64}$/i.test(value)) return null;
  return Uint8Array.from(value.match(/.{2}/g) ?? [], (byte) => Number.parseInt(byte, 16));
}

async function verifySignature(
  secret: string,
  path: string,
  expires: number,
  signature: string,
): Promise<boolean> {
  const bytes = signatureBytes(signature);
  if (!bytes) return false;
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['verify'],
  );
  return crypto.subtle.verify(
    'HMAC',
    key,
    bytes,
    encoder.encode(`${expires}:${path}`),
  );
}

export async function POST(request: Request) {
  const secret = process.env.STRAPI_PREVIEW_SECRET;
  const expires = Number(request.headers.get('x-preview-expires'));
  const signature = request.headers.get('x-preview-signature') ?? '';

  let payload: { path?: string };
  try {
    payload = (await request.json()) as { path?: string };
  } catch {
    return Response.json({ ok: false, error: 'invalid-payload' }, { status: 400 });
  }

  const path = payload.path;
  const now = Math.floor(Date.now() / 1000);
  if (
    !secret ||
    typeof path !== 'string' ||
    !allowedPaths.has(path) ||
    !Number.isInteger(expires) ||
    expires <= now ||
    expires > now + 300 ||
    !(await verifySignature(secret, path, expires, signature))
  ) {
    return Response.json({ ok: false }, { status: 401 });
  }

  (await draftMode()).enable();
  return new Response(null, { status: 307, headers: { Location: path } });
}