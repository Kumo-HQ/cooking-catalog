import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';
import {buildCatalog} from './build-index.mjs';

async function fixture(t){
 const dir=await mkdtemp(join(tmpdir(),'catalog-build-'));
 t.after(()=>rm(dir,{recursive:true,force:true}));
 for(const kind of ['ingredients','techniques','styles'])await mkdir(join(dir,kind));
 return {dir,root:pathToFileURL(dir+'/')};
}
const nutrition=(energyKcal,additional={})=>({basis:{amount:100,unit:'g'},energyKcal,source:'Verified test reference',...additional});
async function entry(dir,id,record){
 const folder=join(dir,'ingredients',id);
 await mkdir(join(folder,'images'),{recursive:true});
 const path='ingredients/'+id+'/images/cute-cel.webp';
 await writeFile(join(dir,path),'test fixture');
 await writeFile(join(folder,'metadata.json'),JSON.stringify({id,name:id,aliases:[],images:{'cute-cel':path},metadataVersion:'1.0'}));
 if(record!==undefined)await writeFile(join(folder,'nutrition.json'),JSON.stringify(record));
}

test('disjoint ingredients generate a sorted combined index and nutrition artifact',async t=>{
 const {dir,root}=await fixture(t);
 await entry(dir,'pear',nutrition(57,{proteinG:0.4}));
 await entry(dir,'apple',nutrition(52));
 await entry(dir,'salt',undefined);
 const {index,nutrition:records}=await buildCatalog(root);
 assert.deepEqual(index.ingredients.map(e=>e.id),['apple','pear','salt']);
 assert.deepEqual(Object.keys(records),['apple','pear']);
 assert.deepEqual(records.apple,nutrition(52));
 assert.equal(Object.hasOwn(records.apple,'proteinG'),false);
 const first=await Promise.all(['index.json','nutrition.json'].map(p=>readFile(join(dir,p),'utf8')));
 await buildCatalog(root);
 assert.deepEqual(await Promise.all(['index.json','nutrition.json'].map(p=>readFile(join(dir,p),'utf8'))),first);
});

test('generated files never override canonical per-ingredient input',async t=>{
 const {dir,root}=await fixture(t);
 await entry(dir,'apple',nutrition(52));
 await writeFile(join(dir,'nutrition.json'),JSON.stringify({apple:nutrition(99),obsolete:nutrition(2)}));
 await writeFile(join(dir,'index.json'),'not the generated index');
 const {nutrition:records}=await buildCatalog(root);
 assert.deepEqual(records,{apple:nutrition(52)});
});

test('invalid nutrition fails without replacing either existing artifact',async t=>{
 const {dir,root}=await fixture(t);
 await entry(dir,'apple',nutrition(52));
 await buildCatalog(root);
 const before=await Promise.all(['index.json','nutrition.json'].map(p=>readFile(join(dir,p),'utf8')));
 for(const bad of [
  {...nutrition(52),source:''},
  {...nutrition(52),basis:{amount:0,unit:'g'}},
  {...nutrition(52),basis:{amount:100,unit:'cup'}},
  {...nutrition(52),proteinG:null},
  {...nutrition(52),fatG:-1},
  {...nutrition(52),energyKcal:'52'},
  {basis:{amount:100,unit:'g'},source:'No reported nutrients'}
 ]){
  await writeFile(join(dir,'ingredients','apple','nutrition.json'),JSON.stringify(bad));
  await assert.rejects(buildCatalog(root),/Invalid nutrition record/);
  assert.deepEqual(await Promise.all(['index.json','nutrition.json'].map(p=>readFile(join(dir,p),'utf8'))),before);
 }
 await writeFile(join(dir,'ingredients','apple','nutrition.json'),'{bad');
 await assert.rejects(buildCatalog(root),/Invalid nutrition JSON/);
});

test('catalog supports volume basis and source values without invented macros',async t=>{
 const {dir,root}=await fixture(t);
 await entry(dir,'spirit',{basis:{amount:100,unit:'ml'},energyKcal:265.6,source:'Verified test reference'});
 assert.deepEqual((await buildCatalog(root)).nutrition.spirit,{basis:{amount:100,unit:'ml'},energyKcal:265.6,source:'Verified test reference'});
});

test('two independent source-only contributions merge despite intervening generated publication',async t=>{
 const {dir,root}=await fixture(t);
 await entry(dir,'apple',undefined);
 await entry(dir,'pear',undefined);
 await buildCatalog(root);
 const git=(...args)=>execFileSync('git',['-c','user.name=Catalog Test','-c','user.email=catalog-test@example.invalid',...args],{cwd:dir,encoding:'utf8',stdio:['ignore','pipe','pipe']});
 git('init','-b','main');
 git('add','.');
 git('commit','-m','Initial catalog');
 git('switch','-c','apple-contribution');
 await writeFile(join(dir,'ingredients','apple','nutrition.json'),JSON.stringify(nutrition(52)));
 git('add','ingredients/apple/nutrition.json');
 git('commit','-m','Add apple nutrition');
 assert.equal(git('diff','--name-only','main...HEAD').trim(),'ingredients/apple/nutrition.json');
 git('switch','main');
 git('switch','-c','pear-contribution');
 await writeFile(join(dir,'ingredients','pear','nutrition.json'),JSON.stringify(nutrition(57)));
 git('add','ingredients/pear/nutrition.json');
 git('commit','-m','Add pear nutrition');
 assert.equal(git('diff','--name-only','main...HEAD').trim(),'ingredients/pear/nutrition.json');
 git('switch','main');
 git('merge','--no-ff','apple-contribution');
 await buildCatalog(root);
 git('add','index.json','nutrition.json');
 git('commit','-m','Publish generated artifacts');
 git('merge','--no-ff','pear-contribution');
 await buildCatalog(root);
 assert.deepEqual(JSON.parse(await readFile(join(dir,'nutrition.json'),'utf8')),{apple:nutrition(52),pear:nutrition(57)});
});
