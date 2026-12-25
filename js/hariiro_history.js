// Hariiro: every change of the user's playlists, in the order it happened (round 54), whoever made it: the skin, foobar2000's
// menus or another component. Together with HariiroUndo's shared order this makes Ctrl+Z go back in time across playlists.
// SPDX-License-Identifier: MIT - Copyright (c) 2026 zainchung - see LICENSE
// A change is the list before and after it. Undo asks foobar2000's own undo of that list first; when that does not lead
// to the list before, the list is filled again. Needs hariiro_shared.js, hariiro_i18n.js and hariiro_undo.js first.
'use strict';
var HariiroHistory=(function(){
 const BURST=1000,STEPS=4,START=5000,FRESH=3000; // ms: one import = added + sorted + duplicates removed
 const take=p=>({list:plman.GetPlaylistItems(p)});
 const keysOf=s=>s.keys||(s.keys=s.list.Convert().map(h=>h.Path+'|'+h.SubSong));
 const keyOf=s=>s.key===undefined?(s.key=keysOf(s).join('\n')):s.key;
 const same=(a,b)=>a.list.Count===b.list.Count&&keyOf(a)===keyOf(b);
 const variable=k=>{try{return String(panelsui.GetVariable(k,'')||'');}catch(e){return '';}};
 function tracked(p){
  if(!(p>=0&&p<plman.PlaylistCount)||plman.IsPlaylistLocked(p))return false;
  const n=String(plman.GetPlaylistName(p)),V=HariiroShared.PVAR;
  if(n===HariiroShared.LIST.favorites)return true;
  if(HariiroShared.isReservedName(n)||n===variable(V.queueBuffer)||n===variable(V.searchName))return false;
  try{return !JSON.parse(variable(V.searchOwned)||'[]').includes(n);}catch(e){return true;}
 }
 const idOf=p=>{try{return String(plman.GetGUID(p));}catch(e){return 'name:'+plman.GetPlaylistName(p);}};
 function find(e){
  for(let p=0;p<plman.PlaylistCount;p++)if(idOf(p)===e.id)return p;
  return plman.FindPlaylist(e.name); // deleted and restored: a new GUID
 }
 // undo: the panel's HariiroUndo; shown(): after an undo / redo changed what is on screen.
 function create(undo,shown){
  const known=new Map(),began=Date.now();
  let last=null,marker=0;
  const entry=redo=>{const i=undo.peek(redo);return i&&i.restore&&i.restore.entry||null;};
  function push(e,again,quiet){
   const restore=()=>apply(e,e.after,e.before,'Edit/Undo');
   const redo=()=>{const done=apply(e,e.before,e.after,'Edit/Redo');if(done!==false)push(e,true);return done;};
   restore.entry=e;
   if(e.text&&!quiet)undo.offer(e.text,restore,redo,again);else undo.record(restore,redo,again);
  }
  // An undo elsewhere (sidebar, foobar2000's undo through the skin) says so with this marker: not a new change.
  function restoring(name,empty){
   try{
    const o=JSON.parse(variable(HariiroShared.PVAR.undoRestore)||'null');
    if(!o||o.name!==name||Math.abs(Date.now()-o.at)>FRESH||o.at===marker&&!empty)return false;
    marker=o.at;return true;
   }catch(e){return false;}
  }
  // Playlist p may have changed: notes how.
  function look(p){
   if(!(p>=0&&p<plman.PlaylistCount))return;
   const id=idOf(p);
   if(!tracked(p)){known.delete(id);return;}
   const old=known.get(id),now=take(p),name=String(plman.GetPlaylistName(p));
   known.set(id,now);
   if(!old||same(old,now))return;
   if(restoring(name,!old.list.Count)||!old.list.Count&&Date.now()-began<START)return;
   // foobar2000's own menu undid or redid our newest one.
   const u=entry(false),r=entry(true);
   if(u&&u.id===id&&same(u.after,old)&&same(u.before,now)){undo.moved(false);return;}
   if(r&&r.id===id&&same(r.before,old)&&same(r.after,now)){undo.moved(true);push(r,true,true);return;}
   if(last&&last===u&&last.id===id&&undo.newest()&&Date.now()-last.at<BURST){last.after=now;last.at=Date.now();return;}
   last={id,name,before:old,after:now,at:Date.now()};
   push(last,false);
  }
  // A change the skin makes itself, with a notice.
  function own(p,text,action){
   look(p);
   const id=idOf(p),before=take(p);keyOf(before);
   action();
   const after=take(p);known.set(id,after);
   if(!same(before,after))push({id,name:String(plman.GetPlaylistName(p)),before,after,text},false);
  }
  // False: that list is gone or was changed unnoticed; the next older action is taken.
  function apply(e,from,want,path){
   const p=find(e);
   if(p<0)return false;
   if(plman.IsPlaylistLocked(p))throw new Error(HariiroI18n.t('playlistLocked'));
   if(!same(take(p),from))return false;
   const name=String(plman.GetPlaylistName(p));
   if(plman.ActivePlaylist!==p)plman.ActivePlaylist=p;
   marker=Date.now();
   try{panelsui.SetVariable(HariiroShared.PVAR.undoRestore,JSON.stringify({name,at:marker}));}catch(x){}
   let now=from;
   for(let i=0;i<STEPS&&!same(now,want);i++){
    const was=now;
    if(!HariiroUndo.native(path,true,marker))break;
    now=take(p);if(same(now,was))break;
   }
   if(!same(now,want)){
    HariiroUndo.refilled(name);
    plman.UndoBackup(p);plman.ClearPlaylist(p);
    if(want.list.Count)plman.InsertPlaylistItems(p,0,want.list);
   }
   e.id=idOf(p);known.set(e.id,want);
   // The tracks that came back are selected.
   const had=new Map(),rows=[];
   for(const k of keysOf(from))had.set(k,(had.get(k)||0)+1);
   keysOf(want).forEach((k,i)=>{const n=had.get(k)||0;if(n)had.set(k,n-1);else rows.push(i);});
   if(rows.length){plman.ClearPlaylistSelection(p);plman.SetPlaylistSelection(p,rows,true);plman.SetPlaylistFocusItem(p,rows[0]);}
   shown();
  }
  // Playlists created, renamed, removed: remembers new ones.
  function lists(){
   for(let p=0;p<plman.PlaylistCount;p++)if(tracked(p)&&!known.has(idOf(p)))known.set(idOf(p),take(p));
  }
  try{lists();}catch(e){console.log('Hariiro history: '+String(e));}
  return Object.freeze({look,own,lists});
 }
 return Object.freeze({create});
})();
