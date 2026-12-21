// Fetches a Roblox headshot for the listed helpers only.
const ALLOWED = new Set(['11751004390', '4989118227']);

export default {
  async fetch(request) {
    const id = new URL(request.url).searchParams.get('id');
    if (!ALLOWED.has(id)) return new Response('Unknown helper', { status: 404 });
    try {
      const info = await fetch(`https://thumbnails.roblox.com/v1/users/avatar-headshot?userIds=${id}&size=150x150&format=Png`);
      const url = (await info.json()).data?.[0]?.imageUrl;
      const image = await fetch(url);
      if (!image.ok) throw new Error('image failed');
      return new Response(await image.arrayBuffer(), {
        headers: { 'Content-Type': 'image/png', 'Cache-Control': 'public, max-age=3600' }
      });
    } catch {
      return new Response('Avatar unavailable', { status: 502 });
    }
  }
};
