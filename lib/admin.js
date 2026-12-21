// Keep the legacy query parameter for existing read-only footprints links.
export function isAdmin(request, { ADMIN_TOKEN }) {
  if (!ADMIN_TOKEN) return false;
  const auth = request.headers.get('Authorization');
  if (auth) return auth === 'Bearer ' + encodeURIComponent(ADMIN_TOKEN);
  return request.method === 'GET' && new URL(request.url).searchParams.get('token') === ADMIN_TOKEN;
}
