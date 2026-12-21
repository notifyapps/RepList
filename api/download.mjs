import { get } from '@vercel/blob';
import { hasValidAccess } from '../backend/access.mjs';

function jsonResponse(data, status) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff'
    }
  });
}

export default {
  async fetch(request) {
    if (request.method !== 'GET') {
      return jsonResponse({ error: 'Use GET to download the extension.' }, 405);
    }
    if (!process.env.EXTENSION_BLOB_PATH) {
      return jsonResponse({ error: 'The extension download is not configured yet.' }, 503);
    }

    try {
      if (!hasValidAccess(request)) {
        return jsonResponse({ error: 'Verify a Repblox username before downloading.' }, 403);
      }
      const result = await get(process.env.EXTENSION_BLOB_PATH, { access: 'private' });
      if (!result || result.statusCode !== 200 || !result.stream) {
        return jsonResponse({ error: 'The extension package is currently unavailable.' }, 503);
      }

      const headers = new Headers({
        'Content-Type': 'application/zip',
        'Content-Disposition': 'attachment; filename="RepList-extension.zip"',
        'Cache-Control': 'private, no-store',
        'X-Content-Type-Options': 'nosniff'
      });
      headers.set('Content-Length', String(result.blob.size));
      return new Response(result.stream, { status: 200, headers });
    } catch (error) {
      if (error.message.includes('ACCESS_TOKEN_SECRET')) {
        return jsonResponse({ error: 'Download access is not configured yet.' }, 503);
      }
      console.error('Private extension retrieval failed:', error.name || 'storage error');
      return jsonResponse({ error: 'The extension package is currently unavailable.' }, 503);
    }
  }
};
