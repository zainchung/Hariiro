// Hariiro: a short "undo" notice for destructive actions (Round 17, Phase E2).
// SPDX-License-Identifier: MIT - Copyright (c) 2026 zainchung - see LICENSE
// The newest action of a panel is shown at its bottom edge for DURATION ms; the panel
// draws it and routes clicks to hit() / undo().
// Round 24: every action also stays on a per-panel stack (LIMIT entries) and the panel
// name goes on a shared order (PVAR.undoOrder, newest last). Ctrl+Z in any panel calls
// keyUndo(): the newest action of the whole skin is undone, in its own panel
// (JSPANEL:<panel>:hariiro.undo -> notify(), for panels that are not the focused one).
// create(repaint) uses window.SetTimeout / ClearTimeout of the including panel.
'use strict';
var HariiroUndo=(function(){
 const DURATION=8000,LIMIT=50,ORDER_LIMIT=200,NOTIFY='hariiro.undo',NOTIFY_REDO='hariiro.redo';
 const VK_CONTROL=0x11,VK_SHIFT=0x10,VK_MENU=0x12,VK_Z=0x5a,VK_Y=0x59;
 const BG=0xe8301f3f,FRAME=0xffffc6df,TEXT=0xffffe8f5,BUTTON=0xff8b3c72,BUTTON_TEXT=0xffffffff;
 // Needs include('hariiro_shared.js') first; without it (or panelsui) only the local stack works.
 function orderKey(redo){return typeof HariiroShared!=='undefined'?HariiroShared.PVAR[redo?'redoOrder':'undoOrder']:'';}
 function readOrder(redo){
  try{const k=orderKey(redo);if(!k)return [];const o=JSON.parse(String(panelsui.GetVariable(k,'')||'[]'));
   return Array.isArray(o)?o.map(String):[];}catch(e){return [];}
 }
 function writeOrder(o,redo){try{const k=orderKey(redo);if(k)panelsui.SetVariable(k,JSON.stringify(o.slice(-ORDER_LIMIT)));}catch(e){}}
 function panelName(){try{return String(panelsui.PanelName||'');}catch(e){return '';}}
 // Ctrl+Z without Shift / Alt.
 function isUndoKey(key){
  try{return key===VK_Z&&!!utils.IsKeyPressed(VK_CONTROL)&&!utils.IsKeyPressed(VK_SHIFT)&&!utils.IsKeyPressed(VK_MENU);}
  catch(e){return false;}
 }
 // Round 53: Ctrl+Y.
 function isRedoKey(key){
  try{return key===VK_Y&&!!utils.IsKeyPressed(VK_CONTROL)&&!utils.IsKeyPressed(VK_SHIFT)&&!utils.IsKeyPressed(VK_MENU);}
  catch(e){return false;}
 }
 // Round 53: when the skin has nothing to undo / redo, foobar2000's own "Edit/Undo" and "Edit/Redo" (sorting, added
 // tracks ...) for the ordinary playlist on screen. Never for the skin's own lists (library, artist, search), nor for a
 // list an undo filled again by hand: foobar2000 would take that refilling back.
 const REFILLED='hariiro.undo.refilled:';
 function refilled(name){try{panelsui.SetVariable(REFILLED+name,'1');}catch(e){}}
 // own: a list whose removal is being undone or redone (the panel knows it is an ordinary one).
 function native(path,own,at){
  try{
   const p=plman.ActivePlaylist,name=p>=0?String(plman.GetPlaylistName(p)):'',P=HariiroShared.PVAR;
   if(!name||!own&&(name!==String(panelsui.GetVariable(P.sidebarEditable,''))||String(panelsui.GetVariable(P.navMode,'library'))!=='library')||
     plman.IsPlaylistLocked(p)||String(panelsui.GetVariable(REFILLED+name,''))==='1'||typeof fb.RunMainMenuCommand!=='function')return false;
   // Not an import: the sidebar neither sorts it nor drops duplicates.
   panelsui.SetVariable(P.undoRestore,JSON.stringify({name,at:at||Date.now()}));
   const rows=()=>own?'':plman.GetPlaylistItems(p).Convert().map(h=>h.Path+'|'+h.SubSong).join('\n'),was=rows();
   const ran=fb.RunMainMenuCommand(path)!==false;
   if(!own&&rows()===was)panelsui.SetVariable(P.undoRestore,''); // nothing happened: the next change is a new one
   return ran;
  }catch(e){return false;}
 }
 function create(repaint){
  const owner=panelName();
  let item=null,timer=0;
  const stack=[],redone=[];
  // A restarted panel has nothing to undo: forget its old entries in the shared order.
  if(owner)for(const r of [false,true]){const o=readOrder(r);if(o.includes(owner))writeOrder(o.filter(n=>n!==owner),r);}
  function forgetOne(redo){
   if(!owner)return;
   const o=readOrder(redo),i=o.lastIndexOf(owner);
   if(i>=0){o.splice(i,1);writeOrder(o,redo);}
  }
  // Hides the notice; the action stays undoable with Ctrl+Z.
  function dismiss(){
   if(timer){window.ClearTimeout(timer);timer=0;}
   item=null;
  }
  // A message without a button, in the same place.
  function say(text){
   dismiss();
   item={text:String(text),restore:null};
   timer=window.SetTimeout(()=>{timer=0;item=null;repaint();},DURATION);
   repaint();
  }
  // text: what happened; restore(): puts it back (may throw; the panel reports it). redo(): does it again after an
  // undo, by an offer() with again = true; any other new action ends what could be redone.
  function offer(text,restore,redo,again){
   dismiss();
   item={text:String(text),restore,redo};
   if(!again){redone.length=0;writeOrder([],true);}
   stack.push(item);
   if(stack.length>LIMIT)stack.shift();
   if(owner){const o=readOrder();o.push(owner);writeOrder(o);}
   timer=window.SetTimeout(()=>{timer=0;item=null;repaint();},DURATION);
   repaint();
  }
  // Round 54: a change without a notice (HariiroHistory). The notice of an older action goes.
  function record(restore,redo,again){offer('',restore,redo,again);dismiss();repaint();}
  function peek(redo){const s=redo?redone:stack;return s.length?s[s.length-1]:null;}
  // Is this panel's newest action the newest of the skin?
  function newestHere(){const o=readOrder();return !o.length||o[o.length-1]===owner;}
  // This panel's newest action was undone / redone by foobar2000 itself.
  function moved(redo){
   const it=(redo?redone:stack).pop();if(!it)return;
   forgetOne(redo);
   if(item===it){dismiss();repaint();}
   if(!redo)keepRedo(it);
  }
  function keepRedo(it){
   redone.push(it);
   if(owner){const o=readOrder(true);o.push(owner);writeOrder(o,true);}
  }
  function active(){return !!item;}
  function text(){return item?item.text:'';}
  function depth(){return stack.length;}
  // Notice and button rectangles for a panel of w x h (panel coordinates).
  function box(w,h){return {x:3,y:Math.max(0,h-40),w:Math.max(20,w-7),h:34};}
  function button(w,h){const b=box(w,h),bw=Math.min(72,Math.max(40,Math.floor(b.w/3)));return {x:b.x+b.w-bw-4,y:b.y+4,w:bw,h:b.h-8};}
  const inside=(r,x,y)=>x>=r.x&&x<r.x+r.w&&y>=r.y&&y<r.y+r.h;
  // 'undo' on the button, 'notice' elsewhere on the notice, '' outside or when idle.
  function hit(x,y,w,h){
   if(!item)return '';
   return item.restore&&inside(button(w,h),x,y)?'undo':inside(box(w,h),x,y)?'notice':'';
  }
  function run(it){
   const i=stack.indexOf(it);if(i>=0)stack.splice(i,1);
   if(item===it)dismiss();
   repaint();
   if(it.restore()===false)return false; // nothing to undo any more
   if(typeof it.redo==='function')keepRedo(it);
   return true;
  }
  // The notice's button: runs the shown restore once. False when no notice is shown.
  function undo(){
   if(!item||!item.restore)return false;
   forgetOne();run(item);
   return true;
  }
  // Undoes this panel's newest action (shared order already updated by the caller).
  function undoLast(){
   if(!stack.length)return false;
   return run(stack[stack.length-1]);
  }
  // Ctrl+Z: the newest action of any panel. False when there is nothing to undo.
  function newest(redo,last){
   const o=readOrder(redo);
   while(o.length){
    const name=o.pop();writeOrder(o,redo);
    if(name===owner){if(last())return true;continue;}
    try{if(panelsui.RunAction('JSPANEL:'+name+':'+(redo?NOTIFY_REDO:NOTIFY))!==false)return true;}catch(e){}
   }
   return last(); // no shared order (no panelsui): this panel only
  }
  function redoLast(){
   if(!redone.length)return false;
   return redone.pop().redo()!==false;
  }
  function keyUndo(){return newest(false,undoLast)||native('Edit/Undo');}
  function keyRedo(){return newest(true,redoLast)||native('Edit/Redo');}
  // Ctrl+Z / Ctrl+Y of a panel: true / false as keyUndo, null when it is another key.
  // Round 54: the key foobar2000 has for them counts too, and Ctrl+Z / Ctrl+Y only while it has nothing else on them.
  function key(k){
   const own=typeof HariiroShortcuts!=='undefined'?HariiroShortcuts.of(k):'';
   if(own==='other')return null;
   return own==='undo'||!own&&isUndoKey(k)?keyUndo():own==='redo'||!own&&isRedoKey(k)?keyRedo():null;
  }
  // on_notify_data(name,info) of the owner: true when it was the undo request.
  function notify(name,info){
   if(String(name)!==owner||(String(info)!==NOTIFY&&String(info)!==NOTIFY_REDO))return false;
   if(String(info)===NOTIFY)undoLast();else redoLast();
   return true;
  }
  function paint(gr,w,h,font,boldFont){
   if(!item)return;
   const b=box(w,h),u=button(w,h);
   gr.FillRoundRect(b.x,b.y,b.w,b.h,6,6,BG);
   gr.DrawRoundRect(b.x,b.y,b.w,b.h,6,6,1,FRAME);
   gr.GdiDrawText(item.text,font,TEXT,b.x+8,b.y,item.restore?Math.max(10,u.x-b.x-12):b.w-16,b.h,0x8024);
   if(!item.restore)return;
   gr.FillRoundRect(u.x,u.y,u.w,u.h,5,5,BUTTON);
   gr.GdiDrawText(HariiroI18n.t('undo'),boldFont,BUTTON_TEXT,u.x,u.y,u.w,u.h,0x8025);
  }
  return Object.freeze({offer,record,peek,moved,newest:newestHere,say,dismiss,active,text,depth,hit,undo,undoLast,keyUndo,keyRedo,key,notify,button,paint});
 }
 return Object.freeze({create,isUndoKey,isRedoKey,native,refilled,DURATION,LIMIT,NOTIFY});
})();
