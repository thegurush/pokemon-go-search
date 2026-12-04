'use strict';
// Refresh current battle data and admit catalog forms with matching release evidence.
// The calculator remains pinned. This script never pushes or deploys.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),cp=require('node:child_process'),crypto=require('node:crypto'),A=require('node:assert/strict');
const Adapter=require('./dialgadex-adapter.cjs'),Review=require('./prepare_reviewed.cjs'),Build=require('./build.cjs'),Embed=require('./embed.cjs');
const FILES=['pogo_pkm.min.json','pogo_fm.json','pogo_cm.json'];
const hash=x=>crypto.createHash('sha256').update(x).digest('hex');
const read=p=>JSON.parse(fs.readFileSync(p));
const pokemonFile=FILES[0];
const pools=['fm','cm','elite_fm','elite_cm','temp_cm'];
const types=new Set(require('./core.cjs').TYPES);
const formIdentity=f=>f.species+'|'+f.upstreamForm;
const sourceIdentity=r=>r.id+'|'+r.form;
const sortTypes=values=>values.filter(t=>t!=='none').map(t=>t.toLowerCase()).sort();
const formLabel=value=>value.toLowerCase().replace(/[^a-z0-9]/g,'');
function guard(previous,next,file){
 A(Array.isArray(previous)&&Array.isArray(next)&&next.length,'Unexpected source container');
 const pokemon=file===pokemonFile,key=pokemon?sourceIdentity:r=>r.id+'|'+r.name+'|'+r.type;
 const old=new Map(previous.map(r=>[key(r),r])),fresh=new Map();
 let changed=0;
 for(const row of next){
  A(Number.isSafeInteger(row.id)&&row.id>0,'Invalid source identifier');
  A(typeof row.name==='string'&&row.name.length>0,'Invalid source name');
  const id=key(row),before=old.get(id);
  A(!fresh.has(id),'Duplicate source identifier: '+id);fresh.set(id,row);
  if(pokemon){
   A(typeof row.form==='string'&&row.form.length>0&&typeof row.released==='boolean'&&typeof row.shadow==='boolean','Invalid Pokémon form metadata: '+id);
   A(Array.isArray(row.types)&&row.types.length>=1&&row.types.length<=2&&row.types.every(t=>typeof t==='string'&&types.has(t.toLowerCase())),'Invalid Pokémon form type: '+id);
   A.deepEqual(Object.keys(row.stats).sort(),['baseAttack','baseDefense','baseStamina'],'Changed stat schema: '+id);
   for(const n of Object.values(row.stats))A(Number.isFinite(n)&&n>0&&n<=1000,'Invalid base stat: '+id);
   for(const pool of pools)if(row[pool]!==undefined){
    A(Array.isArray(row[pool])&&row[pool].every(x=>typeof x==='string'&&x.length>0),'Invalid move pool: '+id);
   }
  }else{
   A(typeof row.type==='string'&&types.has(row.type.toLowerCase()),'Invalid move type: '+id);
   for(const field of ['power','duration','damage_window_start','damage_window_end','energy_delta'])A(Number.isFinite(row[field]),'Invalid move value: '+id);
   A(row.power>=0&&row.power<=10000&&row.duration>0&&row.duration<=30000,'Invalid move power/duration: '+id);
   A(row.damage_window_start>=0&&row.damage_window_start<=30000&&row.damage_window_end>=0&&row.damage_window_end<=30000,'Invalid damage window: '+id);
   A(Math.abs(row.energy_delta)<=100&&Math.sign(row.energy_delta)===(before?Math.sign(before.energy_delta):file===FILES[1]?1:-1),'Invalid move energy: '+id);
  }
  if(!before||JSON.stringify(before)!==JSON.stringify(row))changed++;
 }
 if(pokemon){
  const equivalents=new Map();
  for(const row of previous){
   const current=fresh.get(key(row));
   if(!current)continue;
   const previousProfile=JSON.stringify([row.id,row.types,row.stats,...pools.map(name=>row[name])]);
   const currentProfile=JSON.stringify([current.types,current.stats,...pools.map(name=>current[name])]);
   if(equivalents.has(previousProfile))A.equal(currentProfile,equivalents.get(previousProfile),'Previously equivalent battle profiles diverged');
   else equivalents.set(previousProfile,currentProfile);
  }
 }
 return changed+[...old.keys()].filter(id=>!fresh.has(id)).length;
}
function validateMovePools(rows,moves){
 const fast=new Set(moves[FILES[1]].map(r=>r.name)),charged=new Set(moves[FILES[2]].map(r=>r.name));
 for(const row of rows)for(const name of pools){
  const catalog=name.endsWith('fm')?fast:charged;
  for(const move of row[name]||[])A(catalog.has(move),'Unlisted move in source pool: '+sourceIdentity(row)+' / '+move);
 }
}
function extendRoster(base,catalog,pokemon){
 const forms=[...base.forms],held=[...base.held],added=[];
 const keys=new Set(forms.map(r=>r.key)),seen=new Set(forms.map(formIdentity));
 const checked=new Map(pokemon.map(r=>[sourceIdentity(r),r]));
 for(const form of forms){
  const row=checked.get(formIdentity(form));
  A(row?.released===true&&(!form.shadow||row.shadow===true),'Reviewed release identity changed: '+form.key);
  A.deepEqual(sortTypes(row.types),sortTypes(form.sourceTypes),'Reviewed form typing changed: '+form.key);
 }
 for(const f of catalog){
  if(keys.has(f.key)||f.availabilitySource!=='pvpoke')continue;
  const evidence=f.releaseEvidence?.[0];
  A(f.released===true&&!f.shadow&&f.releaseEvidence?.length===1&&evidence?.source==='PvPoke'&&evidence.id===f.key&&evidence.released===true&&/^[a-f0-9]{64}$/.test(evidence.sha256),'Invalid catalog release evidence: '+f.key);
  A(/^https:\/\/raw\.githubusercontent\.com\/PokeAPI\/sprites\/master\/sprites\/pokemon\/[1-9]\d*\.png$/.test(f.sprite),'Invalid catalog sprite: '+f.key);
  const label=formLabel(f.upstreamForm);
  const expected=({megax:'mega',alolan:'alola',paldean:'paldea'})[label]??label;
  const matches=pokemon.filter(r=>r.id===f.species&&formLabel(r.form)===expected);
  const row=matches.length===1?matches[0]:null;
  if(!row?.released||sortTypes(row.types).join()!==sortTypes(f.sourceTypes).join()||seen.has(sourceIdentity(row))){
   held.push({form:f.key,reason:'Needs a unique released DialgaDex form with matching types'});
   continue;
  }
  const candidate={...f,upstreamForm:row.form};
  forms.push(candidate);added.push(candidate);keys.add(f.key);seen.add(sourceIdentity(row));
 }
 return {roster:{...base,forms,held},added};
}
function refresh({site,data,root=process.cwd()}){
 const revision=cp.execFileSync('git',['-C',data,'rev-parse','HEAD'],{encoding:'utf8'}).trim();
 A(/^[a-f0-9]{40}$/.test(revision),'Invalid data commit');
 const changes={},current={};
 for(const file of FILES){
  const original=JSON.parse(cp.execFileSync('git',['-C',data,'show',Adapter.PINS.data+':'+file],{maxBuffer:30e6}));
  const raw=fs.readFileSync(path.join(data,file));
  A(raw.equals(cp.execFileSync('git',['-C',data,'show',revision+':'+file],{maxBuffer:30e6})),'Dirty data checkout');
  current[file]=JSON.parse(raw);changes[file]=guard(original,current[file],file);
 }
 validateMovePools(current[pokemonFile],current);
 const rosterPath=path.join(__dirname,'refresh-inputs/roster.json'),base=read(rosterPath);
 const htmlPath=path.join(root,'index.html'),html=fs.readFileSync(htmlPath,'utf8');
 const catalog=read(path.join(root,'data/selectable-forms.json'));
 A.deepEqual(catalog,JSON.parse(html.match(/const TTSSelectableForms=(.*);\n/)[1]),'Catalog and embedded forms disagree');
 const {roster,added}=extendRoster(base,catalog,current[pokemonFile]);
 const identity=read(path.join(__dirname,'form-identity-audit-complete.json')),sprites=read(path.join(__dirname,'sprite-audit-complete.json'));
 const baseHash=hash(fs.readFileSync(rosterPath));
 A.equal(identity.rosterSha256,baseHash,'Stale base identity audit');
 A.equal(sprites.rosterSha256,baseHash,'Stale base sprite audit');
 const rosterHash=hash(JSON.stringify(roster));
 const temporary=fs.mkdtempSync(path.join(os.tmpdir(),'tts-rankings-'));
 try{
  const input=Adapter.calculate({site,data,roster,dataRevision:revision}),raw=JSON.stringify(input),scores=path.join(temporary,'scores.json'),audit=path.join(temporary,'restrictions.json');
  fs.writeFileSync(scores,raw);
  cp.execFileSync(process.execPath,[path.join(__dirname,'audit_restrictions.cjs'),site,data,scores,audit,revision],{stdio:'pipe'});
  if(added.length){
   const candidates=path.join(temporary,'forms.json'),assets=path.join(temporary,'sprites.json');
   fs.writeFileSync(candidates,JSON.stringify({forms:added}));
   cp.execFileSync('python',[path.join(__dirname,'audit_sprites.py'),candidates,assets],{stdio:'pipe'});
   const decoded=read(assets);
   A.equal(decoded.failed,0,'New ranking sprite could not be decoded: '+decoded.failedForms.join(', '));
   sprites.assets.push(...decoded.assets);
   identity.rows.push(...added.map(f=>({form:f.key,status:'matched',method:'Validated deck sprite and matching DialgaDex form identity'})));
  }
  const reviewed=Review.prepare(input,roster,{...identity,rosterSha256:rosterHash},{...sprites,rosterSha256:rosterHash},read(audit),{inputHash:hash(raw),rosterHash,sourceReuseReview:read(path.join(__dirname,'source-output-review.json'))});
  const snapshot=Build.build(reviewed);snapshot.inputSha256=hash(JSON.stringify(reviewed));
  const species=new Set(JSON.parse(html.match(/const POKEMON=(\[.*?\]);/s)[1]).map(p=>p.id));
  for(const f of snapshot.forms)A(species.has(f.species),'Ranking species missing from saved application: '+f.key);
  const output=Embed.embed(html,snapshot);
  // All computation/review succeeds before either application output is touched.
  fs.writeFileSync(path.join(root,'data/attacker-rankings.json'),JSON.stringify(snapshot));
  fs.writeFileSync(htmlPath,output);
  return {revision,changes,forms:snapshot.forms.length,admittedForms:added.map(f=>f.key),heldNewForms:roster.held.slice(base.held.length),scope:'Validated current move data and independently released catalog forms',publication:'Requires full regression and browser checks'};
 }finally{fs.rmSync(temporary,{recursive:true,force:true});}
}
if(require.main===module){const [site,data]=process.argv.slice(2);if(!site||!data)throw Error('Usage: node rankings/refresh.cjs pinned-calculator-checkout current-data-checkout');console.log(JSON.stringify(refresh({site,data})));}
module.exports={guard,extendRoster,validateMovePools,refresh};
