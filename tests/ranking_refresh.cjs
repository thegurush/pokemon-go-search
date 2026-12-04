'use strict';
const A=require('node:assert/strict'),{guard,extendRoster,validateMovePools}=require('../rankings/refresh.cjs');
const clone=value=>JSON.parse(JSON.stringify(value));
const pokemon=[{id:36,form:'Normal',name:'Clefable',types:['Fairy'],released:true,shadow:false,stats:{baseAttack:178,baseDefense:162,baseStamina:216},fm:['Fairy Wind'],cm:['Moonblast']}];
const mega={...pokemon[0],form:'Mega',name:'Mega Clefable',types:['Fairy','Flying'],stats:{...pokemon[0].stats,baseAttack:253},temp_cm:['Moonblast+']};
const catalog=require('../data/selectable-forms.json').find(f=>f.key==='clefable_mega');
const source={forms:[],held:[]};
const joined=extendRoster(source,[catalog],[...pokemon,mega]);
A.deepEqual(joined.added.map(f=>[f.key,f.upstreamForm]),[['clefable_mega','Mega']]);
for(const changed of [{...mega,released:false},{...mega,types:['Fairy']},null]){
 const rows=changed?[changed]:[];
 const result=extendRoster(source,[catalog],rows);
 A.equal(result.added.length,0);A.equal(result.roster.held.length,1);
}
A.equal(extendRoster(source,[catalog],[mega,mega]).added.length,0);
A.throws(()=>extendRoster(source,[{...catalog,releaseEvidence:[]}],[mega]),/release evidence/);
A.throws(()=>extendRoster(source,[{...catalog,sprite:'https://example.com/36.png'}],[mega]),/sprite/);
A.throws(()=>extendRoster({forms:[catalog],held:[]},[],[{...mega,released:false}]),/release identity changed/);
A.equal(guard(pokemon,pokemon,'pogo_pkm.min.json'),0);
A.equal(guard(pokemon,[...pokemon,mega],'pogo_pkm.min.json'),1);
let changed=clone(pokemon);
changed[0].stats.baseAttack++;changed[0].cm.push('Psychic');
A.equal(guard(pokemon,changed,'pogo_pkm.min.json'),1);
for(const mutate of [x=>x.push(x[0]),x=>x[0].released='false',x=>x[0].types=['Unknown'],x=>x[0].cm.push(9),x=>x[0].stats.baseAttack=NaN,x=>x[0].stats.baseAttack=1001]){
 changed=clone(pokemon);mutate(changed);A.throws(()=>guard(pokemon,changed,'pogo_pkm.min.json'));
}
const moves={'pogo_fm.json':[{name:'Fairy Wind'}],'pogo_cm.json':[{name:'Moonblast'},{name:'Moonblast+'}]};
validateMovePools([mega],moves);
A.throws(()=>validateMovePools([{...mega,temp_cm:['Missing']}],moves),/Unlisted move/);
const fast={id:281,name:'Hidden Power Fire',type:'Fire',power:15,duration:1500,damage_window_start:1100,damage_window_end:1400,energy_delta:15};
const water={...fast,name:'Hidden Power Water',type:'Water'};
A.equal(guard([fast],[fast,water],'pogo_fm.json'),1);
for(const row of [{...fast,type:'Honey'},{...fast,power:-1},{...fast,duration:0},{...fast,energy_delta:-15},{...fast,damage_window_end:Infinity}]){
 A.throws(()=>guard([fast],[row],'pogo_fm.json'));
}
const cosmetics=[pokemon[0],{...clone(pokemon[0]),form:'Cosmetic'}];
changed=clone(cosmetics);changed[0].stats.baseAttack++;
A.throws(()=>guard(cosmetics,changed,'pogo_pkm.min.json'),/equivalent battle profiles diverged/);
changed[1].stats.baseAttack++;A.equal(guard(cosmetics,changed,'pogo_pkm.min.json'),2);
console.log('PASS ranking refresh admits cross-confirmed battle forms and validates current moves, source identities and equivalent appearances');
