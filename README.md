# Avinash Pulami, portfolio website

A one-page site for Avinash Pulami, licensed Himalayan trekking guide. Plain HTML, no build step, hosted on Vercel.

- `index.html` is the whole site. Contact details and social links are in the `SITE` block at the top of the script.
- `api/drive.js` lists the photos in a Google Drive folder.
- `api/img.js` serves resized copies of those photos through Vercel's CDN.

Until Google Drive is connected, the gallery shows illustrated sample images.

## How the Google Drive gallery works

Avinash puts photos in one shared Google Drive folder:

```
Avinash Portfolio/          <- the main folder (share it as "Anyone with the link: Viewer")
  profile.jpg               <- optional: his portrait, used in the header, Instagram card and contact card
  sunrise-at-poon-hill.jpg  <- photos here go into the "Highlights" album
  Everest/                  <- each sub-folder becomes an album filter on the site
    kala-patthar.jpg
  Annapurna/
  Kathmandu/
```

- The file name becomes the caption (`kala-patthar-sunrise.jpg` becomes "kala patthar sunrise"). To write a proper caption, right-click the photo in Drive, choose File information, then Details, and type a description. The description wins over the file name.
- Newest photos show first. New photos appear on the site within about 5 minutes.
- Album folders named Everest, Annapurna or Kathmandu also feed the matching trek stories.

## One-time setup (about 10 minutes)

### 1. Share the Drive folder
1. In Google Drive, create the folder (for example "Avinash Portfolio") and add photos.
2. Right-click it, choose Share, and under General access pick **Anyone with the link**, role **Viewer**.
3. Open the folder. The URL looks like `https://drive.google.com/drive/folders/1AbCdEf...`. The part after `/folders/` is the **folder ID**. Copy it.

### 2. Create a Google API key
1. Go to https://console.cloud.google.com/ and create a project (any name, e.g. "avinash-site").
2. Open **APIs & Services > Library**, search for **Google Drive API** and click **Enable**.
3. Open **APIs & Services > Credentials**, click **Create credentials > API key**, and copy the key.
4. Click the key, and under **API restrictions** choose **Restrict key** and tick only **Google Drive API**. Save.

The key stays on the server (Vercel environment variables). It is never sent to visitors.

### 3. Add both values to Vercel
In the Vercel project, open **Settings > Environment Variables** and add:

| Name | Value |
| --- | --- |
| `GOOGLE_API_KEY` | the key from step 2 |
| `DRIVE_FOLDER_ID` | the folder ID from step 1 |

Then open **Deployments**, click the three dots on the latest one and choose **Redeploy**.

## Instagram and other socials

Edit the `SITE` block near the top of the script in `index.html`:

```js
instagram: 'walkative.avi',   // username without @
facebook: '', youtube: '', tiktok: '', email: '',
instagramPosts: ['https://www.instagram.com/p/XXXX/'],  // optional posts to embed
```

The Instagram section shows a profile card with a follow button, a QR code to scan, and a grid of his latest Drive photos that links to the profile. Instagram doesn't let a website pull a live feed without a business account token, so real posts are shown by pasting their links into `instagramPosts`. If he later wants a live feed, a free widget such as Behold (behold.so) can be added.

## Deploying

1. Push this folder to a GitHub repository.
2. At https://vercel.com/new, import the repository. No framework, no build command, output directory left as is.
3. Add the two environment variables above and deploy.

## Files in this site

- `index.html` – the whole page (HTML, CSS and JavaScript, no build step).
- `img/` – sample trail photos from Wikimedia Commons (credited in the footer) plus `img/sm/` thumbnails, and `daalbhaat.webp` (the Daal Bhaat Power badge). Avinash's own Drive photos replace the samples automatically once the Drive folder is connected.
- `vendor/motion.js` – Motion (motion.dev, the plain-JS version of Framer Motion), hosted with the site so it loads fast.
- `api/drive.js`, `api/img.js` – Vercel functions that read the Google Drive folder.

To change the WhatsApp number or Instagram username, edit the `SITE` block near the top of the main `<script>` in `index.html`.

## Showing Avinash's real Instagram posts

Instagram doesn't allow websites to read an account's photos directly. The free, official-API way is a feed service:

1. Go to https://behold.so and sign up (free plan is enough).
2. Connect the **@walkative.avi** Instagram account (Avinash logs in once; it must be a Business or Creator account, which is free to switch to in the Instagram app).
3. Create a feed and copy its **JSON feed URL**.
4. Paste it into `instagramFeed: ''` in the `SITE` block of `index.html` and redeploy.

The Instagram section then looks like his profile: profile picture, post/follower counts, bio, and a 3-column grid of his posts (12 at a time, "Show more posts" for the rest), each opening the real post. It refreshes by itself as he posts. Until the feed is connected it shows the reel(s) listed in `instagramPosts`.

### Current setup: SociableKit

The site is set to use the SociableKit Instagram feed (`sociablekitId: '25735303'` in the `SITE` block). It loads when a visitor scrolls near the Instagram section and shows his live posts. How it looks (columns, header, number of posts) is set in the SociableKit dashboard. If the widget can't load, the section falls back to the reel(s) in `instagramPosts`. To use Behold instead, set `instagramFeed` to the Behold JSON URL; that takes priority.
