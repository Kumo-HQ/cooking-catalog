import {readdir,readFile,writeFile,access} from 'node:fs/promises';
const root=new URL('../',import.meta.url);
const read=async path=>JSON.parse(await readFile(new URL(path,root),'utf8'));
const idPattern=/^[a-z0-9]+(?:-[a-z0-9]+)*$/;
async function entries(kind){
 const result=[];
 for(const dir of (await readdir(new URL(kind+'/',root),{withFileTypes:true})).filter(d=>d.isDirectory()).sort((a,b)=>a.name.localeCompare(b.name))){
 const e=await read(kind+'/'+dir.name+'/metadata.json');
 if(e.id!==dir.name||!idPattern.test(e.id)||typeof e.name!=='string'||!e.name.trim()||!e.images||e.metadataVersion!=='1.0'||(kind==='ingredients'&&!Array.isArray(e.aliases)))throw Error('Invalid entry: '+kind+'/'+dir.name);
 for(const path of Object.values(e.images)){if(typeof path!=='string'||!path.startsWith(kind+'/'+e.id+'/images/')||path.includes('..')||!/^[-a-zA-Z0-9_/]+\.(webp|png|jpe?g)$/.test(path))throw Error('Invalid image: '+path);await access(new URL(path,root));}
 result.push(e);
 }
 return result;
}
const styles=[];
for(const file of (await readdir(new URL('styles/',root))).filter(p=>p.endsWith('.json')).sort()){const s=await read('styles/'+file);if(s.id!==file.slice(0,-5)||!idPattern.test(s.id))throw Error('Invalid style: '+file);styles.push(s);}
await writeFile(new URL('index.json',root),JSON.stringify({version:'1.0',ingredients:await entries('ingredients'),techniques:await entries('techniques'),styles},null,2)+'\n');
