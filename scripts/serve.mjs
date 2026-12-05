import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { build } from './build.mjs';
const {out} = await build();
const mime = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.json':'application/json; charset=utf-8','.dt':'text/plain; charset=utf-8','.docx':'application/vnd.openxmlformats-officedocument.wordprocessingml.document','.xml':'application/xml','.txt':'text/plain; charset=utf-8'};
const server = http.createServer(async (request,response) => {
  try {
    const url = new URL(request.url,'http://localhost');
    const decoded = decodeURIComponent(url.pathname);
    const file = path.resolve(out,'.'+decoded);
    if (!file.startsWith(out+path.sep) && file!==out) { response.writeHead(403); response.end('Forbidden'); return; }
    let target = file;
    try {
      const info = await stat(target);
      if (info.isDirectory()) {
        if (!url.pathname.endsWith('/')) { response.writeHead(308,{Location:url.pathname+'/'+url.search}); response.end(); return; }
        target = path.join(target,'index.html');
      }
      const body = await readFile(target);
      response.writeHead(200,{'Content-Type':mime[path.extname(target)]||'application/octet-stream','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});
      response.end(body);
    } catch { response.writeHead(404,{'Content-Type':'text/html; charset=utf-8'}); response.end(await readFile(path.join(out,'404.html'))); }
  } catch { response.writeHead(400); response.end('Invalid request'); }
});
const port = Number(process.env.PORT || 4173);
server.on('error',error=>{console.error(error.message);process.exitCode=1;});
server.listen(port,'127.0.0.1',()=>console.log(`Local: http://127.0.0.1:${port}/`));
process.on('SIGINT',()=>server.close());
process.on('SIGTERM',()=>server.close());
