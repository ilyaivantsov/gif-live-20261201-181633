import assert from 'node:assert/strict';
import { setTimeout as sleep } from 'node:timers/promises';

const base = process.argv[2] ?? 'http://127.0.0.1:8080';
const get = path => fetch(new URL(path, base));
let ready = false;
for (let i = 0; i < 40 && !ready; i++) {
  ready = await get('/openapi.json').then(r => r.ok).catch(() => false);
  if (!ready) await sleep(500);
}
assert.ok(ready, 'API должно стать доступно через nginx');
assert.match(await (await get('/')).text(), /<form>/);
const response = await get('/api/gifs?q=' + encodeURIComponent('кот'));
assert.equal(response.status, 200);
const { gif } = await response.json();
assert.equal(gif.title, 'Кот моргает');
const foxResponse = await get('/api/gifs?' + new URLSearchParams({ q: 'рыжая лиса' }));
assert.equal(foxResponse.status, 200);
assert.equal((await foxResponse.json()).gif?.url, '/media/fox.gif');
const image = await get(gif.url);
assert.equal(image.status, 200);
assert.match(image.headers.get('content-type'), /image\/gif/);
assert.match(Buffer.from(await image.arrayBuffer()).subarray(0, 6).toString(), /^GIF8[79]a$/);
assert.equal((await get('/api/gifs?q=%20')).status, 400);
assert.deepEqual(await (await get('/api/gifs?q=unknown')).json(), { gif: null });
const spec = await (await get('/openapi.json')).json();
assert.ok(spec.paths['/api/gifs'].get);
const docs = await get('/docs');
const markup = await docs.text();
assert.equal(docs.status, 200);
assert.match(markup, /swagger-ui/);
const assets = [...markup.matchAll(/(?:src|href)="([^"]+\.(?:css|js))"/g)].map(match => new URL(match[1], docs.url));
assert.ok(assets.some(url => url.pathname.endsWith('.css')));
assert.ok(assets.some(url => url.pathname.endsWith('.js')));
for (const url of assets) {
  const asset = await fetch(url);
  assert.equal(asset.status, 200, url.pathname);
  assert.match(asset.headers.get('content-type'), /css|javascript/, url.pathname);
}
console.log('OK: рыжая лиса, пустой поиск, 400, GIF и Swagger');