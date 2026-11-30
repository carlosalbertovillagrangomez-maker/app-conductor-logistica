/** Build-time central origin, retaining the existing API overrides. */
export function apiEndpoint(path, kind = 'stripe', env = import.meta.env || {}) {
  if (!/^\/api\/[a-z0-9/?=&_%.-]+$/i.test(path) || path.includes('..')) throw new Error('Ruta de API inválida');
  const base = String(env.VITE_TRIPLOGIX_API_BASE || (kind === 'auth'
    ? env.VITE_TRIPLOGIX_AUTH_API_BASE : env.VITE_STRIPE_TEST_API_BASE) || '').trim();
  if (!base) return path;
  const url = new URL(base);
  if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash || url.pathname !== '/') {
    throw new Error('El servidor de API debe ser un origen HTTPS válido');
  }
  return url.origin + path;
}
