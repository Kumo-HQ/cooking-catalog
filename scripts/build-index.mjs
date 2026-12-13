import {readdir,readFile,writeFile,access} from 'node:fs/promises';
const root=new URL('../',import.meta.url);
const validId=id=>typeof id==='string'&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id);
async function collect(kind){
 const entries=[];
 const dir=new URL(kind+'/',root);
 for(const d of (await readdir(dir,{withFileTypes:true})).filter(d=>d.isDirectory()).sort((a,b)=>a.name.localeCompare(b.name))){
  const entry=JSON.parse(await readFile(new URL(d.name+'/metadata.json',dir),'utf8'));
  if(entry.id!==d.name||!validId(entry.id)||typeof entry.name!=='string'||!entry.name.trim()||entry.metadataVersion!=='1.0'||(kind==='ingredients'&&!Array.isArray(entry.aliases))||!entry.images||typeof entry.images!=='object'||Array.isArray(entry.images))throw Error('Invalid entry: '+kind+'/'+d.name);
  for(const [style,path] of Object.entries(entry.images)){
   if(!validId(style)||typeof path!=='string'||!path.startsWith(kind+'/'+d.name+'/images/')||!/^[-a-zA-Z0-9_/]+\.(webp|png|jpg|jpeg)$/i.test(path))throw Error('Invalid image path: '+path);
   await access(new URL(path,root));
  }
  entries.push(entry);
 }
 return entries;
}
const styles=[];
for(const d of (await readdir(new URL('styles/',root),{withFileTypes:true})).filter(d=>d.isFile()&&d.name.endsWith('.json')).sort((a,b)=>a.name.localeCompare(b.name))){
 const style=JSON.parse(await readFile(new URL('styles/'+d.name,root),'utf8'));
 if(!validId(style.id)||d.name!==style.id+'.json')throw Error('Invalid style: '+d.name);
 styles.push(style);
}
await writeFile(new URL('index.json',root),JSON.stringify({version:'1.0',ingredients:await collect('ingredients'),techniques:await collect('techniques'),styles},null,2)+'\n');
