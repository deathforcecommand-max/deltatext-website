import { readFile, readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from './build.mjs';

export async function checkSite() {
  const {out,data} = await build();
  const files=[];
  async function walk(dir) { for(const name of await readdir(dir)){const file=path.join(dir,name);(await stat(file)).isDirectory()?await walk(file):files.push(file);} }
  await walk(out);
  const problems=[], htmlFiles=files.filter(file=>file.endsWith('.html'));
  for(const file of htmlFiles){
    const html=await readFile(file,'utf8');
    const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(match=>match[1]);
    if(ids.length!==new Set(ids).size) problems.push(`${path.relative(out,file)}: duplicate IDs`);
    if(!/<h1[ >]/.test(html)||!/<title>[^<]+<\/title>/.test(html)||!/<meta name="description"/.test(html)) problems.push(`${file}: missing page metadata`);
    if(/(?:[A-Z]:\\(?:Users|Windows)\\|sk-[A-Za-z0-9]{24}|ghp_[A-Za-z0-9]{20}|api[_-]?key\s*[:=])/i.test(html)) problems.push(`${file}: potentially private content`);
    for(const match of html.matchAll(/\b(?:href|src)="([^"]*)"/g)){
      const href=match[1].replaceAll('&amp;','&');
      if(/^https:\/\//.test(href)) continue;
      if(!href||href==='#'||/^(javascript|data|file|http):/i.test(href)){problems.push(`${file}: invalid link ${href}`);continue;}
      const [pathname,fragment]=href.split('#');
      let target=pathname?path.resolve(path.dirname(file),pathname.split('?')[0]):file;
      if(pathname.startsWith('/')) target=path.join(out,pathname.startsWith(data.basePath)?pathname.slice(data.basePath.length):pathname);
      if(!target.startsWith(out+path.sep)&&target!==out){problems.push(`${file}: escaping link ${href}`);continue;}
      try {
        if((await stat(target)).isDirectory()) target=path.join(target,'index.html');
        await stat(target);
        if(fragment&&target.endsWith('.html')){const targetHtml=target===file?html:await readFile(target,'utf8');if(!targetHtml.includes(`id="${fragment}"`)) problems.push(`${file}: missing anchor ${href}`);}
      } catch { problems.push(`${path.relative(out,file)}: broken local link ${href}`); }
    }
    const idsSet=new Set(ids);
    for(const match of html.matchAll(/data-copy="([^"]+)"/g)) if(!idsSet.has(match[1])) problems.push(`${file}: copy target missing`);
  }
  const forbidden=files.filter(file=>/\.(py|env|pem|key|exe|vbs)$/i.test(file)||/(^|[/\\])(deltatext|deltatext_studio|\.git)[/\\]/i.test(path.relative(out,file)));
  if(forbidden.length) problems.push('Private or non-website files in dist.');
  if(problems.length) throw new Error(problems.join('\n'));
  console.log(`Checked ${htmlFiles.length} HTML pages: local links, anchors, copy targets, metadata, and output boundaries passed.`);
  return {out,files};
}
if (process.argv[1] && path.resolve(process.argv[1])===fileURLToPath(import.meta.url)) await checkSite();
