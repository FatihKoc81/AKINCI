"use strict";
const assert = require("node:assert/strict");
const {readFileSync} = require("node:fs");
const {createContext, runInContext} = require("node:vm");
const source = readFileSync("www/js/guncelle.js","utf8");
const url = "https://cdn.jsdelivr.net/gh/FatihKoc81/AKINCI@"+"a".repeat(40)+"/AKINCI.apk";
const valid = {kod:31,ad:"1.9.1",boyut:12000000,sha256:"b".repeat(64),url};
async function fixture({pkg="com.fatihkoc.akinci.test", current=30, data=valid, platform="android", failInfo=false, plugin=true, hidden=false, result="kurulum", downloadError=null}={}) {
  const calls=[],fetches=[],dialogs=[];
  let invisible=hidden;
  const location={href:""};
  const ctx=createContext({
    window:{AKINCI_SURUM:"1.9.0",Capacitor:{}}, location,
    document:{getElementById: id=>id==="modal"?{classList:{contains:()=>invisible}}:null},
    UI:{modal:html=>dialogs.push(html),toast:()=>{},modalKapat:()=>{invisible=true}},
    AbortController, setTimeout:()=>0, clearTimeout:()=>{},setInterval:()=>0,clearInterval:()=>{},
    Capacitor:{getPlatform:()=>platform,isPluginAvailable:()=>plugin,
      nativePromise:async(_name,m,arg)=>{
        calls.push([m,arg]);
        if(m==="bilgi") { if(failInfo) throw Error("unavailable");return {kod:current,ad:"1.9.0",paket:pkg}; }
        if(m==="kur"){ if(downloadError) throw {code:downloadError}; return {durum:result};}
        return {};
      }},
    fetch:async u=>{fetches.push(u);return {ok:true,json:async()=>data};}
  });
  ctx.window.Capacitor=ctx.Capacitor;
  await runInContext(source+"\nGuncelle.bak()",ctx);
  return {calls,fetches,dialogs,location};
}
(async()=>{
  let r=await fixture();
  assert.equal(r.calls.map(x=>x[0]).join(","),"bilgi,kur");
  assert.equal(r.calls[1][1].url,url);
  assert.equal(r.calls[1][1].sha256,valid.sha256);
  assert.match(r.dialogs.join(" "),/İndirme tamam \(%100\)/);
  assert.match(r.dialogs.at(-1),/Android kurulum ekranında/);
  r=await fixture({result:"izin"});
  assert.match(r.dialogs.at(-1),/kendiliğinden açılır/);
  r=await fixture({current:31});
  assert.equal(r.calls.length,1);
  assert.match(r.dialogs.at(-1),/Sürümün güncel/);
  for(const bad of [{...valid,url:"https://evil.example/AKINCI.apk"},{...valid,sha256:"xyz"},{...valid,boyut:0},{...valid,boyut:121*1024*1024}]) {
    r=await fixture({data:bad});assert.equal(r.calls.length,1);assert.equal(r.fetches.length,2);assert.match(r.dialogs.at(-1),/Bakılamadı/);
  }
  r=await fixture({pkg:"com.fatihkoc.akinci"});assert.equal(r.fetches.length,0);assert.match(r.location.href,/play\.google\.com/);
  r=await fixture({failInfo:true,plugin:false});assert.equal(r.fetches.length,0);assert.match(r.location.href,/play\.google\.com/);
  r=await fixture({failInfo:true,plugin:true});assert.equal(r.location.href,"");assert.match(r.dialogs.at(-1),/Bakılamadı/);
  r=await fixture({platform:"web"});assert.equal(r.calls.length,0);assert.equal(r.fetches.length,0);
  r=await fixture({hidden:true});assert.equal(r.calls.length,1);
  r=await fixture({downloadError:"IMZA"});assert.match(r.dialogs.at(-1),/aynı imzayı/);
  console.log("PASS: one-tap update; pending permission; same version; invalid CDN/hash/size; Play/web separation; cancel; signature mismatch.");
})().catch(e=>{console.error(e);process.exitCode=1});
