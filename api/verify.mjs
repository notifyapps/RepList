import { assertAccessConfigured, clearAccessCookie, issueAccessCookie } from '../backend/access.mjs';
import { lookupRepbloxUsername } from '../backend/repblox.mjs';

function jsonResponse(data, status, cookie = clearAccessCookie()) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'Set-Cookie': cookie,
      'X-Content-Type-Options': 'nosniff'
    }
  });
}

export default {
  async fetch(request) {
    if (request.method !== 'POST') {
      return jsonResponse({ error: 'Use POST to verify a username.' }, 405);
    }
    if (!process.env.EXTENSION_BLOB_PATH) {
      return jsonResponse({ error: 'The extension download is not configured yet.' }, 503);
    }
    try {
      assertAccessConfigured();
    } catch {
      return jsonResponse({ error: 'Download access is not configured yet.' }, 503);
    }

    try {
      if (Buffer.byteLength(await request.clone().text(), 'utf8') > 2048) {
        return jsonResponse({ error: 'The request is too large.' }, 413);
      }
      const body = await request.json();
      const username = typeof body?.username === 'string' ? body.username.trim() : '';
      if (!/^[A-Za-z0-9_]{3,32}$/.test(username)) {
        return jsonResponse({ error: 'Enter a Repblox username with 3–32 letters, numbers, or underscores.' }, 400);
      }

      const user = await lookupRepbloxUsername(username);
      if (!user) return jsonResponse({ error: 'We could not find that Repblox username.' }, 404);
      return jsonResponse(
        { username: user.username },
        200,
        issueAccessCookie()
      );
    } catch (error) {
      if (error instanceof SyntaxError) {
        return jsonResponse({ error: 'Send a valid JSON request.' }, 400);
      }
      if (error.name === 'TimeoutError' || error.name === 'AbortError') {
        console.error('Repblox username verification timed out.');
        return jsonResponse({ error: 'Repblox verification timed out. Please try again.' }, 504);
      }
      console.error('Repblox username verification failed:', error.message);
      return jsonResponse({ error: 'Repblox verification is temporarily unavailable. Please try again.' }, 502);
    }
  }
};
