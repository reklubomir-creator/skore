'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
// Exercise the exact browser script against a minimal fake DOM. No network or real player data.
class Node {
 constructor(tag=''){this.tag=tag;this.attrs=new Map();this.children=[];this.handlers={};this.nodes=new Map();this.dataset={};this.open=false;this.hidden=true;this.isConnected=true;this.textContent='';}
 setAttribute(k,v){this.attrs.set(k,v)} hasAttribute(k){return this.attrs.has(k)}
 attachShadow(){return this.shadow=new Node('shadow')}
 append(...xs){this.children.push(...xs)}
 addEventListener(name,fn){this.handlers[name]=fn}
 querySelector(sel){if(!this.nodes.has(sel))this.nodes.set(sel,new Node(sel));return this.nodes.get(sel)}
 querySelectorAll(sel){if(sel!=='.copy')return[];return ['account','message'].map(copy=>{const b=new Node('button');b.dataset.copy=copy;return b})}
 showModal(){this.open=true} close(){this.open=false;this.handlers.close?.()}
 focus(){this.focused=true}
}
class Anchor extends Node {constructor(href){super('a');this.href=href;}}
const handlers={},body=new Node('body');let dialog,requests=[];
const document={documentElement:new Node('html'),body,createElement:n=>{const el=new Node(n);if(n==='dialog')dialog=el;return el},addEventListener:(type,fn,capture)=>{handlers[type]=fn;assert.equal(capture,true)}};
const context=vm.createContext({document,HTMLAnchorElement:Anchor,URL,location:{href:'https://skore.lubarek.cz/'},navigator:{clipboard:{writeText:async()=>{}}},fetch:async(url,options)=>{requests.push([url,options]);return {ok:true,json:async()=>({schema:1,account:'1234/0100',apps:{score:{name:'Score test',message:'TEST',qr:'data:image/png;base64,AAAA'}}})}}});
vm.runInContext(fs.readFileSync(__dirname+'/support-dialog.js','utf8'),context);
const link=new Anchor('https://lubarek.cz/podpora.html?app=score');
function click(target=link,overrides={}){const event={button:0,defaultPrevented:false,composedPath:()=>[target],preventDefault(){this.defaultPrevented=true},stopImmediatePropagation(){this.stopped=true},...overrides};handlers.click(event);return event}
assert.equal(requests.length,0);assert.equal(dialog,undefined);
assert.equal(click(link,{ctrlKey:true}).defaultPrevented,false);assert.equal(click(new Anchor('https://example.com/')).defaultPrevented,false);assert.equal(requests.length,0);
const event=click();assert.equal(event.defaultPrevented,true);assert.equal(event.stopped,true);assert.equal(dialog.open,true);assert.equal(dialog.querySelector('h2').textContent,'Podpořit provoz aplikace');assert.equal(requests.length,1);assert.equal(requests[0][0],'https://lubarek.cz/support-data.json');assert.equal(requests[0][1].credentials,'omit');assert.equal(requests[0][1].referrerPolicy,'no-referrer');
(async()=>{await new Promise(setImmediate);assert.equal(dialog.querySelector('.pay').hidden,false);assert.equal(dialog.querySelector('.account').textContent,'1234/0100');assert.equal(dialog.querySelector('.message').textContent,'TEST');assert.equal(dialog.querySelector('.qr').src,'data:image/png;base64,AAAA');dialog.querySelector('.close').handlers.click();assert.equal(dialog.open,false);assert.equal(link.focused,true);console.log('Support dialog opens in app, fetch is click-gated, Score text/QR and close/return focus passed.');})().catch(err=>{console.error(err);process.exitCode=1});
