'use strict';
// Comprueba una lista de URLs con límite de concurrencia y de tiempo.
// fetch solo dice "fetch failed": el motivo real está en e.cause.code.
const CAUSAS = { ECONNREFUSED: 'conexión rechazada', ENOTFOUND: 'el dominio no existe', ECONNRESET: 'conexión cortada', CERT_HAS_EXPIRED: 'certificado caducado', DEPTH_ZERO_SELF_SIGNED_CERT: 'certificado no válido', UNABLE_TO_VERIFY_LEAF_SIGNATURE: 'certificado no válido' };
function describe(e) { const c = e.cause && e.cause.code; if (c) return CAUSAS[c] || c; return (e.cause && e.cause.message) || e.message; }
async function checkUrl(url, { timeout = 10000, fetchImpl = fetch } = {}) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), timeout);
  try {
    let r = await fetchImpl(url, { method: 'HEAD', redirect: 'follow', signal: ctl.signal, headers: { 'User-Agent': 'enlaces-rotos' } });
    if (r.status === 405 || r.status === 403 || r.status === 501) r = await fetchImpl(url, { method: 'GET', redirect: 'follow', signal: ctl.signal, headers: { 'User-Agent': 'enlaces-rotos' } });
    return { url, status: r.status, ok: r.status >= 200 && r.status < 400 };
  } catch (e) {
    return { url, status: 0, ok: false, error: e.name === 'AbortError' ? 'tiempo agotado' : describe(e) };
  } finally { clearTimeout(t); }
}
async function checkAll(urls, { concurrency = 6, ...opts } = {}) {
  const out = new Array(urls.length);
  let next = 0;
  async function worker() { while (next < urls.length) { const i = next++; out[i] = await checkUrl(urls[i], opts); } }
  await Promise.all(Array.from({ length: Math.min(concurrency, urls.length) }, worker));
  return out;
}
module.exports = { checkUrl, checkAll, describe };
