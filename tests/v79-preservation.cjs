'use strict';
const fs=require('fs'),A=require('assert/strict');
module.exports=function restore(html){
 const siteIcons='<link rel="icon" type="image/x-icon" href="https://thegurush.github.io/pokemon-go-search/favicon.ico?v=safari-2"><link rel="icon" type="image/png" sizes="96x96" href="https://thegurush.github.io/pokemon-go-search/favicon-96x96.png?v=safari-2"><link rel="icon" type="image/png" sizes="180x180" href="https://thegurush.github.io/pokemon-go-search/apple-touch-icon.png?v=safari-2"><link rel="icon" type="image/svg+xml" sizes="any" href="https://thegurush.github.io/pokemon-go-search/favicon.svg?v=safari-2"><link rel="apple-touch-icon" sizes="180x180" href="https://thegurush.github.io/pokemon-go-search/apple-touch-icon.png?v=safari-2">';
 const title='<title>Tap to Search</title>';
 A.equal(html.split(title+siteIcons).length-1,1,'Expected all site icons in the page head');
 const pngIcon=fs.readFileSync('favicon-96x96.png');
 A.equal(pngIcon.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
 A.equal(pngIcon.readUInt32BE(16),96);
 A.equal(pngIcon.readUInt32BE(20),96);
 const touch=fs.readFileSync('apple-touch-icon.png');
 A.equal(touch.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
 A.equal(touch.readUInt32BE(16),180);
 A.equal(touch.readUInt32BE(20),180);
 const svgIcon=fs.readFileSync('favicon.svg','utf8');
 const embedded=svgIcon.match(/xlink:href="data:image\/png;base64,([A-Za-z0-9+/=]+)"/);
 A(embedded,'SVG must embed the approved PNG artwork');
 A.deepEqual(Buffer.from(embedded[1],'base64'),touch,'SVG artwork must match the Apple touch icon byte-for-byte');
 const favicon=fs.readFileSync('favicon.ico');
 A.equal(favicon.readUInt32LE(0),0x00010000);
 A.equal(favicon.readUInt16LE(4),3);
 for(const [i,size] of [16,32,48].entries()){
  const offset=6+i*16;
  A.equal(favicon[offset],size);
  A.equal(favicon[offset+1],size);
  A(favicon.readUInt32LE(offset+12)+favicon.readUInt32LE(offset+8)<=favicon.length);
 }
 html=html.replace(title+siteIcons,title);
 for(const [before,after] of JSON.parse(fs.readFileSync('tests/v90-edits.json','utf8')).reverse()){
  A.equal(html.split(after).length-1,1,'V90 edit missing or duplicated');html=html.replace(after,before);
 }
 for(const [before,after] of JSON.parse(fs.readFileSync('tests/v88-edits.json','utf8')).reverse()){
  A.equal(html.split(after).length-1,1,'V88 edit missing or duplicated');html=html.replace(after,before);
 }
 for(const [before,after] of JSON.parse(fs.readFileSync('tests/v87-edits.json','utf8')).reverse()){
  A.equal(html.split(after).length-1,1,'V87 edit missing or duplicated');html=html.replace(after,before);
 }
 for(const [before,after] of JSON.parse(fs.readFileSync('tests/v86-edits.json','utf8')).reverse()){
  A.equal(html.split(after).length-1,1,'V86 edit missing or duplicated');html=html.replace(after,before);
 }
 for(const [before,after] of JSON.parse(fs.readFileSync('tests/v85-edits.json','utf8')).reverse()){
  A.equal(html.split(after).length-1,1,'V85 edit missing or duplicated');html=html.replace(after,before);
 }
 for(const [before,after] of JSON.parse(fs.readFileSync('tests/v84-edits.json','utf8')).reverse()){
  A.equal(html.split(after).length-1,1,'V84 edit missing or duplicated');html=html.replace(after,before);
 }
 for(const [before,after] of JSON.parse(fs.readFileSync('tests/v83-edits.json','utf8')).reverse()){
  A.equal(html.split(after).length-1,1,'V83 edit missing or duplicated');html=html.replace(after,before);
 }
 for(const [before,after] of JSON.parse(fs.readFileSync('tests/v82-edits.json','utf8')).reverse()){
  A.equal(html.split(after).length-1,1,'V82 edit missing or duplicated');html=html.replace(after,before);
 }
 for(const [before,after] of JSON.parse(fs.readFileSync('tests/v81-edits.json','utf8')).reverse()){
  A.equal(html.split(after).length-1,1,'V81 edit missing or duplicated');html=html.replace(after,before);
 }
 for(const [before,after] of JSON.parse(fs.readFileSync('tests/v80-edits.json','utf8')).reverse()){
  A.equal(html.split(after).length-1,1,'V80 edit missing or duplicated');html=html.replace(after,before);
 }
 for(const [before,after] of JSON.parse(fs.readFileSync('tests/v79-edits.json','utf8')).reverse()){
  if(after.startsWith('const TTSSelectableForms=')){
   const catalog=/^const TTSSelectableForms=\[.*\];$/gm;
   A.equal([...html.matchAll(catalog)].length,1,'Expected one embedded form catalog');
   html=html.replace(catalog,()=>after.split('\n')[0]);
  }
  A.equal(html.split(after).length-1,1,'V79 approved edit missing or duplicated: '+after.slice(0,70));html=html.replace(after,before);
 }
 return html;
};
