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
  const get = (path,options) => fetch(`http://127.0.0.1:${server.address().port}/${path}`,options);

  await t.test('the public files match disk', async () => {
    for (const name of ['index.html','winter.css','winter.js','keepsake.js','particles.js','scene.webp','greeting.webp','letter.css','caveat.woff2','wenkai.woff2','winter.mp3']) {
      const response = await get(name === 'index.html' ? '' : name);
      assert.equal(response.status, 200);
      assert.deepEqual(Buffer.from(await response.arrayBuffer()), await readFile(new URL('../public/' + name, import.meta.url)));
    }
  });
  await t.test('audio supports browser byte ranges',async()=>{
    const data=await readFile(new URL('../public/winter.mp3',import.meta.url));
    for(const [range,start,end] of [['0-1',0,1],['-24',data.length-24,data.length-1],['100-',100,data.length-1]]){
      const response=await get('winter.mp3',{headers:{Range:`bytes=${range}`}});
      assert.equal(response.status,206);
      assert.equal(response.headers.get('content-type'),'audio/mpeg');
      assert.equal(response.headers.get('content-range'),`bytes ${start}-${end}/${data.length}`);
      assert.deepEqual(Buffer.from(await response.arrayBuffer()),data.subarray(start,end+1));
    }
    assert.equal((await get('winter.mp3',{headers:{Range:'bytes=99999999-'}})).status,416);
  });
  await t.test('one millisecond before midnight the letter stays sealed', async () => {
    assert.equal((await get('letter.json')).status,404);
    assert.equal((await get('letter?preview=1')).status,423);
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
    assert.deepEqual(letter, JSON.parse(await readFile(new URL('../letter.json',import.meta.url),'utf8')));
    now += 86400000;
    assert.deepEqual(await (await get('letter')).json(), letter);
  });
});
