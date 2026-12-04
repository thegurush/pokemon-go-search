'use strict';
const A=require('assert/strict'),path=require('path');
async function checkMobileFrames(browser){
 const narrow=await browser.newPage({viewport:{width:184,height:620},deviceScaleFactor:3,hasTouch:true});
 await narrow.goto('file://'+path.resolve('index.html'),{waitUntil:'domcontentloaded'});
 await narrow.locator('#search').fill('kyu,shay');
 const shaymin=narrow.locator('#grid > [data-pokemon-id="492"]');
 const kyurem=narrow.locator('#grid > [data-pokemon-id="646"]');
 const mimikyu=narrow.locator('#grid > [data-pokemon-id="778"]');
 await kyurem.tap();
 await kyurem.tap();
 A.equal(await kyurem.getAttribute('aria-pressed'),'true');
 const before=await kyurem.boundingBox();
 const normal=await shaymin.boundingBox();
 A.equal(before.width,normal.width);
 A.equal(before.height,normal.height);
 const border=await kyurem.evaluate(card=>({
  shadow:getComputedStyle(card).boxShadow,
  border:getComputedStyle(card).borderTopColor,
  clip:getComputedStyle(card).backgroundClip,
  frame:getComputedStyle(card,'::before').maskImage
 }));
 A(!border.shadow.includes('0px 0px 0px 1px'),'Selection must not paint an outer cream stroke');
 A.equal(border.border,'rgba(0, 0, 0, 0)','The layout border must not paint under the frame');
 A.equal(border.clip,'padding-box');
 A.match(border.frame,/fill-rule/,'The selected frame and diagonals share one paint mask');
 await shaymin.tap();
 const shayminForms=narrow.getByRole('dialog',{name:'Shaymin forms'});
 A.equal(await shayminForms.count(),1);
 A.equal(await kyurem.evaluate(card=>getComputedStyle(card).visibility),'hidden',
  'Selected Kyurem must not paint behind the expanded Shaymin forms');
 A(await mimikyu.isVisible(),'A card on the next row stays visible');
 A.deepEqual(await kyurem.evaluate(card=>{
  const {x,y,width,height}=card.getBoundingClientRect();
  return {x,y,width,height};
 }),before);
 await shayminForms.getByText('Sky',{exact:true}).tap();
 A.equal(await shayminForms.count(),0);
 A(await kyurem.isVisible(),'Closing the picker restores Kyurem');
 A.equal(await kyurem.getAttribute('aria-pressed'),'true');
 await narrow.locator('#search').fill('meowth,persian,psyduck');
 const meowth=narrow.locator('#grid > [data-pokemon-id="52"]');
 await meowth.tap();
 const meowthForms=narrow.getByRole('dialog',{name:'Meowth forms'});
 const displacement=await meowthForms.locator('.card').first().evaluate(form=>{
  const anchor=document.querySelector('.form-anchor-open');
  const main=anchor.closest('main');
  const previous=main.style.getPropertyValue('padding-top');
  // Reproduce the header reservation change, then measure both cards in the same layout.
  main.style.setProperty('padding-top',parseFloat(getComputedStyle(main).paddingTop)+24+'px','important');
  const delta=form.getBoundingClientRect().y-anchor.getBoundingClientRect().y;
  main.style.setProperty('padding-top',previous,'important');
  return delta;
 });
 A(Math.abs(displacement)<1,'Meowth and its forms must move together as the header reservation changes: '+displacement);
 await narrow.keyboard.press('Escape');
 await narrow.locator('#search').fill('alakazam');
 const alakazam=narrow.locator('#grid > [data-pokemon-id="65"]');
 const assertSolidCorner=async()=>{
  const encoded=(await alakazam.screenshot()).toString('base64');
  const {pixels,color}=await alakazam.evaluate(async(card,png)=>{
   const screenshot=new Image();screenshot.src='data:image/png;base64,'+png;await screenshot.decode();
   const canvas=document.createElement('canvas');canvas.width=screenshot.width;canvas.height=screenshot.height;
   const ctx=canvas.getContext('2d');ctx.drawImage(screenshot,0,0);
   ctx.fillStyle=getComputedStyle(card,'::before').backgroundColor;
   ctx.fillRect(canvas.width-1,0,1,1);
   const color=Array.from(ctx.getImageData(canvas.width-1,0,1,1).data).slice(0,3);
   const pixels=[];
   // Sample through the old border edge and the rounded join at both ends.
   const {width,height}=canvas;
   for(const [left,top,w,h] of [[18,6,9,12],[6,18,12,9],[width-27,height-18,9,12],[width-18,height-27,12,9]]){
    const join=ctx.getImageData(left,top,w,h).data;
    for(let i=0;i<join.length;i+=4)pixels.push(Array.from(join.slice(i,i+3)));
   }
   return {pixels,color};
  },encoded);
  A(pixels.every(rgb=>rgb.every((channel,i)=>Math.abs(channel-color[i])<=2)),
   'The enlarged frame must paint a solid color across the former corner seam');
 };
 await assertSolidCorner();
 await alakazam.tap();
 await alakazam.tap();
 await alakazam.evaluate(async card=>{
  await Promise.all(card.getAnimations().map(animation=>animation.finished));
 });
 A.equal(await alakazam.getAttribute('aria-pressed'),'true');
 await assertSolidCorner();
 await narrow.close();
}
async function checkMiscellaneousForms(browser){
 const page=await browser.newPage({viewport:{width:320,height:844},hasTouch:true});
 const errors=[];
 page.on('pageerror',error=>errors.push(error.message));
 await page.goto('file://'+path.resolve('index.html'),{waitUntil:'domcontentloaded'});
 const search=page.locator('#search');
 const output=page.locator('#output');
 const card=id=>page.locator('#grid > [data-pokemon-id="'+id+'"]');
 const picker=page.getByRole('dialog');
 const clear=async()=>{
  await page.getByRole('button',{name:'NONE',exact:true}).tap();
  await page.waitForFunction(()=>document.querySelector('#output').value==='');
 };

 await search.fill('rotom');
 await card(479).tap();
 A.equal(await picker.locator('.card').count(),5);
 const more=picker.getByRole('button',{name:'Show more Rotom forms'});
 const row=picker.locator('.tts-form-segment');
 A.equal(await row.evaluate(e=>e.scrollLeft),0);
 await more.tap();
 A((await row.evaluate(e=>e.scrollLeft))>0);
 await more.tap();
 await picker.getByRole('button',{name:'Rotom (Mow)',exact:true}).tap();
 A.equal(await picker.count(),0);
 A.equal(await output.inputValue(),'rotom&grass');
 A.equal(await card(479).getAttribute('aria-pressed'),'true');
 await card(479).tap();
 A.equal(await card(479).getAttribute('aria-pressed'),'false','A selected alternate must not mark the expanded base selected');
 await page.keyboard.press('Escape');
 await clear();

 await search.fill('castform');
 await card(351).tap();
 A.equal(await card(351).locator('.name').textContent(),'Normal');
 await card(351).tap();
 A.equal(await output.inputValue(),'castform&normal');
 A.equal(await card(351).locator('.name').textContent(),'Castform');
 await page.getByRole('switch',{name:'SELECTED',exact:true}).tap();
 A.equal(await card(351).count(),1);
 await clear();
 A.equal(await output.inputValue(),'');
 await card(351).tap();
 await picker.getByText('Sunny',{exact:true}).tap();
 await search.fill('wormadam');
 await card(413).tap();
 await picker.getByText('Trash',{exact:true}).tap();
 const terms=await output.inputValue();
 A(terms.includes('castform')&&terms.includes('wormadam')&&terms.includes('fire')&&terms.includes('steel'));
 await search.fill('castform,wormadam');
 await clear();

 await search.fill('mewtwo');
 await card(150).tap();
 await picker.getByText('Armored',{exact:true}).tap();
 A.equal(await output.inputValue(),'mewtwo&costume');
 await clear();
 await search.fill('burmy');
 await card(412).tap();
 A.equal(await picker.count(),0);
 A.equal(await output.inputValue(),'burmy');
 A.deepEqual(errors,[]);
 await page.close();
 console.log('PASS exact base and miscellaneous form selection, narrow form scrolling, combined queries, and unsearchable form hiding');
}
module.exports=async browser=>{
 await checkMiscellaneousForms(browser);
 await checkMobileFrames(browser);
 for(const width of [320,390,844,1280]){
  const page=await browser.newPage({viewport:{width,height:844},hasTouch:true});const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('file://'+path.resolve('index.html'),{waitUntil:'domcontentloaded'});
  const search=page.locator('#search'),anchor=page.locator('#grid > [data-pokemon-id="6"]'),picker=page.getByRole('dialog',{name:'Charizard forms'});
  if(width===390){
   // Leave the ordinary deck cards in place beneath the opened forms.
   const charizard=page.locator('#grid > [data-pokemon-id="6"]');
   const normal=await charizard.evaluate(card=>{
    const style=getComputedStyle(card),b=parseFloat(style.borderLeftWidth),r=parseFloat(style.borderRightWidth);
    return {inner:card.getBoundingClientRect().width-b-r,b,r,gap:parseFloat(getComputedStyle(card.parentElement).columnGap),radius:style.borderTopLeftRadius,frame:getComputedStyle(card,'::before').maskImage};
   });
   await charizard.tap();
   A.equal(await picker.count(),1);
   const shared=await picker.evaluate(group=>{
    const frame=group.querySelector('.tts-form-outline');
    const anchor=document.querySelector('.form-anchor-open');
    const cards=[anchor,...group.querySelectorAll('.card')].sort((a,b)=>a.getBoundingClientRect().left-b.getBoundingClientRect().left);
    return {
     focusedForm:group.contains(document.activeElement),
     dividers:getComputedStyle(group,'::before').backgroundColor===getComputedStyle(frame).borderTopColor,
     accent:getComputedStyle(frame).borderTopColor,
     top:frame.getBoundingClientRect().top,
     radius:getComputedStyle(frame).borderTopLeftRadius,
     corners:[...frame.children].map(c=>{const st=getComputedStyle(c);return [st.width,st.height,st.clipPath];}),
     panelCorners:cards.map(card=>{
      const style=getComputedStyle(card);
      return {
       radii:[style.borderTopLeftRadius,style.borderTopRightRadius,style.borderBottomRightRadius,style.borderBottomLeftRadius],
       fills:['::before','::after'].map(pseudo=>getComputedStyle(card,pseudo).display)
      };
     }),
     interiors:cards.map(c=>{const r=c.getBoundingClientRect(),st=getComputedStyle(c);return [r.left+parseFloat(st.borderLeftWidth),r.right-parseFloat(st.borderRightWidth),st.backgroundClip,st.outlineStyle];})
    };
   });
   A.equal(shared.focusedForm,false,'Touch must not focus a form and introduce a native ring');
   A(shared.dividers);A.equal(shared.radius,normal.radius);A.match(normal.frame,/fill-rule/);
   A.deepEqual(shared.corners,[
    ['24px','24px','polygon(0px 0px, 100% 0px, 0px 100%)'],
    ['22px','22px','polygon(100% 0px, 100% 100%, 0px 100%)']
   ],'The shared diagonal fills must reach the outer edge of the frame');
   for(const {radii,fills} of shared.panelCorners){
    A.deepEqual(radii,Array(4).fill(normal.radius),'Each panel uses the normal card radius at all corners');
    A.deepEqual(fills,['none','none'],'Diagonal fills belong only to the shared outline');
   }
   for(const [i,[left,right,clip,outline]] of shared.interiors.entries()){
    A(Math.abs(right-left-normal.inner)<.1);A.equal(clip,'padding-box');A.equal(outline,'none');
    if(i)A(Math.abs(left-shared.interiors[i-1][1]-(normal.b+normal.r+normal.gap))<.1);
   }
   async function checkSeamPixels(path){
   const image=await page.screenshot({path,scale:'css'});
   const pixels=await page.evaluate(async({encoded,interiors,top})=>{
    const img=new Image();img.src='data:image/png;base64,'+encoded;await img.decode();
    const canvas=document.createElement('canvas');canvas.width=img.width;canvas.height=img.height;
    const context=canvas.getContext('2d');context.drawImage(img,0,0);
    const sample=[];
    for(let i=1;i<interiors.length;i++){
     const left=Math.ceil(interiors[i-1][1])+1,right=Math.floor(interiors[i][0])-1;
     for(const y of [top+15,top+44,top+77]){
      for(let x=left;x<right;x++)sample.push(Array.from(context.getImageData(x,Math.floor(y),1,1).data).slice(0,3));
     }
    }
    return sample;
   },{encoded:image.toString('base64'),interiors:shared.interiors,top:shared.top});
   const accent=shared.accent.match(/\d+/g).map(Number);
   A(pixels.length>0&&pixels.every(rgb=>rgb.every((channel,i)=>Math.abs(channel-accent[i])<=2)),
    'Full-deck Charizard seams must paint only the shared accent, including when selected');
   }
   await checkSeamPixels('test-results/v85-charizard-unselected.png');
   await charizard.tap();
   A.equal(await charizard.getAttribute('aria-pressed'),'true');
   await charizard.tap();
   await picker.locator('.card').first().tap();
   await charizard.tap();
   A.equal(await picker.locator('.card').first().getAttribute('aria-pressed'),'true');
   await checkSeamPixels('test-results/v85-charizard-selected.png');
   await page.keyboard.press('Escape');
   await page.getByRole('button',{name:'NONE',exact:true}).click();
   await page.waitForFunction(()=>Object.keys(TTS.state.main).length===0);
  }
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
  const beforeZoom=await forms.first().evaluate(form=>{
   const anchor=document.querySelector('.form-anchor-open');
   return {
    x:form.getBoundingClientRect().x-anchor.getBoundingClientRect().x,
    padding:getComputedStyle(anchor.closest('main')).paddingTop
   };
  });
  await scale.send('Emulation.setPageScaleFactor',{pageScaleFactor:1.5});
  await page.waitForFunction(padding=>visualViewport.scale>1&&getComputedStyle(document.querySelector('main')).paddingTop!==padding,beforeZoom.padding);
  const zoomed=await forms.first().evaluate(form=>{
   const anchor=document.querySelector('.form-anchor-open').getBoundingClientRect(),rect=form.getBoundingClientRect();
   return {x:rect.x-anchor.x,y:rect.y-anchor.y};
  });
  A(Math.abs(zoomed.x-beforeZoom.x)<1,'The form stays in the same grid column during zoom');
  A(Math.abs(zoomed.y)<1,'The form stays aligned when zoom changes the header reservation');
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
   return getComputedStyle(card,'::before').backgroundColor===border&&style.boxShadow.includes('inset');
  },{selector:'#grid > [data-pokemon-id="6"]',border:expectedBorder});
  A.match(await anchor.evaluate(e=>getComputedStyle(e).boxShadow),/inset/);
  let state=await page.evaluate(()=>({...TTS.state.main}));A.equal(state['form:deck/charizard_mega_x'],'include');A(!state['6']);A(!/@[123]|!shadow/.test(await page.locator('#output').inputValue()));
  await anchor.click();const picked=picker.locator('[data-selection-key="form:deck/charizard_mega_x"]');
  A.equal(await picked.getAttribute('aria-pressed'),'true');
  const paint=await picked.evaluate(e=>{
   const css=getComputedStyle(e);
   return [css.backgroundColor,css.boxShadow,...['::before','::after'].map(pseudo=>getComputedStyle(e,pseudo).display)];
  });
  A.equal(paint[0],await anchor.evaluate(e=>getComputedStyle(e).backgroundColor));
  A.match(paint[1],/inset/);
  A.deepEqual(paint.slice(2),['none','none'],'Selecting a form must keep its diagonal fills hidden');
  await picked.locator('img.sprite-ready').waitFor();
  const spriteSize=await picked.locator('img').evaluate(e=>Math.max(parseFloat(e.style.width),parseFloat(e.style.height)));
  A(spriteSize>=50&&spriteSize<=62,'Reopened form must use normal artwork sizing');
  await picker.locator('[data-selection-key="form:deck/charizard_mega_y"]').click();state=await page.evaluate(()=>({...TTS.state.main}));A.equal(Object.keys(state).length,2);
  await anchor.click();await picker.locator('[data-selection-key="form:deck/charizard_mega_x"]').click();state=await page.evaluate(()=>({...TTS.state.main}));A(!state['form:deck/charizard_mega_x']);A(state['form:deck/charizard_mega_y']);
  await anchor.click();await page.locator('#search').click();A.equal(await picker.count(),0);A.deepEqual(await page.evaluate(()=>({...TTS.state.main})),state);
  await page.getByRole('switch',{name:'SELECTED',exact:true}).click();A.equal(await anchor.count(),1);await page.getByRole('switch',{name:'SELECTED',exact:true}).click();
  await anchor.click();await anchor.click();state=await page.evaluate(()=>({...TTS.state.main}));A.equal(state['6'],'include');A.equal(await picker.count(),0);
  await page.getByRole('switch',{name:'EXCLUDE',exact:true}).click();await anchor.click();await picker.locator('[data-selection-key="form:deck/charizard_mega_y"]').click();A.equal(await page.evaluate(()=>TTS.state.main['form:deck/charizard_mega_y']),'exclude');
  await search.fill('deoxys');await page.locator('#grid > [data-pokemon-id="386"]').click();
  A.equal(await page.locator('.tts-form-picker').count(),0,'Deoxys stays selectable as a species');
  A.equal(await page.evaluate(()=>TTS.state.main[386]),'exclude');
  await search.fill('pikachu');
  const pikachu=page.locator('#grid > [data-pokemon-id="25"]');
  await pikachu.click();
  A.equal(await page.locator('.tts-form-picker').count(),0,'Costumes must not open a form picker');
  await pikachu.click();
  await search.fill('zamazenta');
  const zamazenta=page.locator('#grid > [data-pokemon-id="889"]');
  const hisForms=page.getByRole('dialog',{name:'Zamazenta forms'});
  await zamazenta.click();
  A.deepEqual(await hisForms.locator('.name').allTextContents(),['Crowned Shield']);
  A.equal(await zamazenta.locator('.name').textContent(),'Hero');
  const divider=await hisForms.locator('.card').evaluate(e=>{
   const group=e.closest('.tts-form-picker');
   return [getComputedStyle(group,'::before').backgroundColor,getComputedStyle(group.querySelector('.tts-form-outline')).borderTopColor];
  });
  A.equal(divider[0],divider[1],'Divider must use the shared outer border color');
  await page.keyboard.press('Escape');
  A.equal(await zamazenta.locator('.name').textContent(),'Zamazenta');
  await search.fill('bestfire');const card=page.locator('#grid .ranked-attacker:not(.selected):not(.main-excluded)').first();
  const colors=await card.evaluate(e=>{
   const expected=document.createElement('span');
   expected.style.color='var(--attacker-border)';
   e.append(expected);
   const ink=getComputedStyle(expected).color;
   expected.remove();
   return [getComputedStyle(e,'::before').backgroundColor,ink];
  });
  A.equal(colors[0],colors[1],'The unified frame uses the ranked attacking-type color');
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

module.exports.checkMobileFrames=checkMobileFrames;
module.exports.checkMiscellaneousForms=checkMiscellaneousForms;
