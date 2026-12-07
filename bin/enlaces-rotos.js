#!/usr/bin/env node
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { extractLinks } = require('../src/extract');
const { checkAll } = require('../src/check');
const { parseDomains, isIgnored, annotation } = require('../src/ignore');

function collect(target) {
  const st = fs.statSync(target);
  if (st.isFile()) return [target];
  const files = [];
  (function walk(d) {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      if (e.name.startsWith('.') || e.name === 'node_modules') continue;
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p);
      else if (/\.(md|markdown|html?)$/i.test(e.name)) files.push(p);
    }
  })(target);
  return files;
}

async function main() {
  const args = process.argv.slice(2);
  const json = args.includes('--json');
  const ignArg = args.find((a) => a.startsWith('--ignorar='));
  const ignored = parseDomains(ignArg ? ignArg.slice('--ignorar='.length) : '');
  const annotate = process.env.GITHUB_ACTIONS === 'true';
  const target = args.find((a) => !a.startsWith('--')) || '.';
  if (!fs.existsSync(target)) { console.error('No existe: ' + target); process.exit(2); }
  const refs = new Map(); // url -> [{file,line}]
  for (const f of collect(target)) {
    for (const { url, line } of extractLinks(fs.readFileSync(f, 'utf8'))) {
      if (!refs.has(url)) refs.set(url, []);
      refs.get(url).push({ file: f, line });
    }
  }
  const all = [...refs.keys()];
  const urls = all.filter((u) => !isIgnored(u, ignored));
  const skipped = all.length - urls.length;
  if (!urls.length) { console.log('No hay enlaces http(s) que comprobar' + (skipped ? ' (ignorados: ' + skipped + ').' : '.')); return; }
  const res = await checkAll(urls);
  const broken = res.filter((r) => !r.ok);
  if (json) console.log(JSON.stringify({ total: res.length, ignorados: skipped, rotos: broken.map((b) => ({ ...b, en: refs.get(b.url) })) }, null, 2));
  else {
    console.log('Comprobados: ' + res.length + ' · rotos: ' + broken.length + (skipped ? ' · ignorados: ' + skipped : ''));
    for (const b of broken) {
      console.log('✕ ' + b.url + '  (' + (b.error || 'HTTP ' + b.status) + ')');
      for (const r of refs.get(b.url)) console.log('    ' + r.file + ':' + r.line);
    }
    if (annotate) for (const b of broken) for (const r of refs.get(b.url)) console.log(annotation({ ...r, url: b.url, motivo: b.error || 'HTTP ' + b.status }));
  }
  process.exit(broken.length ? 1 : 0);
}
main().catch((e) => { console.error('Error: ' + e.message); process.exit(2); });
