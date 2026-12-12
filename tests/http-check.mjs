import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { loadData, root } from '../scripts/data.mjs';
import { routes } from '../src/templates.mjs';
const origin=process.env.PREVIEW_URL||'http://127.0.0.1:4173';
const data=await loadData();
for(const route of routes){
  const response=await fetch(`${origin}/${route?route+'/':''}`);
  assert.equal(response.status,200,route||'Home');
  assert.match(response.headers.get('content-type'),/^text\/html/);
  assert.match(await response.text(),/<main id="main"/);
}
for(const example of data.examples){
  const response=await fetch(`${origin}/programs/${example.filename}`);
  assert.equal(response.status,200,example.filename);
  assert.equal(await response.text(),example.code+'\n');
}
if(data.settings.manual.enabled!==false){
 const manual=await fetch(`${origin}/downloads/${data.settings.manual.file}`);
 assert.equal(manual.status,200,'Manual download');
 assert.match(manual.headers.get('content-type'),/wordprocessingml/);
 const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
 assert.equal(hash(Buffer.from(await manual.arrayBuffer())),hash(await readFile(path.join(root,'manual',data.settings.manual.file))));
}
const missing=await fetch(`${origin}/missing/nested/page/`);
assert.equal(missing.status,404);
assert.match(await missing.text(),/Page not found/);
for(const asset of ['styles.css','app.js','mark.svg'])assert.equal((await fetch(`${origin}/assets/${asset}`)).status,200,asset);
assert.equal((await fetch(`${origin}/docs`)).url,`${origin}/docs/`);
console.log('HTTP checks passed: 10 pages, 16 exact .dt downloads, 3 assets, redirects, and nested custom 404.');
