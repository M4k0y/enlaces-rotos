'use strict';
// Extrae enlaces http(s) de texto Markdown o HTML. Lógica pura.
function extractLinks(text) {
  const found = new Map();
  const add = (url, line) => {
    url = url.replace(/[)>.,;:'"\]]+$/, '');
    if (/^https?:\/\//i.test(url) && !found.has(url)) found.set(url, line);
  };
  const lines = String(text).split('\n');
  lines.forEach((ln, i) => {
    for (const m of ln.matchAll(/\]\((https?:\/\/[^\s)]+)\)/g)) add(m[1], i + 1);
    for (const m of ln.matchAll(/(?:href|src)=["'](https?:\/\/[^"']+)["']/gi)) add(m[1], i + 1);
    for (const m of ln.matchAll(/<(https?:\/\/[^>\s]+)>/g)) add(m[1], i + 1);
    for (const m of ln.matchAll(/(?:^|\s)(https?:\/\/[^\s<>()"']+)/g)) add(m[1], i + 1);
  });
  return [...found].map(([url, line]) => ({ url, line }));
}
module.exports = { extractLinks };
