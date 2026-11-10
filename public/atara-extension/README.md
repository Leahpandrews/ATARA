# ATARA — Save to inbox (Chrome extension)

Save the page you're reading, its highlighted text and an optional note straight to your ATARA inbox.

## How signing in works

There is no API key, no token to copy and nothing to configure.

1. Press **Connect to ATARA** in the extension.
2. A tab opens on `/connect-extension?challenge=...`. If you're not signed in, sign in normally (email or Google).
3. The page links your account to this extension's challenge. The extension claims it and stores the
   connection in its own local storage.

The pair is single-use, expires in two minutes, and is deleted the moment the extension claims it.
If your ATARA session ends, the extension shows **Connect** again — one click, still nothing to paste.

## Install it locally (before publishing)

1. Download this folder to your computer.
2. Open `chrome://extensions`.
3. Turn on **Developer mode** (top right).
4. Click **Load unpacked** and select this folder.
5. Pin the extension, open any page, and press **Connect to ATARA**.

## Publish to the Chrome Web Store

1. Zip the contents of this folder (not the folder itself): `manifest.json` must sit at the zip root.
2. Go to the Chrome Web Store Developer Dashboard and create a new item.
3. Upload the zip, fill in the listing (name, description, at least one 1280x800 screenshot).
4. In **Privacy practices**, declare why the extension needs `activeTab`, `scripting` and `storage`:
   it reads the current page's title, URL and selection only when you press Save, and sends them to your
   own ATARA account. Justify the single host permission (`https://atara.base44.app/*`) as the API it talks to.
   Provide a public privacy policy page (your app's `/privacy` works).
5. Submit for review. Reviews for extensions that read page content typically take a few days.

## What it sends

Only when you press **Save to inbox**, the extension sends the page title, URL, your highlighted text and
your note to your own ATARA account through the app's existing capture endpoint, so the thought is
interpreted, filed and counted exactly like an in-app capture. Nothing is sent in the background.
