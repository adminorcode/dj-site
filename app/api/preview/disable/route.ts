import { draftMode } from 'next/headers';

export async function POST(request: Request) {
  const origin = new URL(request.url).origin;
  (await draftMode()).disable();
  return new Response(null, { status: 307, headers: { Location: origin } });
}