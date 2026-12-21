const USER_LOOKUP_URL = 'https://repblox.co/apisite/users/v1/usernames/users';

function getSetCookieHeaders(headers) {
  if (typeof headers.getSetCookie === 'function') return headers.getSetCookie();
  const combined = headers.get('set-cookie');
  return combined ? combined.split(/,(?=\s*[^;,]+=)/) : [];
}

function getCookieHeader(headers) {
  return getSetCookieHeaders(headers)
    .map((cookie) => cookie.split(';', 1)[0])
    .filter(Boolean)
    .join('; ');
}

export async function lookupRepbloxUsername(username) {
  const body = JSON.stringify({ usernames: [username], excludeBannedUsers: true });
  const headers = {
    'Content-Type': 'application/json',
    Origin: 'https://repblox.co',
    Referer: 'https://repblox.co/'
  };
  const firstResponse = await fetch(USER_LOOKUP_URL, {
    method: 'POST',
    headers,
    body,
    signal: AbortSignal.timeout(8000)
  });

  let response = firstResponse;
  if (firstResponse.status === 403) {
    const csrfToken = firstResponse.headers.get('x-csrf-token');
    const cookies = getCookieHeader(firstResponse.headers);
    if (!csrfToken || !cookies) throw new Error('Repblox did not provide a verification token.');
    response = await fetch(USER_LOOKUP_URL, {
      method: 'POST',
      headers: { ...headers, 'x-csrf-token': csrfToken, Cookie: cookies },
      body,
      signal: AbortSignal.timeout(8000)
    });
  }

  if (!response.ok) throw new Error(`Repblox username lookup returned ${response.status}.`);
  const result = await response.json();
  const user = Array.isArray(result.data) ? result.data[0] : result.data;
  if (!user || !Number.isSafeInteger(user.id) || typeof user.name !== 'string') return null;
  return { username: user.name };
}
