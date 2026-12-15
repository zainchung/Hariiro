// Hariiro: window size on the very first load. SPDX-License-Identifier: MIT
// Copyright (c) 2026 zainchung - see LICENSE
// Round 43: Panels UI creates its window at 950 x 750 DEVICE px. On a scaled display (150 %: 633
// layout px wide) the title bar and the buttons overlap. The first time the skin loads into that
// untouched window, it gets WIDTH x HEIGHT layout px, at most the work area, centred. Any other size
// is the owner's and is left alone. Include from a child-window panel: it knows the display scale.
'use strict';
include('hariiro_shared.js');
var HariiroFirstSize=(function(){
 const DEFAULT_W=950,DEFAULT_H=750,FRAME_W=40,FRAME_H=70,WIDTH=1200,HEIGHT=800,MARGIN=0.96;
 function fit(){
  try{
   if(String(panelsui.GetVariable(HariiroShared.PVAR.windowSized,''))==='1')return false;
   const ui=new ActiveXObject('UIWizard'),w=ui.WindowWidth,h=ui.WindowHeight;
   if(!(w>0&&h>0))return false;
   panelsui.SetVariable(HariiroShared.PVAR.windowSized,'1');
   // UIWizard reports the content area: the frame (by scale and style) is missing.
   const frameW=DEFAULT_W-w,frameH=DEFAULT_H-h;
   if(frameW<0||frameW>FRAME_W||frameH<0||frameH>FRAME_H||ui.WindowState!==0)return false;
   // UIWizard names no screen size, but places the window in the work area's corners.
   const s=HariiroDpi.scale()||1;
   ui.SetWindowPositionInGrid('top left');const left=ui.WindowX,top=ui.WindowY;
   ui.SetWindowPositionInGrid('bottom right');
   const areaW=ui.WindowX+w-left,areaH=ui.WindowY+h-top;
   ui.SetWindowSize(Math.max(w,Math.round(Math.min(WIDTH*s,areaW*MARGIN))),
    Math.max(h,Math.round(Math.min(HEIGHT*s,areaH*MARGIN))));
   ui.SetWindowPositionInGrid('center');
   return true;
  }catch(e){console.log('Hariiro first window size: '+String(e));return false;}
 }
 return Object.freeze({fit});
})();
