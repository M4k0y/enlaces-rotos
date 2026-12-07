'use strict';
const test = require('node:test');
const assert = require('node:assert');
const http = require('node:http');
const { extractLinks } = require('../src/extract');
const { checkAll } = require('../src/check');

test('extractLinks encuentra enlaces de Markdown, HTML y sueltos', () => {
  const t = '[a](https://a.com/x) y <a href="https://b.com">b</a>\nmira https://c.com/z.\n<https://d.com> ![i](https://a.com/x)';
  const urls = extractLinks(t).map((l) => l.url);
  assert.deepStrictEqual(urls.sort(), ['https://a.com/x', 'https://b.com', 'https://c.com/z', 'https://d.com'].sort());
});

test('extractLinks ignora enlaces relativos y mailto', () => {
  assert.deepStrictEqual(extractLinks('[x](./a.md) [y](mailto:a@b.c) [z](#ancla)'), []);
});

test('checkAll distingue ok, 404 y servidor caído', async () => {
  const srv = http.createServer((req, res) => { res.statusCode = req.url === '/ok' ? 200 : 404; res.end('x'); });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const base = 'http://127.0.0.1:' + srv.address().port;
  // Puerto libre de verdad (el 1 y el 9 los bloquea fetch como «bad port»).
  const tmp = http.createServer(); await new Promise((r) => tmp.listen(0, '127.0.0.1', r));
  const libre = tmp.address().port; await new Promise((r) => tmp.close(r));
  const res = await checkAll([base + '/ok', base + '/falta', 'http://127.0.0.1:' + libre + '/nada'], { timeout: 3000 });
  srv.close();
  assert.strictEqual(res[0].ok, true);
  assert.strictEqual(res[1].ok, false); assert.strictEqual(res[1].status, 404);
  assert.strictEqual(res[2].ok, false); assert.strictEqual(res[2].error, 'conexión rechazada');
});

test('describe traduce el motivo real de fetch y conserva el resto', async () => {
  const { describe } = require('../src/check');
  assert.strictEqual(describe({ message: 'fetch failed', cause: { code: 'ENOTFOUND' } }), 'el dominio no existe');
  assert.strictEqual(describe({ message: 'fetch failed', cause: { code: 'EOTRO' } }), 'EOTRO');
  assert.strictEqual(describe({ message: 'fetch failed', cause: new Error('bad port') }), 'bad port');
  assert.strictEqual(describe(new Error('x')), 'x');
});
