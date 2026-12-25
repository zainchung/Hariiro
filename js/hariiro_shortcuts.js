// Hariiro: keys assigned in foobar2000 (Preferences > Keyboard Shortcuts) come before the skin's own (round 54).
// SPDX-License-Identifier: MIT - Copyright (c) 2026 zainchung - see LICENSE
// foobar2000 2.x writes them to config.sqlite on Apply: configBlobs 'core.keyboardShortcuts', 40 bytes each:
//   key | modifiers << 8 (Shift 1, Ctrl 2, Alt 4), command GUID, sub GUID, kind (0 main menu, 1-3 context menu).
// JS Panel reads files as text only: bytes >= 0x80 are lost, so the records are recognised by their ASCII bytes. That is
// enough to know whether a key is taken; foobar2000 itself then runs its command. Of more than about 100 only the first ones are seen.
'use strict';
var HariiroShortcuts=(function(){
 const NAME='core.keyboardShortcuts',KEEP=1000;
 // A row's cell: ... rowid, header length 4, '9' = 22 characters of text, type of the blob, then name and blob.
 const CELL=/([\s\S]{0,2})([\s\S])\x049[\s\S]{1,3}core\.keyboardShortcuts/g;
 // The command's GUID may end in 00 itself (up to 3 looked for).
 const PLAIN=/([\s\S])([\0-\x0f])\0\0([\s\S]{2,15}?[^\0])(?:\0{16,19}[\x01-\x0f]\0{3}|\0{20,23}(?!\0)|\0{20})/y;
 const OTHER=/([\s\S])([\0-\x0f])\0\0([\s\S]{6,32}?)[\0-\x0f]\0{3}(?=[\s\S][\0-\x0f]\0\0)/y; // with a sub GUID
 // The commands the skin has its own version of (one history with its other actions).
 const lossy=bytes=>new RegExp('^'+bytes.map(b=>b<0x80?'\\x'+(b<16?'0':'')+b.toString(16):'!').join('').replace(/!+/g,m=>'[^\\0-\\x7f]{1,'+m.length+'}')+'$');
 const UNDO=lossy([0x33,0x0b,0x91,0x29,0xe9,0x79,0xda,0x40,0x99,0x2b,0x5a,0x4a,0xa4,0x28,0x1f,0x78]);
 const REDO=lossy([0x50,0x94,0x9d,0x7a,0xbf,0xa8,0x88,0x4a,0xb4,0x4f,0xdc,0xd8,0x3a,0x49,0xdd,0x7a]);
 // Right-click commands: JS Panel passes keys on to main menu commands only, so the skin runs these (round 55).
 // [GUID, sub GUID, path], the same table as webui/js/shortcuts.js.
 const ASK='{7C8B4405-DC8C-4899-B0AF-AC544CE0D552}';
 const CONTEXT=[
  ['{6A8212B3-203A-4B4F-A634-BE095F6095CE}','','Add to playback queue'],
  ['{BA558EDB-87DC-4B19-99A5-898C157285BD}','','Remove from playback queue'],
  ['{EFC1E9C8-EEEF-427A-8F42-E5781605846D}','','Open containing folder'],
  ['{6F441057-1D18-4A58-9AC4-8F409CDA7DFD}','','Properties'],
  ['{156F58DE-7549-4361-AE07-A7A0E6BC959B}',ASK,'File Operations/Copy to...'],
  ['{EAEE8861-F715-4109-B4C9-F240E259EB20}',ASK,'File Operations/Move to...'],
  ['{C8F2D191-95CD-4355-BAF3-9F0FCAA704EF}',ASK,'File Operations/Rename to...'],
  ['{8F8DB4F1-D687-47AE-9905-9D26E22B2A1F}','','File Operations/Delete file'],
  ['{69EAA594-13D9-4237-9BD7-11A39FDD1454}','','Utilities/Save as playlist...'],
  ['{487DAED1-02FB-4336-A813-5E90317AB041}','','ReplayGain/Scan per-file track gain'],
  ['{4EDDB3D4-9D77-4F08-A26A-3B0EF88B747D}','','ReplayGain/Scan as a single album'],
  ['{6A2DBA02-260C-436F-8F41-0190A4298266}','','ReplayGain/Scan as albums (by tags)'],
  ['{265AA153-26A8-494A-B743-F4647EB99ECF}','','Tagging/Remove all pictures'],
 ];
 function guidBytes(g){
  const h=g.replace(/[{}-]/g,'').match(/../g).map(x=>parseInt(x,16));
  return [h[3],h[2],h[1],h[0],h[5],h[4],h[7],h[6],...h.slice(8)];
 }
 const PLACES=CONTEXT.map(c=>({path:c[2],test:lossy([...guidBytes(c[0]),...(c[1]?guidBytes(c[1]):[])])}));
 const DEFAULTS=[{key:13,mods:4,what:'other',kind:1,path:'Properties'}]; // Alt+Enter, until any key was changed
 // -> [{key, mods, what: 'undo' | 'redo' | 'other', kind, path of a known right-click command}], [] when nothing was ever assigned.
 function parse(text){
  // SQLite leaves replaced rows behind in free space. A free cell has its first bytes overwritten (all small); of the
  // others the highest row number is the newest. Only its low 7 bits are readable.
  let best=null;CELL.lastIndex=0;
  for(let m;(m=CELL.exec(text));){
   const c={at:CELL.lastIndex,row:m[2].charCodeAt(0)&127,whole:/[^\0-\x7f]/.test(m[1])};
   const newer=best&&((c.row-best.row+128)&127)<64;
   if(!best||c.whole&&!best.whole||c.whole===best.whole&&newer)best=c;
   CELL.lastIndex=m.index+1;
  }
  const out=[];
  for(let at=best?best.at:-1;at>=0;){
   PLAIN.lastIndex=OTHER.lastIndex=at;
   const p=PLAIN.exec(text),m=p||OTHER.exec(text);
   if(!m)break;
   at=(p?PLAIN:OTHER).lastIndex;
   const kind=text.charCodeAt(at-4),known=kind?PLACES.find(c=>c.test.test(m[3])):null;
   out.push({key:m[1].charCodeAt(0),mods:m[2].charCodeAt(0),what:UNDO.test(m[3])?'undo':REDO.test(m[3])?'redo':'other',kind,path:known?known.path:''});
  }
  return out;
 }
 let at=-Infinity,list=[];
 function current(){
  const now=Date.now();
  if(now-at>KEEP||now<at){
   at=now;
   try{list=parse(String(utils.ReadTextFile(fb.ProfilePath+'config.sqlite')||''));}catch(e){list=[];}
  }
  return list;
 }
 function hit(key){
  const down=k=>!!utils.IsKeyPressed(k),mods=(down(0x10)?1:0)|(down(0x11)?2:0)|(down(0x12)?4:0),known=current();
  return (known.length?known:DEFAULTS).find(s=>s.key===key&&s.mods===mods);
 }
 // What foobar2000 has on this key with the modifiers held now: '' | 'undo' | 'redo' | 'other'.
 function of(key){
  try{
   const s=hit(key);
   return s?s.what:'';
  }catch(e){return '';}
 }
 // For a taken key: runs a right-click command on its tracks (true), or leaves the key to foobar2000 (false).
 function pass(key){
  try{
   const s=hit(key);if(!s||!s.path)return false;
   const p=plman.ActivePlaylist;
   const tracks=s.kind===3?fb.GetNowPlaying():p<0?null:s.kind===2?plman.GetPlaylistItems(p):plman.GetPlaylistSelectedItems(p);
   if(tracks&&(s.kind===3||tracks.Count>0))fb.RunContextCommandWithMetadb(s.path,tracks);
   return true;
  }catch(e){console.log('Hariiro shortcut: '+String(e));return false;}
 }
 return Object.freeze({CONTEXT,parse,of,pass,taken:key=>of(key)==='other'});
})();
