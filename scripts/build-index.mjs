import {readdir,readFile,writeFile,access} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';

const idPattern=/^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const nutrientKeys=['energyKcal','proteinG','fatG','carbohydrateG'];

export async function buildCatalog(root=new URL('../',import.meta.url)){
 const read=async path=>JSON.parse(await readFile(new URL(path,root),'utf8'));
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
 const ingredients=await entries('ingredients');
 const techniques=await entries('techniques');
 const nutrition={};
 // Each ingredient owns its optional nutrition record. The aggregate is only a
 // backwards-compatible distribution artifact, never an input to this builder.
 for(const id of ingredients.map(e=>e.id).sort()){
  const path='ingredients/'+id+'/nutrition.json';
  let record;
  try { record=await read(path); }
  catch(error){if(error.code==='ENOENT')continue;throw Error('Invalid nutrition JSON: '+path,{cause:error});}
  if(!record||typeof record!=='object'||Array.isArray(record)
    ||!record.basis||typeof record.basis.amount!=='number'||!Number.isFinite(record.basis.amount)||record.basis.amount<=0
    ||!['g','ml'].includes(record.basis.unit)
    ||typeof record.source!=='string'||!record.source.trim()
    ||!nutrientKeys.some(key=>Object.hasOwn(record,key))
    ||nutrientKeys.some(key=>Object.hasOwn(record,key)&&(typeof record[key]!=='number'||!Number.isFinite(record[key])||record[key]<0))){
    throw Error('Invalid nutrition record: '+path);
  }
  nutrition[id]=record;
 }
 // Validate all inputs before replacing either artifact.
 const index={version:'1.0',ingredients,techniques,styles};
 await writeFile(new URL('index.json',root),JSON.stringify(index,null,2)+'\n');
 await writeFile(new URL('nutrition.json',root),JSON.stringify(nutrition,null,2)+'\n');
 return {index,nutrition};
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)await buildCatalog();
