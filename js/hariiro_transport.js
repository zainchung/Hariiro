// Hariiro V2 — transport graphics are transparent PNGs in ../images/controls.
// SPDX-License-Identifier: MIT - Copyright (c) 2026 zainchung - see LICENSE
// All playback icons, shuffle states and play/pause rings are raster resources.
'use strict';
const POS=[25,88,151,214,277,340,403];
include('hariiro_shared.js');
include('hariiro_i18n.js');
include('hariiro_theme.js');
include('hariiro_paint_cache.js');
const ORDER_LABELS=['orderDefault','orderRepeatPlaylist','orderRepeatTrack','orderRandom','orderShuffleTracks','orderShuffleAlbums'];
const ORDER_IMAGES=['order_default','order_repeat_playlist','order_repeat_track',
 'order_random','order_shuffle_tracks','order_shuffle_albums'];
const IMG_NAMES=[...ORDER_IMAGES,'seek_backward_5','seek_forward_5','previous','next',
                 'play','pause','headphones'];
const PNG={};
let loadedTheme='';
function loadIcons(){
 // Round 22: the colour's own folder; Round 27: its light/ images in the light tone.
 const folder=HariiroTheme.controlsFolder();if(folder===loadedTheme)return;
 loadedTheme=folder;
 for(const key of Object.keys(PNG))delete PNG[key];
 for(const name of IMG_NAMES){
  try{PNG[name]=gdi.Image(folder+name+'.png');}
  catch(e){PNG[name]=null;console.log('Hariiro controls: missing '+folder+name+'.png: '+String(e));}
 }
}
let hot=-1;
// Round 21: icons are resized once (HariiroPaintCache), not from 192 px on every paint.
// A windowless panel is scaled by the host, so keep 2 device px per layout px: sharp up
// to 200 % display scaling.
const ICON_FACTOR=2;
function icon(gr,key,cx,cy,size,alpha=255){
 const img=PNG[key];if(!img)return;
 HariiroPaintCache.drawIcon(gr,img,Math.round(cx-size/2),Math.round(cy-size/2),size,size,alpha,ICON_FACTOR);
}
// Round 28: the mini player gives this panel less than COMPACT_BELOW px: playback order,
// previous, play / pause, next and output device, evenly spread, with smaller icons.
const COMPACT_BELOW=400,COMPACT=[0,2,3,4,6];
function compact(){return (Number(window.Width)||0)<COMPACT_BELOW;}
function slots(){
 if(!compact())return POS.map((x,i)=>({i,x}));
 const w=Number(window.Width)||0;
 return COMPACT.map((i,k)=>({i,x:Math.round((k+0.5)*w/COMPACT.length)}));
}
function nearest(x){let found=-1,dist=compact()?26:22;for(const s of slots()){
 const d=Math.abs(s.x-x);if(d<dist){dist=d;found=s.i;}}return found;}
function seekBy(delta){
 if(fb.IsPlaying&&fb.PlaybackLength>0)
   fb.PlaybackTime=Math.max(0,Math.min(fb.PlaybackLength,fb.PlaybackTime+delta));
}
function devices(){
 try{
  if(typeof fb.GetOutputDevices==='function'){
   const raw=fb.GetOutputDevices();
   const entries=typeof raw==='string'?JSON.parse(raw):raw;
   if(Array.isArray(entries))return entries.filter(d=>d&&typeof d.name==='string'
        &&typeof d.output_id==='string'&&typeof d.device_id==='string').slice(0,60);
  }
 }catch(e){console.log('Hariiro devices: '+String(e));}
 return [];
}
function selectOutput(x,y){
 const d=devices();
 if(!d.length){
  fb.ShowPopupMessage(HariiroI18n.t('deviceMissing'),'Hariiro');
  return;
 }
 const menu=window.CreatePopupMenu();
 d.forEach((item,i)=>menu.AppendMenuItem(0,201+i,(item.active?'✓ ':'   ')+item.name));
 const picked=menu.TrackPopupMenu(x,y);
 if(picked<201||picked>=201+d.length)return;
 const chosen=d[picked-201];
 try{
  if(typeof fb.SetOutputDevice!=='function')throw new Error(HariiroI18n.t('deviceUnsupported'));
  fb.SetOutputDevice(chosen.output_id,chosen.device_id);
 }catch(e){fb.ShowPopupMessage(HariiroI18n.t('deviceFailed')+String(e),'Hariiro');}
 window.Repaint();
}
function activate(i,x,y){
 switch(i){
  case 0:showPlaybackOrder(x,y);break;
  case 1:seekBy(-5);break;
  case 2:fb.Prev();break;
  case 3:fb.PlayOrPause();break;
  case 4:fb.Next();break;
  case 5:seekBy(5);break;
  case 6:selectOutput(x,y);break;
 }
 window.Repaint();
}
function on_paint(gr){
 gr=HariiroTheme.graphics(gr);
 loadIcons();
 const y=Math.floor(window.Height/2);
 const small=compact();
 for(const s of slots()){
  const i=s.i,x=s.x,hover=hot===i;
  const key=i===0?(Number(plman.PlaybackOrder)===6?'order_random':ORDER_IMAGES[Math.max(0,Math.min(5,Number(plman.PlaybackOrder)||0))]):
   i===1?'seek_backward_5':i===2?'previous':i===3?(fb.IsPlaying&&!fb.IsPaused?'pause':'play'):
   i===4?'next':i===5?'seek_forward_5':'headphones';
  // Hover reuses the same artwork, never an extra drawn control glyph.
  const big=small?52:65,size=small?32:39;
  if(hover)icon(gr,key,x,y,i===3?big+4:size+6,68);
  icon(gr,key,x,y,i===3?big:size,255);
  // Round 52: a small "stop" square on the order button while foobar2000 stops after the current track.
  if(i===0&&fb.StopAfterCurrent){
   const C=HariiroTheme.COLORS,bx=Math.round(x+size/2)-10,by=Math.round(y+size/2)-10;
   gr.FillRoundRect(bx-2,by-2,13,13,3,3,C.switchActiveBg);gr.FillSolidRect(bx,by,9,9,C.switchActiveFrame);
  }
 }
}
function on_mouse_move(x){const i=nearest(x);if(i!==hot){hot=i;window.Repaint();}}
function on_mouse_leave(){hot=-1;window.Repaint();}
function on_mouse_lbtn_up(x,y){const i=nearest(x);if(i>=0)activate(i,x,y);}
function showPlaybackOrder(x,y){
 const menu=window.CreatePopupMenu(),active=Number(plman.PlaybackOrder)||0;
 ORDER_LABELS.forEach((key,k)=>menu.AppendMenuItem(0,101+k,(k===active?'✓ ':'   ')+HariiroI18n.t(key)));
 menu.AppendMenuSeparator();
 menu.AppendMenuItem(0,107,(fb.StopAfterCurrent?'✓ ':'   ')+HariiroI18n.t('stopAfterCurrent'));
 const selected=menu.TrackPopupMenu(x,y);
 if(selected>=101&&selected<107)plman.PlaybackOrder=selected-101;
 else if(selected===107)fb.StopAfterCurrent=!fb.StopAfterCurrent;
 window.Repaint();return true;
}
function on_mouse_rbtn_up(x,y){
 const i=nearest(x);
 if(i===6){selectOutput(x,y);return true;}
 if(i===0)return showPlaybackOrder(x,y);
 return true;
}
function on_playback_pause(){window.Repaint();}
function on_playback_starting(){window.Repaint();}
function on_playback_stop(){window.Repaint();}
function on_playback_order_changed(){window.Repaint();}
function on_playlist_stop_after_current_changed(){window.Repaint();}

function on_panelsui_variable_changed(name){if(HariiroTheme.isLookVariable(name)||name===HariiroShared.PVAR.language)window.Repaint();}
