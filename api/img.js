// Serves a resized copy of one Drive photo through Vercel's CDN.
// This avoids Google's hot-link blocks and keeps the page fast.
export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id') || '';
  const w = Math.min(Math.max(parseInt(searchParams.get('w'), 10) || 1200, 200), 2400);
  if (!/^[\w-]{10,}$/.test(id)) return new Response('Bad id', { status: 400 });

  const key = process.env.GOOGLE_API_KEY;
  const meta = await fetch(
    `https://www.googleapis.com/drive/v3/files/${id}?fields=thumbnailLink,mimeType,parents&supportsAllDrives=true&key=${key}`,
  );
  if (!meta.ok) return new Response('Not found', { status: 404 });
  const { thumbnailLink, mimeType, parents = [] } = await meta.json();

  // Only serve photos that live in Avinash's folder (or one level of album folders below it).
  const root = process.env.DRIVE_FOLDER_ID;
  let inside = parents.includes(root);
  if (!inside && parents[0]) {
    const p = await fetch(`https://www.googleapis.com/drive/v3/files/${parents[0]}?fields=parents&supportsAllDrives=true&key=${key}`);
    inside = p.ok && ((await p.json()).parents || []).includes(root);
  }
  if (!inside) return new Response('Not found', { status: 404 });

  if (!thumbnailLink || !String(mimeType).startsWith('image/')) return new Response('Not an image', { status: 404 });

  const img = await fetch(thumbnailLink.replace(/=s\d+$/, '') + `=s${w}`);
  if (!img.ok) return new Response('Image unavailable', { status: 502 });
  return new Response(img.body, {
    headers: {
      'Content-Type': img.headers.get('content-type') || 'image/jpeg',
      'Cache-Control': 'public, max-age=86400, s-maxage=31536000, immutable',
    },
  });
}
