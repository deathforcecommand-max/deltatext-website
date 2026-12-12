import { access, cp, lstat, mkdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { root, loadData } from './data.mjs';
import { routes, renderPage } from '../src/templates.mjs';
import { escapeHtml } from '../src/highlight.mjs';

export async function build() {
  const data = await loadData();
  if (process.env.SITE_URL) data.settings.siteUrl = process.env.SITE_URL;
  data.basePath = process.env.BASE_PATH || (data.settings.siteUrl ? new URL(data.settings.siteUrl).pathname : '/');
  data.basePath = data.basePath.replace(/\/$/,'')+'/';
  const out = path.resolve(root,'dist');
  if (path.dirname(out)!==root || path.basename(out)!=='dist') throw new Error('Invalid build directory.');
  try { if ((await lstat(out)).isSymbolicLink()) throw new Error('Build directory must not be a symbolic link.'); }
  catch (error) { if (error.code!=='ENOENT') throw error; }
  const manual = path.join(root,'manual',data.settings.manual.file);
  try { if(data.settings.manual.enabled===false)throw new Error("Online reference only"); await access(manual); data.manualAvailable = true; } catch { data.manualAvailable = false; }
  await rm(out,{recursive:true,force:true});
  await mkdir(out,{recursive:true});
  await cp(path.join(root,'assets'),path.join(out,'assets'),{recursive:true});
  for (const route of routes) {
    const directory = path.join(out,route);
    await mkdir(directory,{recursive:true});
    await writeFile(path.join(directory,'index.html'),renderPage(route,data));
  }
  await writeFile(path.join(out,'404.html'),renderPage('',data,{notFound:true}));
  await writeFile(path.join(out,'.nojekyll'),'');
  await mkdir(path.join(out,'programs'),{recursive:true});
  for (const ex of data.examples) await writeFile(path.join(out,'programs',ex.filename),ex.code+'\n');
  for (const [filename, candidate] of [['examples-basics.txt',false],['examples-advanced.txt',true]]) {
    const entries = data.examples.filter(ex=>(ex.category==='Projects')===candidate);
    const heading = candidate ? 'DeltaText 0.8.2 additional examples' : 'DeltaText foundation examples';
    const book = heading+'\n\nCopy each program into its own .dt file to run it. These are separate examples, not one sequential program.\n\n'+
      entries.map(ex=>ex.filename+'\n'+ex.description+'\n\n'+ex.code+'\n\nEXPECTED OUTPUT\n'+ex.output+'\n').join('\n'+'-'.repeat(60)+'\n\n');
    await writeFile(path.join(out,'programs',filename),book);
  }
  if (data.manualAvailable) {
    await mkdir(path.join(out,'downloads'),{recursive:true});
    await cp(manual,path.join(out,'downloads',data.settings.manual.file));
  }
  if (data.settings.siteUrl && data.settings.searchEngineIndexing !== false) {
    const origin = data.settings.siteUrl.replace(/\/$/,'');
    await writeFile(path.join(out,'sitemap.xml'),`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${routes.map(route=>`<url><loc>${escapeHtml(origin+'/'+(route?route+'/':''))}</loc></url>`).join('')}</urlset>`);
    await writeFile(path.join(out,'robots.txt'),`User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`);
  } else await writeFile(path.join(out,'robots.txt'),'User-agent: *\nAllow: /\n');
  console.log(`Built ${routes.length} pages, a custom 404, ${data.examples.length} .dt downloads${data.manualAvailable?', and the reference manual':''}.`);
  return {data,out};
}
if (process.argv[1] && path.resolve(process.argv[1])===fileURLToPath(import.meta.url)) await build();
