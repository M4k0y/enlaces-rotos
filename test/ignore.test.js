'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { parseDomains, isIgnored, annotation } = require('../src/ignore');

test('parseDomains limpia la lista (comas, espacios, protocolo, *.)', () => {
  assert.deepStrictEqual(parseDomains(' Example.com, https://linkedin.com/in/x  *.twitter.com'), ['example.com', 'linkedin.com', 'twitter.com']);
  assert.deepStrictEqual(parseDomains(''), []);
  assert.deepStrictEqual(parseDomains(undefined), []);
});

test('isIgnored acepta el dominio y sus subdominios', () => {
  const d = parseDomains('example.com');
  assert.strictEqual(isIgnored('https://example.com/a', d), true);
  assert.strictEqual(isIgnored('https://www.EXAMPLE.com', d), true);
});

test('isIgnored NO caza dominios casi iguales ni URLs inválidas', () => {
  const d = parseDomains('example.com');
  assert.strictEqual(isIgnored('https://notexample.com', d), false);
  assert.strictEqual(isIgnored('https://example.com.evil.net', d), false);
  assert.strictEqual(isIgnored('https://example.co', d), false);
  assert.strictEqual(isIgnored('no es una url', d), false);
  assert.strictEqual(isIgnored('https://example.com', []), false);
});

test('annotation escapa comas, dos puntos y saltos de línea', () => {
  const a = annotation({ file: 'docs/a,b:c.md', line: 3, url: 'https://x.com/%', motivo: 'HTTP 404\nmal' });
  assert.strictEqual(a, '::error file=docs/a%2Cb%3Ac.md,line=3,title=Enlace roto::https://x.com/%25 (HTTP 404%0Amal)');
});
