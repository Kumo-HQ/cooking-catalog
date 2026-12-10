import {readdir,readFile,writeFile} from 'node:fs/promises';
const root=new URL('../ingredients/',import.meta.url);
const entries=[];
for(const dir of (await readdir(root,{withFileTypes:true})).filter(d=>d.isDirectory()).sort((a,b)=>a.name.localeCompare(b.name))){
 const entry=JSON.parse(await readFile(new URL(dir.name+'/metadata.json',root),'utf8'));
 if(entry.id!==dir.name||!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(entry.id)||typeof entry.name!=='string'||!entry.name.trim()||!Array.isArray(entry.aliases)||!entry.images||entry.metadataVersion!=='1.0')throw Error('Invalid entry: '+dir.name);
 entries.push(entry);
}
await writeFile(new URL('../index.json',import.meta.url),JSON.stringify({version:'1.0',ingredients:entries},null,2)+'\n');
