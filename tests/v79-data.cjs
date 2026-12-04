const A=require('assert/strict'),fs=require('fs'),R=require('../rankings/core.cjs');
const forms=require('../data/selectable-forms.json'),roster=require('../rankings/refresh-inputs/roster.json');R.validateForms(forms);
A(forms.length>0);A(forms.every(f=>!f.shadow&&f.released&&f.releaseEvidence.length));
const reviewed=new Map(roster.forms.map(f=>[f.key,f]));
const sprites=new Set();
for(const f of forms){
 if(!f.availabilitySource){
  A.deepEqual(f,reviewed.get(f.key),'Catalog must retain reviewed source metadata');
  sprites.add(f.sprite);
  continue;
 }
 A.equal(f.availabilitySource,'pvpoke');
 A.equal(f.reviewed,false);
 A.equal(f.releaseEvidence.length,1);
 const [evidence]=f.releaseEvidence;
 A.equal(evidence.source,'PvPoke');A.equal(evidence.id,f.key);A.equal(evidence.released,true);
 A.match(evidence.sha256,/^[a-f0-9]{64}$/);
 A.match(f.sprite,/\/sprites\/pokemon\/[1-9][0-9]*\.png$/);
 A(!sprites.has(f.sprite),'New form must have its own art');
 sprites.add(f.sprite);
}
A(forms.some(f=>f.key==='clefable_mega'),'Released Mega Clefable belongs in the deck');
const html=fs.readFileSync('index.html','utf8');A.deepEqual(JSON.parse(html.match(/const TTSSelectableForms=(.*);\n/)[1]),forms);
const snapshot=require('../data/attacker-rankings.json'),session=require('../rankings/session.cjs').create({...snapshot,forms:[...new Map([...forms,...snapshot.forms].map(f=>[f.key,f])).values()]});
for(const f of forms){const id='form:deck/'+f.key;A.equal(session.formForTarget(id).species,f.species);const text=R.stringify(session.identify(id).ast);A(!/@[123]|!shadow/.test(text));A(text.includes(String(f.species)));}
const expected={
 raichu_alolan:'26&alola',vulpix_alolan:'37&alola',
 moltres_galarian:'146&galar',articuno_galarian:'144&galar',zapdos_galarian:'145&galar',
 slowpoke_galarian:'79&galar',tauros_aqua:'128&paldea&water',
 zacian_crowned_sword:'888&@behemoth blade',zamazenta_crowned_shield:'889&@behemoth bash',
 clefable_mega:'36&megaevolve',
 charizard_mega_x:'6&megaevolve',groudon_primal:'383&megaevolve'
};
for(const [key,query] of Object.entries(expected)){
 const id='form:deck/'+key;
 A.equal(R.stringify(session.identify(id).ast),query,key);
 A.equal(session.compile({[id]:'include'},[],{ordinaryPortion:()=>({empty:true})}).text,query,key);
}
A(session.identify('form:deck/charizard_mega_x').warnings.some(w=>w.includes('cannot be separated')));
A(R.stringify(session.identify('form:charizard_mega_x').ast).includes('!shadow'),'Ranked card identity keeps Shadow distinction');
const scoped=session.compile({},[{scope:['form:deck/raichu_alolan'],portions:[{}]}],{ordinaryPortion:()=>({valid:true,ast:{op:'atom',value:'shiny'}})});
A(scoped.text.includes('alola'));A(!scoped.text.includes('shadow'));
const vm=require('vm');
const pkm=new Map([[26,{id:26,name:'Raichu'}],[888,{id:888,name:'Zacian'}],[151,{id:151,name:'Mew'}],[150,{id:150,name:'Mewtwo'}],[154,{id:154,name:'Meganium'}],[250,{id:250,name:'Ho-Oh'}]]);
const context=vm.createContext({pkm,POKEMON:[...pkm.values()],norm:value=>value.toLowerCase()});
vm.runInContext(html.slice(html.indexOf('const speciesNames='),html.indexOf('function current()')),context);
const formatAtom=context.readableSearchAtom;
A.equal(session.compile({'form:deck/raichu_alolan':'include'},[],{ordinaryPortion:()=>({empty:true}),formatAtom}).text,'raichu&alola');
A.equal(session.compile({'form:deck/zacian_crowned_sword':'include'},[],{ordinaryPortion:()=>({empty:true}),formatAtom}).text,'zacian&@behemoth blade');
for(const value of ['151','154','250','#26','cp888','0'])A.equal(formatAtom(value),value);
A.equal(formatAtom('!26'),'!raichu');
A.equal(R.stringify({op:'atom',value:'26'},{maxCharacters:3,formatAtom}),'26');
console.log('PASS all '+forms.length+' normal-deck forms: source equality, release evidence, no Shadows, native card identification');
