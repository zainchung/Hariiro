// Hariiro: the window drag area. CaptionStrip (full window) and MiniCaption (mini player) lie
// under every other panel; where nothing else takes the mouse, a press moves the window.
// SPDX-License-Identifier: MIT - Copyright (c) 2026 zainchung - see LICENSE
'use strict';
const MINI=typeof panelsui!=='undefined'&&panelsui.PanelName==='MiniCaption';
function on_paint(){}
// JS Panel's pseudo-caption: one rectangle per window, in root-window client coordinates.
// Round 29: the whole client area, in both layouts. Panels declared after this one keep their
// clicks; child windows (lists, lyrics, search, seek bar) are not affected; the resize border is
// outside the client area. The same rectangle in both layouts, because switching between the
// full window and the mini player sends no on_size (Round 28 used each panel's own rect and the
// mini player kept the full window's).
const WHOLE=[0,0,32767,32767];
function setCaptionArea(){
 try{
  const ui=new ActiveXObject('UIHacks');
  if(typeof ui.SetPseudoCaption==='function')ui.SetPseudoCaption(...WHOLE);
 }catch(e){console.log('Hariiro caption drag: '+String(e));}
}
function on_size(){setCaptionArea();}
setCaptionArea();
// Full window: maximise / restore. Mini player: back to the full window.
function on_mouse_lbtn_dblclk(x,y){
    if(MINI){try{panelsui.RunAction('MINIMODE:TOGGLE');}catch(e){console.log('Hariiro mini: '+String(e));}return true;}
    try {
        const ui=new ActiveXObject('UIWizard');
        if(typeof ui.ToggleMaximize==='function'){ui.ToggleMaximize();return true;}
    }catch(e){console.log('Hariiro caption double-click: '+String(e));}
    return false;
}
function on_mouse_rbtn_up(){return true;}
