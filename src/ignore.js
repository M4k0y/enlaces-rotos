'use strict';
// Filtra URLs por dominio y da formato a las anotaciones de GitHub Actions. Lógica pura.

// "a.com, b.org" -> ['a.com','b.org'] (minúsculas, sin protocolo ni barra final).
function parseDomains(text) {
  return String(text || '')
    .split(/[,\s]+/)
    .map((d) => d.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/.*$/, '').replace(/^\*\./, ''))
    .filter(Boolean);
}

// true si el host de la URL es el dominio o un subdominio suyo (no "casi iguales").
function isIgnored(url, domains) {
  if (!domains.length) return false;
  let host;
  try { host = new URL(url).hostname.toLowerCase(); } catch { return false; }
  return domains.some((d) => host === d || host.endsWith('.' + d));
}

// Escapes de los comandos de flujo de trabajo de GitHub Actions.
const escData = (s) => String(s).replace(/%/g, '%25').replace(/\r/g, '%0D').replace(/\n/g, '%0A');
const escProp = (s) => escData(s).replace(/:/g, '%3A').replace(/,/g, '%2C');

function annotation({ file, line, url, motivo }) {
  return '::error file=' + escProp(file) + ',line=' + line + ',title=Enlace roto::' + escData(url + ' (' + motivo + ')');
}

module.exports = { parseDomains, isIgnored, annotation };
