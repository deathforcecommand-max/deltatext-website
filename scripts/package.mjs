import { readFile, readdir, lstat, mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { root } from './data.mjs';
import { checkSite } from './check.mjs';

// A small, standard ZIP writer using stored entries; there are no package dependencies.
const crcTable=Array.from({length:256},(_,value)=>{for(let bit=0;bit<8;bit++)value=value&1?0xedb88320^(value>>>1):value>>>1;return value>>>0;});
function crc32(bytes){let crc=0xffffffff;for(const byte of bytes)crc=crcTable[(crc^byte)&255]^(crc>>>8);return (crc^0xffffffff)>>>0;}
async function entriesFor(directory,relative=''){
  const entries=[];
  for(const name of (await readdir(path.join(directory,relative))).sort()){
    const filename=path.join(relative,name),absolute=path.join(directory,filename),info=await lstat(absolute);
    if(info.isSymbolicLink())throw new Error(`Export refuses symbolic links: ${filename}`);
    if(info.isDirectory())entries.push(...await entriesFor(directory,filename));
    else entries.push({name:filename.replaceAll(path.sep,'/'),bytes:await readFile(absolute)});
  }
  return entries;
}
function zip(entries){
  const bodies=[],central=[];let offset=0;
  for(const entry of entries){
    const name=Buffer.from(entry.name),body=entry.bytes,crc=crc32(body);
    const local=Buffer.alloc(30);local.writeUInt32LE(0x04034b50,0);local.writeUInt16LE(20,4);local.writeUInt16LE(0x800,6);local.writeUInt16LE(33,12);local.writeUInt32LE(crc,14);local.writeUInt32LE(body.length,18);local.writeUInt32LE(body.length,22);local.writeUInt16LE(name.length,26);
    const header=Buffer.alloc(46);header.writeUInt32LE(0x02014b50,0);header.writeUInt16LE(20,4);header.writeUInt16LE(20,6);header.writeUInt16LE(0x800,8);header.writeUInt16LE(33,14);header.writeUInt32LE(crc,16);header.writeUInt32LE(body.length,20);header.writeUInt32LE(body.length,24);header.writeUInt16LE(name.length,28);header.writeUInt32LE(offset,42);
    bodies.push(local,name,body);central.push(header,name);offset+=local.length+name.length+body.length;
  }
  const directory=Buffer.concat(central),end=Buffer.alloc(22);end.writeUInt32LE(0x06054b50,0);end.writeUInt16LE(entries.length,8);end.writeUInt16LE(entries.length,10);end.writeUInt32LE(directory.length,12);end.writeUInt32LE(offset,16);
  return Buffer.concat([...bodies,directory,end]);
}

const {out}=await checkSite();
const folders=['assets','content','manual','scripts','src','tests','.github'];
const filenames=['.gitattributes','.gitignore','package.json','README.md','MAINTENANCE.md','PUBLISHING.md','TESTING.md','Preview Website.cmd'];
const source=[];
for(const folder of folders)for(const item of await entriesFor(path.join(root,folder)))source.push({name:`${folder}/${item.name}`,bytes:item.bytes});
for(const filename of filenames)source.push({name:filename,bytes:await readFile(path.join(root,filename))});
if(source.some(item=>/(^|\/)\.git\//.test(item.name)||/^\.\.\//.test(item.name)||/^(deltatext|deltatext_studio)\//.test(item.name)))throw new Error('Private source in export.');
const artifacts=path.join(root,'artifacts');await mkdir(artifacts,{recursive:true});
await writeFile(path.join(artifacts,'deltatext-website-source.zip'),zip(source));
await writeFile(path.join(artifacts,'deltatext-website-static.zip'),zip(await entriesFor(out)));
console.log(`Exported ${source.length} allowlisted source files, without parent files or Git history. ZIPs are in artifacts/. Nothing was uploaded.`);
