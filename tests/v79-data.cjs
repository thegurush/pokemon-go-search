const A=require('assert/strict'),fs=require('fs'),R=require('../rankings/core.cjs');
const forms=require('../data/selectable-forms.json'),roster=require('../rankings/refresh-inputs/roster.json');R.validateForms(forms);
A(forms.length>0);A(forms.every(f=>!f.shadow&&f.released&&f.releaseEvidence.length));
for(const f of forms)A.deepEqual(f,roster.forms.find(x=>x.key===f.key),'Catalog must retain reviewed source metadata');
const html=fs.readFileSync('index.html','utf8');A.deepEqual(JSON.parse(html.match(/const TTSSelectableForms=(.*);\n/)[1]),forms);
const snapshot=require('../data/attacker-rankings.json'),session=require('../rankings/session.cjs').create({...snapshot,forms:[...new Map([...forms,...snapshot.forms].map(f=>[f.key,f])).values()]});
for(const f of forms){const id='form:'+f.key;A.equal(session.formForTarget(id).species,f.species);const text=R.stringify(session.identify(id).ast);A(!/@[123]/.test(text));A(text.includes(String(f.species)));}
console.log('PASS all '+forms.length+' normal-deck forms: source equality, release evidence, no Shadows, native identification without moves');
