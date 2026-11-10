import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';

// Pairs a browser extension with the signed-in ATARA account.
//
// The user never creates, copies or stores a key. The extension generates a
// random challenge, opens /connect-extension?challenge=..., and the signed-in
// page calls `link` — which records the caller's own session token against
// that challenge for two minutes. The extension then calls `claim` (from
// chrome-extension://, so it has no session of its own) and receives the token
// once. Claiming deletes the record, so a link can be used exactly once.
//
// POST body: { action: "link" | "claim", challenge: string }

const LINK_TTL_MS = 2 * 60 * 1000;
const CHALLENGE_RE = /^[A-Za-z0-9-]{16,64}$/;

async function sha256(value) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));
    const action = String(body.action || '');
    const challenge = String(body.challenge || '').trim();

    if (!CHALLENGE_RE.test(challenge)) {
      return Response.json({ error: 'Invalid pairing challenge.' }, { status: 400 });
    }

    const challengeHash = await sha256(challenge);

    if (action === 'link') {
      const user = await base44.auth
        .me()
        .catch((e) => (e.status === 401 || e.status === 403 ? null : Promise.reject(e)));
      if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

      const token = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '').trim();
      if (!token) return Response.json({ error: 'Missing session.' }, { status: 400 });

      // One live pairing per user: drop anything older so no stale token lingers.
      await base44.asServiceRole.entities.ExtensionLink.deleteMany({ user_id: user.id });

      const expiresAt = new Date(Date.now() + LINK_TTL_MS).toISOString();
      await base44.asServiceRole.entities.ExtensionLink.create({
        challenge_hash: challengeHash,
        token,
        user_id: user.id,
        user_email: user.email || '',
        expires_at: expiresAt,
      });

      return Response.json({ ok: true, email: user.email || '', expires_at: expiresAt });
    }

    if (action === 'claim') {
      const links = await base44.asServiceRole.entities.ExtensionLink.filter({ challenge_hash: challengeHash });
      const link = Array.isArray(links) ? links[0] : links && links.items ? links.items[0] : null;

      if (!link) {
        return Response.json(
          { error: 'No pending connection. Open the extension and connect again.' },
          { status: 404 }
        );
      }

      if (!link.expires_at || new Date(link.expires_at).getTime() < Date.now()) {
        await base44.asServiceRole.entities.ExtensionLink.delete(link.id);
        return Response.json({ error: 'Pairing expired. Connect again.' }, { status: 410 });
      }

      const token = link.token;
      const email = link.user_email || '';

      // Single use — the token is removed from the database as it is handed over.
      await base44.asServiceRole.entities.ExtensionLink.delete(link.id);

      return Response.json({ token, email });
    }

    return Response.json({ error: 'Unknown action.' }, { status: 400 });
  } catch (error) {
    console.error('extension-pair failed', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}