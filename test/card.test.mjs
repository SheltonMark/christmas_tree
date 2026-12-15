import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { readFile } from 'node:fs/promises';
import { createCard } from '../server.mjs';

const release = Date.parse('2026-12-24T16:00:00Z');

test('Christmas card delivery', async t => {
  let now = release - 1;
  const server = createCard(() => now);
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise(resolve => server.close(resolve)));
  const get = path => fetch(`http://127.0.0.1:${server.address().port}/${path}`);

  await t.test('the seven public files match disk', async () => {
    for (const name of ['index.html','winter.css','winter.js','keepsake.js','particles.js','scene.webp','greeting.webp']) {
      const response = await get(name === 'index.html' ? '' : name);
      assert.equal(response.status, 200);
      assert.deepEqual(Buffer.from(await response.arrayBuffer()), await readFile(new URL('../public/' + name, import.meta.url)));
    }
  });
  await t.test('one millisecond before midnight the letter stays sealed', async () => {
    const locked = await get('letter');
    assert.equal(locked.status, 423);
    assert.deepEqual(await locked.json(), {now, midnight:release, open:false});
    assert.deepEqual(await (await get('time')).json(), {now, midnight:release, open:false});
  });
  await t.test('the letter opens at midnight and remains readable', async () => {
    now = release;
    assert.deepEqual(await (await get('time')).json(), {now, midnight:release, open:true});
    const opened = await get('letter');
    assert.equal(opened.status, 200);
    assert.match(opened.headers.get('cache-control'), /no-store/);
    const letter = await opened.json();
    assert.ok(letter.recipient && letter.signature && letter.lines.length === 4);
    now += 86400000;
    assert.deepEqual(await (await get('letter')).json(), letter);
  });
});
