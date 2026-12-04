require('./v79-state.cjs');
require('./v79-data.cjs');
require('./rankings.cjs');
require('./ranking_build.cjs');
require('./automatic_mega_moves.cjs');
require('./move_search.cjs');
require('./ranking_refresh.cjs');
require('./ranking_review.cjs');
require('./ranking_species_guards.cjs');
require('./ranking_real.cjs');
const fs=require('fs'),assert=require('assert/strict'),cp=require('child_process'),vm=require('vm');
const original=fs.existsSync('baselines/v71.html')?fs.readFileSync('baselines/v71.html','utf8'):cp.execFileSync('git',['show','5c173a0bf25d04256a95edd50957a5114346a2ba:index.html'],{maxBuffer:20e6}).toString();
const current=fs.readFileSync('index.html','utf8');
require('./podium.cjs');
const restoreRanking=require('./ranking_integration.cjs');
require('./ranking_session.cjs');
require('./ranking_restrictions.cjs');
require('./ranking_embed.cjs');
// V77 permits only these exact reviewed changes on top of the approved V76 application.
const v77Edits=[["</head><body><svg aria-hidden=\"true\" width=\"0\" height=\"0\" style=\"position:absolute;pointer-events:none\"><defs><filter id=\"tts-warm-cream\" color-interpolation-filters=\"sRGB\"><feColorMatrix in=\"SourceGraphic\" type=\"matrix\" values=\"0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 10 10 10 0 -24\" result=\"creamMask\"/><feComposite in=\"creamMask\" in2=\"SourceAlpha\" operator=\"in\" result=\"mask\"/><feFlood flood-color=\"#F6E4C5\" result=\"color\"/><feComposite in=\"color\" in2=\"mask\" operator=\"in\" result=\"replacement\"/><feComposite in=\"SourceGraphic\" in2=\"mask\" operator=\"out\" result=\"rest\"/><feMerge><feMergeNode in=\"rest\"/><feMergeNode in=\"replacement\"/></feMerge></filter></defs></svg>\n", "<style id=\"tts-v77-footer-tray\">footer #tts-main-controls{width:100%;margin:0 0 7px}footer #tts-main-controls[hidden]{display:none}</style></head><body><svg aria-hidden=\"true\" width=\"0\" height=\"0\" style=\"position:absolute;pointer-events:none\"><defs><filter id=\"tts-warm-cream\" color-interpolation-filters=\"sRGB\"><feColorMatrix in=\"SourceGraphic\" type=\"matrix\" values=\"0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 10 10 10 0 -24\" result=\"creamMask\"/><feComposite in=\"creamMask\" in2=\"SourceAlpha\" operator=\"in\" result=\"mask\"/><feFlood flood-color=\"#F6E4C5\" result=\"color\"/><feComposite in=\"color\" in2=\"mask\" operator=\"in\" result=\"replacement\"/><feComposite in=\"SourceGraphic\" in2=\"mask\" operator=\"out\" result=\"rest\"/><feMerge><feMergeNode in=\"rest\"/><feMergeNode in=\"replacement\"/></feMerge></filter></defs></svg>\n"], ["const toolbar=el('div');toolbar.id='tts-main-controls';toolbar.hidden=true;searchWrap.after(toolbar);\n", "const toolbar=el('div');toolbar.id='tts-main-controls';toolbar.hidden=true;document.querySelector('footer .foot').before(toolbar);\n"], ["function isConfigured(f){return current()&&Object.entries(val()).some(([k,v])=>criterionFamily(k)===f&&(Array.isArray(v)?v.length:v!==undefined&&v!==false));}\n", "function isConfigured(f){return current()&&Object.entries(val()).some(([k,v])=>(criterionFamily(k)===f||(f==='evolution'&&k==='megaevolve'))&&(Array.isArray(v)?v.length:v!==undefined&&v!==false));}\n"], [" if(g==='evolution'){[['evolve','Evolvable','evolve','#7caa74'],['evolvenew','New Evolution','evolvenew','#8cbcd7'],['item','Evolution Item','stone','#aa91c9'],['evolvequest','Evolution Quest','quest','#cb8799'],['tradeevolve','Trade Evolution','exchange','#608baa']].forEach(([x,l,s,c])=>append(option(g,x,f,l,s,c)));return;}\n", " if(g==='evolution'){append(option('megaevolve',true,'mega','Mega Evolvable','megaevolve',FAMILIES.mega[1],'toggle'));[['evolve','Evolvable','evolve','#7caa74'],['evolvenew','New Evolution','evolvenew','#8cbcd7'],['item','Evolution Item','stone','#aa91c9'],['evolvequest','Evolution Quest','quest','#cb8799'],['tradeevolve','Trade Evolution','exchange','#608baa']].forEach(([x,l,s,c])=>append(option(g,x,f,l,s,c)));return;}\n"], ["", "// V77 saved search roster: PvPoke released Mega forms, checked 2026-11-18. No visitor fetch.\nconst TTS_MEGA_SPECIES=new Set([3,6,9,15,18,26,65,71,80,94,115,121,127,130,142,149,150,181,208,212,214,227,229,248,254,257,260,282,302,303,306,308,310,319,323,334,354,359,362,373,376,380,381,384,398,428,445,448,460,475,531,609,652,655,658,687,719,870]);\nconst TTS_PRIMAL_SPECIES=new Set([382,383]);\n"], ["", " if(q==='mega')return TTS_MEGA_SPECIES.has(p.id);\n if(q==='primal')return TTS_PRIMAL_SPECIES.has(p.id);\n"]];
// V78 location ownership changes only; all other preservation protections remain.
const v78Edits=[[" put('mega',()=>{if(v.mega)add('mega',atom('mega0-'));if(v.megaevolve)add('mega',atom('megaevolve'));many('megalevel','mega','mega');});\n", " put('mega',()=>{if(v.mega)add('mega',atom('mega0-'));if(v.megaevolve&&p.megaevolveSource!=='evolution')add('mega',atom('megaevolve'));many('megalevel','mega','mega');});\n"], [" put('evolution',()=>many('evolution','evolution','','and'));\n", " put('evolution',()=>{many('evolution','evolution','','and');if(v.megaevolve&&p.megaevolveSource==='evolution')add('evolution',atom('megaevolve'));});\n"], ["function disabledReason(k,x){const v=val(),excluded=current()?.exclude;\n", "function disabledReason(k,x,f){const v=val(),excluded=current()?.exclude;\n if(k==='megaevolve'&&v.megaevolve&&f&&f!==(current()?.megaevolveSource||'mega'))return 'Already selected in '+((current()?.megaevolveSource||'mega')==='evolution'?'Evolution':'Mega');\n"], ["function setChoice(k,x,f,mode='multi',label){start();const reason=disabledReason(k,x);if(reason){notify(reason,true,label||String(x));return;}\n", "function setChoice(k,x,f,mode='multi',label){start();const reason=disabledReason(k,x,f);if(reason){notify(reason,true,label||String(x));return;}\n"], ["", " if(k==='megaevolve'){if(selectedNow)current().megaevolveSource=f;else delete current().megaevolveSource;}\n"], ["function criterionFamily(k){return ({slots:'moves',movetype:'moves',elite:'moves',weather:'moves',types:'type',dual:'type',weakness:'type',effective:'type',attack:'iv',defense:'iv',hp:'iv',appraisal:'iv',maxkind:'max',maxeligible:'max',maxattack:'max',maxguard:'max',maxspirit:'max',megalevel:'mega',megaevolve:'mega',day:'date',year:'date',buddylevel:'buddy',candykm:'buddy',candyxl:'candy',tagmode:'tags'})[k]||k;}\nfunction isConfigured(f){return current()&&Object.entries(val()).some(([k,v])=>(criterionFamily(k)===f||(f==='evolution'&&k==='megaevolve'))&&(Array.isArray(v)?v.length:v!==undefined&&v!==false));}\n", "function criterionFamily(k){if(k==='megaevolve')return current()?.megaevolveSource||'mega';return ({slots:'moves',movetype:'moves',elite:'moves',weather:'moves',types:'type',dual:'type',weakness:'type',effective:'type',attack:'iv',defense:'iv',hp:'iv',appraisal:'iv',maxkind:'max',maxeligible:'max',maxattack:'max',maxguard:'max',maxspirit:'max',megalevel:'mega',megaevolve:'mega',day:'date',year:'date',buddylevel:'buddy',candykm:'buddy',candyxl:'candy',tagmode:'tags'})[k]||k;}\nfunction isConfigured(f){return current()&&Object.entries(val()).some(([k,v])=>criterionFamily(k)===f&&(Array.isArray(v)?v.length:v!==undefined&&v!==false));}\n"], [" const v=val();const chosen=mode==='multi'?v[k]?.includes(x):mode==='single'?v[k]===x:!!v[k];\n return cell(label,fill||familyColor(f),symbol||String(x),()=>setChoice(k,x,f,mode,label),{placement:TTSIcons.route('options',k+':'+x),chosen,disabled:!!disabledReason(k,x),pop:popKey===k+':'+x});\n", " const v=val(),otherLocation=k==='megaevolve'&&v.megaevolve&&f!==(current()?.megaevolveSource||'mega');\n const chosen=!otherLocation&&(mode==='multi'?v[k]?.includes(x):mode==='single'?v[k]===x:!!v[k]);\n return cell(label,fill||familyColor(f),symbol||String(x),()=>setChoice(k,x,f,mode,label),{placement:TTSIcons.route('options',k+':'+x),chosen,disabled:!!disabledReason(k,x,f),pop:!otherLocation&&popKey===k+':'+x});\n"], [" if(g==='evolution'){append(option('megaevolve',true,'mega','Mega Evolvable','megaevolve',FAMILIES.mega[1],'toggle'));[['evolve','Evolvable','evolve','#7caa74'],['evolvenew','New Evolution','evolvenew','#8cbcd7'],['item','Evolution Item','stone','#aa91c9'],['evolvequest','Evolution Quest','quest','#cb8799'],['tradeevolve','Trade Evolution','exchange','#608baa']].forEach(([x,l,s,c])=>append(option(g,x,f,l,s,c)));return;}\n", " if(g==='evolution'){append(option('megaevolve',true,f,'Mega Evolvable','megaevolve',FAMILIES.mega[1],'toggle'));[['evolve','Evolvable','evolve','#7caa74'],['evolvenew','New Evolution','evolvenew','#8cbcd7'],['item','Evolution Item','stone','#aa91c9'],['evolvequest','Evolution Quest','quest','#cb8799'],['tradeevolve','Trade Evolution','exchange','#608baa']].forEach(([x,l,s,c])=>append(option(g,x,f,l,s,c)));return;}\n"], [" for(const k of Object.keys(FAMILIES))if(v[k]===true)keys.push(k);if(v.megaevolve)keys.push('mega');if(v.maxeligible)keys.push('maxeligible');if(v.tagmode==='any'||v.tagmode==='none'||v.tagmode==='custom'&&v.tags?.length)keys.push('tags');\n", " for(const k of Object.keys(FAMILIES))if(v[k]===true)keys.push(k);if(v.megaevolve)keys.push(p.megaevolveSource==='evolution'?'evolution':'mega');if(v.maxeligible)keys.push('maxeligible');if(v.tagmode==='any'||v.tagmode==='none'||v.tagmode==='custom'&&v.tags?.length)keys.push('tags');\n"]];
function restoreV77(s){for(const [before,after] of v78Edits){assert.equal(s.split(after).length-1,1,'Approved V78 edit missing or duplicated');s=s.replace(after,before);}return s;}
function restoreV76(s){for(const [before,after] of v77Edits){assert.equal(s.split(after).length-1,1,'Approved V77 edit missing or duplicated');s=s.replace(after,before);}return s;}
function stripPodium(s){return s.replace(/\/\/ TTS V78 approved podium start[\s\S]*?\/\/ TTS V78 approved podium end\n\n/,'').replace(/<!-- TTS V78 podium sizing start -->[\s\S]*?<!-- TTS V78 podium sizing end -->\n/,'');}
function strip(s){return stripPodium(s).replace(/<!-- TTS V76 early background start -->[\s\S]*?<!-- TTS V76 early background end -->\n/,'').replace(/<!-- TTS V74 approved background start -->[\s\S]*?<!-- TTS V74 approved background end -->\n/,'').replace(/<!-- TTS V74 background geometry start -->[\s\S]*?<!-- TTS V74 background geometry end -->\n/,'').replace(/const (POKEMON|TTS_META)=(\[.*?\]|\{.*?\});/gs,'DATA;').replace(/\/\/ Exact September 29, 2026 cutoff validation\.[\s\S]*?(?=const SPRITE_BASE=)/,'').replace(/\/\/ Availability is validated[\s\S]*?(?=const SPRITE_BASE=)/,'').replace(/\nfunction validateSpeciesMetadata[\s\S]*?validateSpeciesMetadata\(POKEMON,TTS_META\);\n/,'');}
const crypto=require('crypto');
const artwork=current.match(/<!-- TTS V74 approved background start -->[\s\S]*?<!-- TTS V74 approved background end -->\n/)[0];
assert.equal(crypto.createHash('sha256').update(artwork.replace(/base64,[A-Za-z0-9+/=]+/,'base64,ARTWORK')).digest('hex'),'3fb8545c003e0d9996af27ce5ecc031a52c9fb4ea03591b4499a537db041c752','Background placement changed');
const early=current.match(/<!-- TTS V76 early background start -->[\s\S]*?<!-- TTS V76 early background end -->\n/)[0];
assert.equal(crypto.createHash('sha256').update(early).digest('hex'),'51a2a0caabc03e75de3535b334f9edaebae3a02c4eec78430a3ad2548ddc9853','Background engine changed');
assert(current.indexOf(early)<current.indexOf('</head>'),'Randomization must precede body');
assert.equal(crypto.createHash('sha256').update(current.match(/<!-- TTS V74 background geometry start -->[\s\S]*?<!-- TTS V74 background geometry end -->\n/)[0]).digest('hex'),'c71a8128d248d62a8829c299e9364df30887d5c7f983b607eb601fca57efdddd','Approved background block changed');
assert.equal(strip(restoreV76(restoreV77(stripPodium(restoreRanking(current))))),strip(original),'V71 UI and production behavior must be byte-identical');
const manifest=current.slice(current.indexOf('function validateSpeciesManifest'),current.indexOf('const SPRITE_BASE='));
const meta=current.slice(current.indexOf('function validateSpeciesMetadata'),current.indexOf('validateSpeciesMetadata(POKEMON,TTS_META);'));
const deck=JSON.parse(current.match(/const POKEMON=(\[.*?\]);/s)[1]);const metadata=JSON.parse(current.match(/const TTS_META=(\{.*?\});/s)[1]);
const ctx={POKEMON:deck};vm.createContext(ctx);vm.runInContext(manifest+meta,ctx);ctx.validateSpeciesMetadata(deck,metadata);
assert.throws(()=>ctx.validateSpeciesManifest([...deck,deck[0]]));assert.throws(()=>ctx.validateSpeciesMetadata(deck,{}));
console.log('PASS V71 preservation and dynamic startup validation');
const future=fs.readFileSync('tests/future.html','utf8');const fd=JSON.parse(future.match(/const POKEMON=(\[.*?\]);/s)[1]);const fm=JSON.parse(future.match(/const TTS_META=(\{.*?\});/s)[1]);ctx.validateSpeciesManifest(fd);ctx.validateSpeciesMetadata(fd,fm);assert.equal(fd.length,deck.length+1);console.log('PASS later addition through updater and JavaScript startup validators');
for(const match of current.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g))new vm.Script(match[1]);

// Execute the actual deck search and family expansion against current and future saved data.
for(const html of [current,future]){
 const cards=JSON.parse(html.match(/const POKEMON=(\[.*?\]);/s)[1]);
 const meta=JSON.parse(html.match(/const TTS_META=(\{.*?\});/s)[1]);
 const state={mainMode:{},filterMode:{},main:{}};
 const query={value:''};const c={POKEMON:cards,TTS_META:meta,TTSSelectableForms:JSON.parse(html.match(/const TTSSelectableForms=(.*);\n/)[1]),S:state,search:query,cardSelectionKeys:id=>[id],norm:s=>s.toLowerCase()};vm.createContext(c);
 vm.runInContext(html.match(/const TYPES=\[.*?\];/)[0]+html.slice(html.indexOf('// V77 saved search roster:'),html.indexOf("let badgeKey=")),c);
 const ids=q=>{query.value=q;return Array.from(c.results(),p=>p.id).sort((a,b)=>a-b);};
 const mega=ids('mega'),primal=ids('primal');
 assert(mega.includes(6));assert(!mega.includes(4));assert(mega.includes(36));assert(!mega.includes(382));assert(!mega.includes(383));
 assert(primal.includes(382)&&primal.includes(383));assert.deepEqual(ids('PRIMAL'),primal);
 for(const form of c.TTSSelectableForms){
  if(/\(Mega(?: [XYZ])?\)$/.test(form.name))assert(mega.includes(form.species),form.key);
  if(/\(Primal\)$/.test(form.name))assert(primal.includes(form.species),form.key);
 }
 const waterMegas=ids('mega&water');
 for(const id of [9,80,121,130,260,319,658])assert(waterMegas.includes(id));
 assert.deepEqual(waterMegas,mega.filter(id=>meta[id].types.includes('water')));
 assert.deepEqual(ids('mega&6'),mega.filter(id=>String(id).includes('6')));
 assert.deepEqual(ids('mega,primal'),[...new Set([...mega,...primal])].sort((a,b)=>a-b));
 assert.deepEqual(ids('meganium'),[154]);assert.deepEqual(ids('mega&charmander'),[]);
 state.mainMode.evo=true;assert.deepEqual(ids('mega&charizard'),[4,5,6]);state.mainMode.evo=false;
 state.mainMode.selected=true;state.main={6:'include',382:'exclude'};assert.deepEqual(ids('mega'),[6]);state.mainMode.exclude=true;assert.deepEqual(ids('primal'),[382]);
 state.visit=true;state.filterMode.selected=true;state.builder={filter:{scope:[6]}};assert.deepEqual(ids('mega'),[6]);assert.deepEqual(ids('primal'),[]);
}
console.log('PASS V77 Mega/Primal search, AND/OR, family expansion, main and filter scope selection');

// V78 executes the actual choice/disabled/parent logic, independently in both directions.
for(const html of [current,future]){
 let p,notice='';const c={popKey:null,current:()=>p,val:()=>p.values,start:()=>{},markFamily:f=>{if(!p.order.includes(f))p.order.push(f)},notify:m=>notice=m,refresh:()=>{},familyColor:()=>'',TTSIcons:{route:()=>1,routes:{options:{},groups:{},families:{}}},cell:(label,fill,symbol,click,opts)=>({click,...opts})};vm.createContext(c);
 vm.runInContext(html.slice(html.indexOf('function disabledReason('),html.indexOf('function cell('))+html.slice(html.indexOf('function criterionFamily('),html.indexOf('function familyButton('))+html.slice(html.indexOf('function option('),html.indexOf('function fitRegions(')),c);
 vm.runInContext(html.slice(html.indexOf('/* Structured AST'),html.indexOf('/* Species-only global badge')),c);
 for(const owner of ['mega','evolution']){
  const other=owner==='mega'?'evolution':'mega';p={values:{},order:[]};
  const choice=f=>c.option('megaevolve',true,f,'Mega Evolvable','megaevolve','#aaa','toggle');
  choice(owner).click();assert.equal(p.megaevolveSource,owner);assert.equal(p.values.megaevolve,true);
  assert.equal(c.isConfigured(owner),true);assert.equal(c.isConfigured(other),false);
  assert.equal(choice(owner).chosen,true);assert.equal(choice(owner).disabled,false);
  assert.equal(choice(other).chosen,false);assert.equal(choice(other).disabled,true);
  const before=JSON.stringify(p);choice(other).click();assert.equal(JSON.stringify(p),before);assert(notice.startsWith('Already selected in '));
  // Saving/editing clones structured portions; location survives that round trip.
  p=JSON.parse(JSON.stringify(p));assert.equal(choice(owner).chosen,true);assert.equal(choice(other).disabled,true);
  const compiled=c.TTSCompiler.portion(p);assert.equal(c.TTSCompiler.stringify(compiled.ast),'megaevolve');assert.deepEqual(Array.from(compiled.families),[owner]);
  p.exclude=true;assert.equal(c.TTSCompiler.stringify(c.TTSCompiler.portion(p).ast),'!megaevolve');p.exclude=false;
  choice(owner).click();assert.equal(p.values.megaevolve,undefined);assert.equal(p.megaevolveSource,undefined);assert.equal(choice(other).disabled,false);
  choice(other).click();assert.equal(p.megaevolveSource,other);assert.equal(c.isConfigured(owner),false);assert.equal(c.isConfigured(other),true);
  // Real criteria in the other family still mark that family independently.
  if(other==='evolution')p.values.megalevel=[1];else p.values.evolution=['evolve'];assert.equal(c.isConfigured(owner),true);
 }
 p={values:{megaevolve:true},order:['mega']};assert.equal(c.isConfigured('mega'),true);assert.equal(c.isConfigured('evolution'),false);assert(c.disabledReason('megaevolve',true,'evolution'));
 p={values:{mega:true},order:['mega']};for(const f of ['mega','evolution'])assert.equal(c.disabledReason('megaevolve',true,f),'Mega is already selected');
}
console.log('PASS V78 symmetric location states, blocked duplicate, deselect/reselect, saved ownership, legacy values and compiler');
