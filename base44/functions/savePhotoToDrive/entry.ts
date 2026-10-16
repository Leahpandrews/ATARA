import { createClientFromRequest } from 'npm:@base44/sdk@0.8.38';

const DRIVE_ID = '6ad271ebdea90528f56eca33';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const payload = await req.json();
    const { fileName, dataUrl } = payload;
    if (!dataUrl) return Response.json({ error: 'missing dataUrl' }, { status: 400 });

    // Get the current app user's Drive token
    let accessToken;
    try {
      ({ accessToken } = await base44.asServiceRole.connectors.getCurrentAppUserConnection(DRIVE_ID));
    } catch (e) {
      return Response.json({ error: 'drive_not_connected' }, { status: 401 });
    }
    if (!accessToken) return Response.json({ error: 'drive_not_connected' }, { status: 401 });

    // Parse the data URL
    const match = dataUrl.match(/^data:([^;]+);base64,(.*)$/);
    const mime = (match ? match[1] : 'image/jpeg') || 'image/jpeg';
    const b64 = match ? match[2] : dataUrl;
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);

    // Multipart upload to Drive
    const boundary = 'atara_' + Math.random().toString(36).slice(2);
    const metadata = JSON.stringify({
      name: fileName || 'atara-capture.jpg',
      mimeType: mime,
    });
    const pre =
      `--${boundary}\r\n` +
      'Content-Type: application/json; charset=UTF-8\r\n\r\n' +
      metadata + '\r\n' +
      `--${boundary}\r\n` +
      `Content-Type: ${mime}\r\n\r\n`;
    const post = `\r\n--${boundary}--`;

    const enc = new TextEncoder();
    const preBytes = enc.encode(pre);
    const postBytes = enc.encode(post);
    const bodyBytes = new Uint8Array(preBytes.length + bytes.length + postBytes.length);
    bodyBytes.set(preBytes, 0);
    bodyBytes.set(bytes, preBytes.length);
    bodyBytes.set(postBytes, preBytes.length + bytes.length);

    const uploadRes = await fetch(
      'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': `multipart/related; boundary=${boundary}`,
        },
        body: bodyBytes,
      }
    );
    if (!uploadRes.ok) {
      const errText = await uploadRes.text();
      return Response.json({ error: 'drive_upload_failed', details: errText }, { status: 502 });
    }
    const file = await uploadRes.json();

    // The Drive file stays PRIVATE (no `anyone` reader permission) — granting public
    // access would expose the user's personal photos to anyone with the link. Instead,
    // upload a display copy to the app's public storage so it renders in <img> tags.
    let photoUrl = null;
    try {
      const displayFile = new File([bytes], fileName || 'atara-capture.jpg', { type: mime });
      const up = await base44.asServiceRole.integrations.Core.UploadPublicFile({ file: displayFile });
      photoUrl = up?.file_url ?? null;
    } catch (e) {
      // non-fatal — caller falls back to app storage on its own
    }

    return Response.json({
      drive_file_id: file.id,
      photo_url: photoUrl,
      source: 'google_drive',
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});