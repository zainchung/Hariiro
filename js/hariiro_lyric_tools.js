// Hariiro: lyric helpers without panel state (Round 18, Phase E1).
// SPDX-License-Identifier: MIT - Copyright (c) 2026 zainchung - see LICENSE
//  - fileNames(): the file names ESLyric can be configured to save under.
//  - singSeconds(): how long a line takes to sing, for LRC files with line stamps only.
//  - createOffsets(): per-track timing offsets, kept in a window property of the panel.
//  - ownNames() / openLyricsNames(): the names ESLyric / OpenLyrics save under (Round 45, also the Web UI's).
//  - eslyricSettings(): ESLyric's save location / file name, tag names and lyric sources (Round 34).
'use strict';
var HariiroLyricTools=(function(){
 // f = {artist, albumArtist, album, title, track, stem}, already cleaned for file names.
 // The first nine are the Round 11 list (same order); the rest were added in Round 18.
 function fileNames(f){
  const {artist,album,title,stem}=f;
  const albumArtist=f.albumArtist&&f.albumArtist!==artist?f.albumArtist:'';
  const track=f.track||'';
  return [...new Set([
   artist&&title?artist+' - '+title:'',
   artist&&title?artist+'-'+title:'',
   title&&artist?title+' - '+artist:'',
   title,stem,
   artist&&title?artist+'\\'+title:'',
   artist&&title?artist+'\\'+artist+' - '+title:'',
   album&&title?album+'\\'+title:'',
   artist&&album&&title?artist+'\\'+album+'\\'+title:'',
   // Round 18
   artist&&title?artist+'_'+title:'',
   artist&&album&&title?artist+' - '+album+' - '+title:'',
   albumArtist&&title?albumArtist+' - '+title:'',
   track&&title?track+'. '+title:'',
   track&&title?track+' - '+title:'',
   track&&title?track+' '+title:'',
   track&&artist&&title?track+'. '+artist+' - '+title:'',
   album&&track&&title?album+'\\'+track+'. '+title:'',
   album&&track&&title?album+'\\'+track+' - '+title:''
  ].filter(Boolean))];
 }
 // Round 45: a name as the tags give it, spaces at its ends (also full-width ones) included, then without them.
 function cleanPart(s){return s.replace(/[<>:"/|?*\x00-\x1f]/g,'_').replace(/[. ]+$/g,'').replace(/\s+/g,' ').trim().slice(0,160);}
 function ownNames(name){
  const parts=String(name||'').split('\\');
  if(!parts.join('').trim())return [];
  return [...new Set([parts.map(v=>v.replace(/[<>:"/|?*\x00-\x1f]/g,'_')),parts.map(cleanPart)]
   .map(v=>v.filter(Boolean).join('\\')).filter(Boolean))];
 }
 // OpenLyrics' default, in %profile%\lyrics: $replace([%artist% - ][%title%],/,-,\,-,<,-,>,-,:,-,",-,|,-,?,-,*,-)
 function openLyricsNames(artist,title){
  const a=String(artist||''),t=String(title||'');
  if(!t.trim())return [];
  return [...new Set([v=>v,v=>v.trim()].map(fit=>((a.trim()?fit(a)+' - ':'')+fit(t))
   .replace(/[/\\<>:"|?*]/g,'-').replace(/[\x00-\x1f]/g,'_')))];
 }
 // A track's local file path, or '' for streams and unknown schemes. Portable foobar2000
 // stores "file-relative://..\Music\x.flac", relative to its own folder (fb.FoobarPath).
 function localPath(path,foobarDir){
  let p=String(path||'');
  const rel=/^file-relative:\/\//i.exec(p);
  if(rel){
   const base=String(foobarDir||'');
   if(!/^(?:[A-Za-z]:[\\/]|\\\\)/.test(base))return '';
   const parts=base.replace(/[\\/]+$/,'').split(/[\\/]/);
   const root=parts[0]===''?2:1; // "\\server\share" keeps two leading parts
   for(const seg of p.slice(rel[0].length).split(/[\\/]/)){
    if(!seg||seg==='.')continue;
    if(seg==='..'){if(parts.length<=root+(root===2?1:0))return '';parts.pop();}
    else parts.push(seg);
   }
   return parts.join('\\');
  }
  p=p.replace(/^file:\/\//i,'');
  if(/^\/[A-Za-z]:[\\/]/.test(p))p=p.slice(1); // file:///C:/Music/... on Windows
  if(!p||p.indexOf('://')>=0||/^(?:https?|navidrome):/i.test(p))return '';
  return p;
 }
 // Rough singing time: CJK and kana take a beat each, Latin letters about a third of one,
 // spaces and punctuation almost nothing. At least one second.
 // Round 42: chosen lyric folders. "%fb2k_profile_path%\\x" and "%fb2k_path%\\x" follow foobar2000
 // when it moves. expandFolder -> absolute path, or '' when the entry is neither; portableFolder ->
 // the entry as stored: inside the profile / foobar2000's folder with the placeholder.
 const ABSOLUTE=/^(?:[A-Za-z]:[\\/]|\\\\)/;
 function trimSlash(p){return String(p||'').trim().replace(/[\\/]+$/,'');}
 function expandFolder(entry,profileDir,foobarDir){
  const e=trimSlash(entry),m=/^%(fb2k_profile_path|fb2k_path)%(?:[\\/]+(.*))?$/i.exec(e);
  if(!m)return ABSOLUTE.test(e+'\\')?e:'';
  return localPath('file-relative://'+(m[2]||''),trimSlash(m[1].toLowerCase()==='fb2k_path'?foobarDir:profileDir));
 }
 function portableFolder(entry,profileDir,foobarDir){
  const e=trimSlash(entry),low=e.replace(/\//g,'\\').toLowerCase();
  for(const [mark,dir] of [['%fb2k_profile_path%',profileDir],['%fb2k_path%',foobarDir]]){
   const base=trimSlash(dir).replace(/\//g,'\\').toLowerCase();
   if(!base)continue;
   if(low===base)return mark;
   if(low.startsWith(base+'\\'))return mark+e.slice(base.length).replace(/\//g,'\\');
  }
  return e;
 }
 const BEAT=0.32;
 function singSeconds(text){
  let beats=0;
  for(const ch of Array.from(String(text||''))){
   if(/[\s.,!?'"、。，．！？「」『』（）()\-–—~〜・…]/.test(ch))beats+=0.1;
   else if(/[A-Za-z0-9]/.test(ch))beats+=0.35;
   else beats+=1;
  }
  return Math.max(1,beats*BEAT);
 }
 // Offsets in seconds per track key; + shows lyrics earlier. At most LIMIT tracks are
 // remembered (the oldest change is dropped first).
 const LIMIT=500,MAX=30,STEP=0.5;
 function createOffsets(property){
  let map={};
  try{const raw=JSON.parse(String(window.GetProperty(property,'{}')||'{}'));
   if(raw&&typeof raw==='object'&&!Array.isArray(raw))
    for(const k of Object.keys(raw)){const v=Number(raw[k]);if(Number.isFinite(v)&&v)map[k]=clamp(v);}
  }catch(e){map={};}
  function clamp(v){return Math.round(Math.max(-MAX,Math.min(MAX,v))*1000)/1000;}
  function save(){window.SetProperty(property,JSON.stringify(map));}
  function get(key){return key&&map[key]?map[key]:0;}
  function set(key,value){
   if(!key)return 0;
   const v=clamp(Number(value)||0);
   delete map[key];
   if(v)map[key]=v;
   const keys=Object.keys(map);
   for(let i=0;i<keys.length-LIMIT;i++)delete map[keys[i]];
   save();return v;
  }
  function nudge(key,steps){return set(key,get(key)+steps*STEP);}
  function reset(key){return set(key,0);}
  return Object.freeze({get,set,nudge,reset});
 }
 // Round 34: profile\configuration\foo_uie_eslyric.dll.cfg holds ESLyric's save settings in a
 // protobuf message: field 8 = location, field 9 = file name, followed by field 10 (ESLyric 1.0.7.0,
 // checked on the owner's machine). utils.ReadTextFile gives the file as UTF-8 text with invalid
 // bytes replaced, so the length prefixes (UTF-8 byte counts, < 128 here) are matched by re-counting.
 // Before them, field 7 holds {1: tag names (Tags source), 3, 6: scripts, 7}; after them, field 17
 // lists the lyric sources in ESLyric's order: {1: ticked (left out when not), 2: GUID}.
 // Returns {location, filename, tags: [..] | null, sources: [{id, on}] | null} or null.
 function utf8Length(ch){const c=ch.codePointAt(0);return c<0x80?1:c<0x800?2:c<0x10000?3:4;}
 function pbString(text,i){
  if(i>=text.length)return null;
  const n=text.charCodeAt(i);
  if(n>=0x80)return null;
  let j=i+1,bytes=0;
  while(bytes<n&&j<text.length){const ch=String.fromCodePoint(text.codePointAt(j));bytes+=utf8Length(ch);j+=ch.length;}
  if(bytes!==n)return null;
  const value=text.slice(i+1,j);
  return /[\u0000-\u001f\ufffd]/.test(value)?null:{value,end:j};
 }
 // Tag names: the run of field-1 strings that ends exactly at field 3, the last one before `end`.
 function eslyricTags(t,end){
  for(let f3=t.lastIndexOf('\u001a',end);f3>=0&&f3>end-1200;f3=t.lastIndexOf('\u001a',f3-1)){
   const fmt=pbString(t,f3+1);
   if(!fmt||(t[fmt.end]!=='2'&&t[fmt.end]!=='9'))continue;
   for(let s=Math.max(0,f3-600);s<f3;s++){
    if(t[s]!=='\n')continue;
    const names=[];let i=s;
    while(i<f3&&t[i]==='\n'){const v=pbString(t,i+1);if(!v)break;names.push(v.value);i=v.end;}
    if(i===f3&&names.length)return names;
   }
   return null;
  }
  return null;
 }
 function eslyricSources(t,start){
  const re=/\u0001[(&](?:\u0008([\u0000\u0001]))?\u0012\$([0-9A-Fa-f]{8}-[0-9A-Fa-f]{4}-[0-9A-Fa-f]{4}-[0-9A-Fa-f]{4}-[0-9A-Fa-f]{12})/g;
  re.lastIndex=start;
  const out=[];let m,last=start;
  while((m=re.exec(t))&&m.index-last<64){out.push({id:m[2].toUpperCase(),on:m[1]==='\u0001'});last=re.lastIndex;}
  return out.length?out:null;
 }
 function eslyricSettings(text){
  const t=String(text||'');
  for(let i=t.indexOf('B');i>=0;i=t.indexOf('B',i+1)){
   const location=pbString(t,i+1);
   if(!location||t[location.end]!=='J')continue;
   const filename=pbString(t,location.end+1);
   if(!filename||t[filename.end]!=='P')continue;
   if(!location.value||!filename.value)continue;
   return {location:location.value,filename:filename.value,tags:eslyricTags(t,i),sources:eslyricSources(t,filename.end)};
  }
  return null;
 }
 // ESLyric's built-in sources (Lyric Sources page); the others are online search scripts.
 const ESLYRIC_SOURCES=Object.freeze({ASSOCIATIONS:'D74A0EEF-FA49-41CD-9049-EC237085F277',
  TAGS:'376B7154-C21D-45E8-B6F2-06ED94CBCACF',LOCAL_FILE:'8D9F9578-CE52-46C5-BEFC-505B5CBBDAB3'});
 return Object.freeze({fileNames,ownNames,openLyricsNames,localPath,expandFolder,portableFolder,singSeconds,createOffsets,eslyricSettings,ESLYRIC_SOURCES,OFFSET_STEP:STEP});
})();
