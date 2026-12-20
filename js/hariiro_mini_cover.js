// Hariiro: the mini player's cover (Round 29).
// SPDX-License-Identifier: MIT - Copyright (c) 2026 zainchung - see LICENSE
// Windowless and without mouse handlers, so the
// drag area above it (MiniCaption) moves the window from the cover too; the Album Art element
// used before is a child window and kept the mouse.
'use strict';
include('hariiro_shared.js');
let art=null,artPath=null;
function release(){try{if(art&&art.Dispose)art.Dispose();}catch(e){}art=null;artPath=null;}
// Front cover of the playing track, read once per track.
function current(){
 let h=null;
 try{h=fb.IsPlaying?fb.GetNowPlaying():null;}catch(e){h=null;}
 if(!h){release();return null;}
 if(artPath!==h.Path){
  release();artPath=h.Path;
  try{art=HariiroShared.coverArt(h);}catch(e){console.log('Hariiro mini cover: '+String(e));art=null;}
 }
 return art;
}
function on_paint(gr){
 const img=current();
 if(!img||!img.Width||!img.Height)return;
 // Fill the square: the centred square of the image.
 const s=Math.min(img.Width,img.Height);
 gr.DrawImage(img,0,0,window.Width,window.Height,Math.round((img.Width-s)/2),Math.round((img.Height-s)/2),s,s);
}
function on_playback_new_track(){release();window.Repaint();}
function on_playback_stop(reason){if(reason!==2){release();window.Repaint();}}
function on_script_unload(){release();}
