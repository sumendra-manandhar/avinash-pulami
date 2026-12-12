// Lists the photos in Avinash's public Google Drive folder.
// Each sub-folder becomes an album; photos in the main folder go to "Highlights".
// A photo named "profile.jpg" (or .png/.webp) in the main folder becomes his portrait.
// Needs two environment variables in Vercel: GOOGLE_API_KEY and DRIVE_FOLDER_ID.

const API = 'https://www.googleapis.com/drive/v3/files';
const FIELDS = 'nextPageToken,files(id,name,mimeType,description,createdTime,imageMediaMetadata(width,height))';

async function list(q, key) {
  const out = [];
  let pageToken = '';
  do {
    const url = new URL(API);
    url.search = new URLSearchParams({
      q, key, fields: FIELDS, pageSize: '1000', orderBy: 'createdTime desc',
      supportsAllDrives: 'true', includeItemsFromAllDrives: 'true',
      ...(pageToken ? { pageToken } : {}),
    });
    const r = await fetch(url);
    if (!r.ok) throw new Error(`Drive API ${r.status}: ${await r.text()}`);
    const j = await r.json();
    out.push(...(j.files || []));
    pageToken = j.nextPageToken || '';
  } while (pageToken);
  return out;
}

const tidy = (name) => name.replace(/\.[a-z0-9]+$/i, '').replace(/^\d+[\s._-]*/, '').replace(/[_-]+/g, ' ').trim();

const photo = (f) => ({
  id: f.id,
  caption: (f.description || '').trim() || tidy(f.name),
  w: f.imageMediaMetadata?.width || null,
  h: f.imageMediaMetadata?.height || null,
  created: f.createdTime,
});

const images = (parent) => `'${parent}' in parents and mimeType contains 'image/' and trashed = false`;

export async function GET() {
  const key = process.env.GOOGLE_API_KEY;
  const root = process.env.DRIVE_FOLDER_ID;
  if (!key || !root) {
    return Response.json({ configured: false, albums: [] });
  }
  try {
    const [folders, rootFiles] = await Promise.all([
      list(`'${root}' in parents and mimeType = 'application/vnd.google-apps.folder' and trashed = false`, key),
      list(images(root), key),
    ]);
    const profileFile = rootFiles.find((f) => /^profile\./i.test(f.name));
    const highlights = rootFiles.filter((f) => f !== profileFile).map(photo);
    const albums = await Promise.all(
      folders
        .sort((a, b) => a.name.localeCompare(b.name))
        .map(async (f) => ({ name: f.name, photos: (await list(images(f.id), key)).map(photo) })),
    );
    if (highlights.length) albums.unshift({ name: 'Highlights', photos: highlights });
    return Response.json(
      {
        configured: true,
        updated: new Date().toISOString(),
        profile: profileFile ? profileFile.id : null,
        albums: albums.filter((a) => a.photos.length),
      },
      // Vercel's CDN keeps the list for 5 minutes, so new Drive photos show up within ~5 min.
      { headers: { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=86400' } },
    );
  } catch (err) {
    console.error(err);
    return Response.json({ configured: true, error: 'Could not read the Drive folder', albums: [] }, { status: 502 });
  }
}
