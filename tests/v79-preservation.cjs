'use strict';
const fs=require('fs'),A=require('assert/strict');
module.exports=function restore(html){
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
  A.equal(html.split(after).length-1,1,'V79 approved edit missing or duplicated: '+after.slice(0,70));html=html.replace(after,before);
 }
 return html;
};
