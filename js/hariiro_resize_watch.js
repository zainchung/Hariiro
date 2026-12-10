// Hariiro: hides the layout while the window border is dragged (Round 31).
// SPDX-License-Identifier: MIT - Copyright (c) 2026 zainchung - see LICENSE
// Panels UI redraws the whole window on the CPU for every size step (~490 ms a step at
// 1800 x 1457 px, measured 2026-12). While hariiro.resizing is 1, main.txt draws only the base
// colour (~35 ms a step); the layout comes back when the mouse button is released.
// This panel lies outside that condition: one pixel high, width + height wide, so every size
// change reaches on_size.
'use strict';
include('hariiro_shared.js');
const VK_LBUTTON=0x01;
// A size change with the left button down is a border drag (owner, Round 31: from the first
// step; waiting for a second one cost a full ~0.5 s redraw). A title-bar double-click maximise
// also has the button down: the notice shows for ~0.2 s, accepted. Clicks on the skin's own
// buttons (maximise, mini player) act on release, so they never hide anything.
// Panels never see the release during a border drag (Windows' own sizing loop), so it is polled.
const POLL_MS=100; // shown again at the second poll that finds the button released
let hidden=false,poll=0,released=0;
function buttonDown(){try{return !!utils.IsKeyPressed(VK_LBUTTON);}catch(e){return false;}}
function isSet(){try{return String(panelsui.GetVariable(HariiroShared.PVAR.resizing,''))==='1';}catch(e){return false;}}
// panelsui.SetVariable did not bring the layout back in foobar2000; PVAR:TOGGLE (1 <-> 0) did.
function setHidden(v){
 hidden=v;
 try{if(isSet()!==v)panelsui.RunAction('PVAR:TOGGLE:'+HariiroShared.PVAR.resizing);}catch(e){console.log('Hariiro resize: '+String(e));}
}
function check(){
 poll=0;
 if(!hidden)return;
 released=buttonDown()?0:released+1;
 if(released<2){poll=window.SetTimeout(check,POLL_MS);return;}
 released=0;
 setHidden(false);
 window.Repaint();
}
function on_size(){
 if(hidden||!buttonDown())return;
 setHidden(true);released=0;
 if(!poll)poll=window.SetTimeout(check,POLL_MS);
}
function on_paint(){}
function on_script_unload(){if(poll)window.ClearTimeout(poll);}
setHidden(false); // left at 1 when foobar2000 closed during a drag
