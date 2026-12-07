import test from 'node:test';
import assert from 'node:assert/strict';
import { highlight } from '../src/highlight.mjs';
import { loadData, validateData } from '../scripts/data.mjs';
import { renderPage, routes } from '../src/templates.mjs';

test('candidate features never masquerade as the public preview',async()=>{
  const data=await loadData();
  assert.equal(data.settings.languageVersion,'0.2.0rc1');
  validateData(data);
  assert.match(renderPage('',data),/Meet DeltaText AI/);
  assert.match(renderPage('downloads',data),/have not been publicly released/);
  assert.match(renderPage('downloads',data),/studio-preview-2026-12-04/);
  assert.match(renderPage('docs',data),/id="deltatext-ai"/);
  assert.match(renderPage('examples',data),/examples-candidate.txt/);
  data.settings.languageVersion='0.2.0<script>';
  assert.throws(()=>validateData(data),/languageVersion/);
});

test('expanded highlighting protects quoted text and member names',()=>{
  const result=highlight('define function f. print "<script>". print response::text. end function.');
  assert.ok(!result.includes('<script>'));
  assert.match(result,/syntax-command">define/);
  assert.match(result,/syntax-literal">&quot;&lt;script&gt;&quot;/);
  assert.ok(!result.includes('syntax-literal">text.'));
});

test('highlighting preserves literal markup, comments, numbers, and text escapes',()=>{
  const result=highlight('print text <script> end end text end text.\n#! repeat 9\npset number to 12.5.');
  assert.ok(!result.includes('<script>'));
  assert.ok(result.includes('&lt;script&gt; end end text end text</span>'));
  assert.match(result,/syntax-comment">#! repeat 9/);
  assert.match(result,/syntax-permanent">pset/);
  assert.match(result,/syntax-number">12.5/);
  const plain=result.replace(/<[^>]*>/g,'').replaceAll('&lt;','<').replaceAll('&gt;','>');
  assert.equal(plain,'print text <script> end end text end text.\n#! repeat 9\npset number to 12.5.');
});

test('link-sharing mode requests search exclusion on every page',async()=>{
  const data=await loadData();
  data.settings.searchEngineIndexing=false;
  for(const route of routes)assert.match(renderPage(route,data),/<meta name="robots" content="noindex, nofollow">/);
  data.settings.searchEngineIndexing=true;
  assert.ok(!renderPage('',data).includes('name="robots"'));
});
test('no public download or GitHub account is fabricated',async()=>{
  const data=await loadData();
  const html=renderPage('downloads',data);
  if(!data.releases.products.some(p=>p.releases.length)){
    assert.match(html,/Coming soon/i);assert.ok(!html.includes('/releases/download/'));
  }
  if(!data.settings.githubRepository){assert.ok(!renderPage('community',data).includes('href="https://github.com/'));}
});
test('public releases require verified metadata and official asset URLs',async()=>{
  const data=await loadData();
  data.releases.products[0].releases=[{version:'1.0.0',date:'2026-12-04',notes:'Test',requirements:'Windows',installation:['Test step'],url:'https://example.com/fake',assets:[]}];
  assert.throws(()=>validateData(data),/Public releases require/);
  data.releases.products[0].releases[0].verified=true;
  assert.throws(()=>validateData(data),/configured GitHub/);
});
test('all requested pages render and planned entries have no runnable syntax',async()=>{
  const data=await loadData();
  assert.equal(routes.length,10);
  for(const route of routes){const html=renderPage(route,data);assert.match(html,/<main id="main"/);assert.match(html,/<h1/);}
  const docs=renderPage('docs',data);
  assert.match(docs,/id="functions" data-doc-entry data-status="implemented"/);
  assert.match(docs,/id="lists" data-doc-entry data-status="implemented"/);
});

test('configuring verified releases and community services updates all relevant pages',async()=>{
  const data=await loadData();
  data.settings.githubRepository='example/website';
  data.settings.issuesEnabled=true;
  data.settings.discussionsEnabled=true;
  const release={verified:true,version:'0.1.1',date:'2026-12-04',notes:'A test fixture release.',requirements:'Test system requirements',installation:['Test installation instruction'],url:'https://github.com/example/website/releases/tag/v0.1.1',assets:[{label:'Test fixture package',url:'https://github.com/example/website/releases/download/v0.1.1/test.zip'}]};
  data.releases.products[0].releases=[release];
  validateData(data);
  const downloads=renderPage('downloads',data);
  assert.match(downloads,/An earlier public preview is available/);
  assert.ok(!downloads.includes('No verified public release yet'));
  assert.match(downloads,/Test installation instruction/);
  assert.match(downloads,/Test system requirements/);
  assert.match(renderPage('changelog',data),/A test fixture release/);
  assert.match(renderPage('community',data),/href="https:\/\/github.com\/example\/website\/discussions"/);
  assert.match(renderPage('bug-reports',data),/data-issue-url="https:\/\/github.com\/example\/website\/issues\/new"/);
});
