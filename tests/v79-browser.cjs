'use strict';
const A=require('assert/strict'),path=require('path');
module.exports=async browser=>{
 for(const width of [320,390,844,1280]){
  const page=await browser.newPage({viewport:{width,height:844},hasTouch:true});const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('file://'+path.resolve('index.html'),{waitUntil:'domcontentloaded'});
  const search=page.locator('#search'),anchor=page.locator('#grid [data-pokemon-id="6"]'),picker=page.getByRole('dialog',{name:'Charizard forms'});
  await search.fill('charizard');const deckBefore=await anchor.boundingBox();await anchor.click();A.equal(await picker.count(),1);A.equal(await page.locator('#output').inputValue(),'');
  const bounds=await picker.boundingBox();A(bounds.x>=0&&bounds.x+bounds.width<=width+1);A(bounds.y>=0&&bounds.y+bounds.height<=844+1);
  A.deepEqual(await anchor.boundingBox(),deckBefore,'Opening must not move deck');
  const forms=picker.locator('.card');
  for(const form of await forms.all()){
   const rect=await form.boundingBox();
   A.equal(rect.y,bounds.y);A.equal(rect.height,bounds.height);A.equal(rect.width,deckBefore.width);
   await form.locator('img.sprite-ready').waitFor();
   A(parseFloat(await form.locator('img').evaluate(e=>e.style.width))>0);
  }
  const baseBorder=await anchor.evaluate(e=>getComputedStyle(e).getPropertyValue('--accent').trim());
  const expectedBorder=await anchor.evaluate((e,color)=>{const swatch=document.createElement('span');swatch.style.color=color;e.append(swatch);const rgb=getComputedStyle(swatch).color;swatch.remove();return rgb;},baseBorder);
  const scale=await page.context().newCDPSession(page);
  const relativeX=async()=> (await forms.first().boundingBox()).x-(await anchor.boundingBox()).x;
  const offsetBeforeZoom=await relativeX();
  await scale.send('Emulation.setPageScaleFactor',{pageScaleFactor:1.5});
  await page.waitForFunction(()=>visualViewport.scale>1);
  A(Math.abs(await relativeX()-offsetBeforeZoom)<1);
  await scale.send('Emulation.setPageScaleFactor',{pageScaleFactor:1});
  await scale.detach();
  await picker.dispatchEvent('wheel',{deltaY:30});A.equal(await picker.count(),0);
  await anchor.click();
  await page.screenshot({path:`test-results/v79-picker-${width}.png`});
  A.deepEqual(await picker.locator('.name').allTextContents(),['Mega X','Mega Y']);
  await picker.locator('[data-selection-key="form:deck/charizard_mega_x"]').click();A.equal(await picker.count(),0);A.equal(await anchor.getAttribute('aria-pressed'),'true');
  // Closing the group restores the regular card's border and shadow transitions.
  await page.waitForFunction(({selector,border})=>{
   const card=document.querySelector(selector);
   if(!card||card.classList.contains('form-anchor-open'))return false;
   const style=getComputedStyle(card);
   return style.borderTopColor===border&&style.boxShadow.includes('inset');
  },{selector:'#grid [data-pokemon-id="6"]',border:expectedBorder});
  A.match(await anchor.evaluate(e=>getComputedStyle(e).boxShadow),/inset/);
  let state=await page.evaluate(()=>({...TTS.state.main}));A.equal(state['form:deck/charizard_mega_x'],'include');A(!state['6']);A(!/@[123]|!shadow/.test(await page.locator('#output').inputValue()));
  await anchor.click();const picked=picker.locator('[data-selection-key="form:deck/charizard_mega_x"]');
  A.equal(await picked.getAttribute('aria-pressed'),'true');
  const paint=await picked.evaluate(e=>{const css=getComputedStyle(e);return [css.backgroundColor,css.boxShadow,getComputedStyle(e,'::before').display];});
  A.equal(paint[0],'rgba(0, 0, 0, 0)');A.match(paint[1],/inset/);A.equal(paint[2],'none');
  await picked.locator('img.sprite-ready').waitFor();
  const spriteSize=await picked.locator('img').evaluate(e=>Math.max(parseFloat(e.style.width),parseFloat(e.style.height)));
  A(spriteSize>=50&&spriteSize<=62,'Reopened form must use normal artwork sizing');
  await picker.locator('[data-selection-key="form:deck/charizard_mega_y"]').click();state=await page.evaluate(()=>({...TTS.state.main}));A.equal(Object.keys(state).length,2);
  await anchor.click();await picker.locator('[data-selection-key="form:deck/charizard_mega_x"]').click();state=await page.evaluate(()=>({...TTS.state.main}));A(!state['form:deck/charizard_mega_x']);A(state['form:deck/charizard_mega_y']);
  await anchor.click();await page.locator('#search').click();A.equal(await picker.count(),0);A.deepEqual(await page.evaluate(()=>({...TTS.state.main})),state);
  await page.getByRole('switch',{name:'SELECTED',exact:true}).click();A.equal(await anchor.count(),1);await page.getByRole('switch',{name:'SELECTED',exact:true}).click();
  await anchor.click();await anchor.click();state=await page.evaluate(()=>({...TTS.state.main}));A.equal(state['6'],'include');A.equal(await picker.count(),0);
  await page.getByRole('switch',{name:'EXCLUDE',exact:true}).click();await anchor.click();await picker.locator('[data-selection-key="form:deck/charizard_mega_y"]').click();A.equal(await page.evaluate(()=>TTS.state.main['form:deck/charizard_mega_y']),'exclude');
  await search.fill('deoxys');await page.locator('#grid [data-pokemon-id="386"]').click();A.deepEqual(await page.locator('.tts-form-picker .name').allTextContents(),['Attack','Defense','Speed']);await page.keyboard.press('Escape');
  await search.fill('pikachu');
  const pikachu=page.locator('#grid [data-pokemon-id="25"]');
  await pikachu.click();
  A.equal(await page.locator('.tts-form-picker').count(),0,'Costumes must not open a form picker');
  await pikachu.click();
  await search.fill('zamazenta');
  const zamazenta=page.locator('#grid [data-pokemon-id="889"]');
  const hisForms=page.getByRole('dialog',{name:'Zamazenta forms'});
  await zamazenta.click();
  A.deepEqual(await hisForms.locator('.name').allTextContents(),['Crowned Shield']);
  A.equal(await zamazenta.locator('.name').textContent(),'Hero');
  const divider=await hisForms.locator('.card').evaluate(e=>{
   const style=getComputedStyle(e);
   return [style.borderLeftColor,style.borderRightColor,getComputedStyle(e.closest('.tts-form-picker'),'::after').borderTopColor];
  });
  A(divider.slice(0,2).includes(divider[2]),'Divider must use the shared outer border color');
  await page.keyboard.press('Escape');
  A.equal(await zamazenta.locator('.name').textContent(),'Zamazenta');
  await search.fill('bestfire');const card=page.locator('#grid .ranked-attacker:not(.selected):not(.main-excluded)').first();
  const colors=await card.evaluate(e=>[getComputedStyle(e).borderTopColor,getComputedStyle(e,'::before').backgroundColor,getComputedStyle(e,'::after').backgroundColor]);A(colors.every(c=>c===colors[0]));
  const shadow=page.locator('.ranked-shadow').first();if(await shadow.count())A(Math.abs((await shadow.boundingBox()).width-58.24)<.1);
  for(const name of await page.locator('#grid .name').allTextContents())A(!name.includes('(Mega'),'Use compact form label');
  await search.fill('31bestfire');A.equal(await page.locator('#tts-message').innerText(),'Choose 1–30 attackers.');
  await search.fill('');await page.locator('#tts-start').click();await page.getByRole('button',{name:'Top Attackers',exact:true}).click();
  const moves=page.getByRole('switch',{name:'Moveset',exact:true}),elite=page.getByRole('switch',{name:'Elite',exact:true});A.equal(await elite.count(),0);await moves.click();A.equal(await elite.getAttribute('aria-checked'),'true');
  await elite.click();A.equal(await elite.getAttribute('aria-checked'),'false');await moves.click();await moves.click();A.equal(await elite.getAttribute('aria-checked'),'true');
  const pos=await moves.boundingBox();await page.getByRole('button',{name:'Types',exact:true}).click();await page.locator('#tts-middle').evaluate(e=>e.scrollLeft=10000);A.equal((await moves.boundingBox()).x,pos.x);
  A(await moves.isVisible());A(await elite.isVisible());
  const fit=await page.locator('.tts-attacker-switches').evaluate(box=>{
   const tray=box.closest('#tts-builder').getBoundingClientRect();
   return [...box.querySelectorAll('button,.tts-toggle-label,.tts-switch-track')].every(e=>{const r=e.getBoundingClientRect();return r.top>=tray.top+2&&r.bottom<=tray.bottom-2&&r.left>=tray.left&&r.right<=tray.right;});
  });A(fit,'Both switch labels and tracks must fit completely inside tray');
  for(const control of [moves,elite]){
   const geometry=()=>control.evaluate(e=>{
    const label=e.firstElementChild,track=e.lastElementChild,thumb=track.firstElementChild;
    const l=label.getBoundingClientRect(),t=track.getBoundingClientRect(),h=thumb.getBoundingClientRect();
    return {above:l.bottom<=t.top,dx:Math.abs((l.left+l.right-t.left-t.right)/2),dy:Math.abs((h.top+h.bottom-t.top-t.bottom)/2),caps:getComputedStyle(label).textTransform};
   });
   for(let i=0;i<2;i++){
    const g=await geometry();A(g.above&&g.dx<1&&g.dy<1&&g.caps==='uppercase');
    if(control===elite)await control.click();
   }
  }
  await page.screenshot({path:`test-results/v80-${width}.png`});A.deepEqual(errors,[]);await page.close();
 }
 console.log('PASS V79 popup multi-form selection/deselection/exclusion, compact names, viewport fit, fixed switches, message and corner colors');
};
