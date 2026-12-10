// Hariiro: the picture made by the share button (Round 30): cover, title, artist, album and,
// when asked for, one streaming link. 1080 x 1350 (4:5), opaque, saved as PNG.
// SPDX-License-Identifier: MIT - Copyright (c) 2026 zainchung - see LICENSE
// layout() is pure (measure is passed in), so tests check wrapping and placement;
// render() draws it with JS Panel's gdi.
'use strict';
var HariiroShareCard=(function(){
 const W=1080,H=1350,PAD=120,COVER=840,TOP=96,TEXT_W=W-2*PAD;
 const FONTS=Object.freeze({
  title:['Yu Gothic UI',58,1],artist:['Yu Gothic UI',40,1],album:['Yu Gothic UI',32,0],
  link:['Yu Gothic UI',27,0],brand:['Segoe UI',26,1]
 });
 const COLORS=Object.freeze({
  title:0xffffffff,artist:0xffffd2e8,album:0xd9ffffff,link:0xd9ffffff,brand:0x99ffffff,
  shade:0x8c0c0814,frame:0x40ffffff,blank1:0xff3a2547,blank2:0xff1c1730,note:0x66ffffff
 });
 const LINE={title:72,artist:52,album:42,link:36};
 function clip(text,width,measure,font){
  const chars=Array.from(text);
  if(measure(text,font)<=width)return text;
  while(chars.length&&measure(chars.join('')+'…',font)>width)chars.pop();
  return chars.join('')+'…';
 }
 function wrap(text,width,measure,font,limit){
  const chars=Array.from(String(text||'').replace(/[\r\n\t]+/g,' ').trim());
  if(!chars.length)return [];
  const lines=[];let cur='';
  for(const ch of chars){
   if(cur&&lines.length<limit-1&&measure(cur+ch,font)>width){
    // Latin words break at a space; CJK text (no spaces) breaks anywhere.
    const sp=cur.lastIndexOf(' ');
    if(sp>0&&!/\s/.test(ch)){lines.push(cur.slice(0,sp).trimEnd());cur=cur.slice(sp+1)+ch;}
    else{lines.push(cur.trimEnd());cur=ch.trimStart();}
    continue;
   }
   cur+=ch;
  }
  if(cur)lines.push(clip(cur,width,measure,font));
  return lines;
 }
 // meta: {title, artist, album}; link: {label, text} | null.
 // -> [{kind, text, x, y, w, h}] for the text rows (the cover is always at PAD, TOP, COVER).
 function layout(meta,link,measure){
  const rows=[];let y=TOP+COVER+52;
  const add=(kind,lines)=>{for(const text of lines){rows.push({kind,text,x:PAD,y,w:TEXT_W,h:LINE[kind]});y+=LINE[kind];}};
  add('title',wrap(meta.title,TEXT_W,measure,'title',2));
  y+=6;add('artist',wrap(meta.artist,TEXT_W,measure,'artist',1));
  add('album',wrap(meta.album,TEXT_W,measure,'album',1));
  // A long title pushes the rest down: drop the album first, then the artist, to keep the footer.
  const footer=H-78;
  while(rows.length&&rows[rows.length-1].y+rows[rows.length-1].h>footer-(link?LINE.link+8:0))rows.pop();
  // The link has the whole footer line (a YouTube Music link did not fit beside the name);
  // the skin's name sits above the cover's top-right corner.
  if(link)rows.push({kind:'link',text:clip(link.label+'  '+link.text,TEXT_W,measure,'link'),x:PAD,y:footer-LINE.link+8,w:TEXT_W,h:LINE.link});
  rows.push({kind:'brand',text:'Hariiro',x:W-PAD-160,y:TOP-LINE.link-14,w:160,h:LINE.link});
  return rows;
 }
 function font(kind){const f=FONTS[kind];return gdi.Font(f[0],f[1],f[2]);}
 function measurer(){
  const probe=gdi.CreateImage(8,8),gr=probe.GetGraphics(),cache={};
  const m=(text,kind)=>{const f=cache[kind]||(cache[kind]=font(kind));try{return gr.CalcTextWidth(text,f);}catch(e){return Array.from(text).length*FONTS[kind][1];}};
  m.done=()=>{try{probe.ReleaseGraphics(gr);}catch(e){}};
  return m;
 }
 // Fills (x, y, w, h) with img, cropped to keep its aspect ratio.
 function drawFill(gr,img,x,y,w,h,alpha){
  const iw=img.Width,ih=img.Height;if(!iw||!ih)return;
  const s=Math.max(w/iw,h/ih),sw=w/s,sh=h/s;
  gr.DrawImage(img,x,y,w,h,Math.round((iw-sw)/2),Math.round((ih-sh)/2),Math.round(sw),Math.round(sh),0,alpha===undefined?255:alpha);
 }
 function background(gr,cover){
  gr.FillSolidRect(0,0,W,H,COLORS.blank2);
  if(cover){
   let small=null;
   try{
    small=cover.Resize(Math.max(8,Math.round(W/10)),Math.max(8,Math.round(H/10)));
    if(typeof small.StackBlur==='function')small.StackBlur(18);
    drawFill(gr,small,-40,-40,W+80,H+80);
   }catch(e){console.log('Hariiro share background: '+String(e));}
   finally{try{if(small)small.Dispose();}catch(e){}}
   gr.FillSolidRect(0,0,W,H,COLORS.shade);
  }else{
   gr.FillGradRect(0,0,W,H,90,COLORS.blank1,COLORS.blank2);
  }
 }
 // -> gdi bitmap (caller disposes).
 function render(meta,cover,link){
  const img=gdi.CreateImage(W,H),m=measurer();
  let rows=[];
  try{rows=layout(meta,link,m);}finally{m.done();}
  const gr=img.GetGraphics();
  try{
   try{gr.SetSmoothingMode(4);gr.SetInterpolationMode(7);gr.SetTextRenderingHint(4);}catch(e){}
   background(gr,cover);
   if(cover)drawFill(gr,cover,PAD,TOP,COVER,COVER);
   else{
    gr.FillGradRect(PAD,TOP,COVER,COVER,45,COLORS.blank1,COLORS.blank2);
    gr.GdiDrawText('♪',gdi.Font('Segoe UI Symbol',300,0),COLORS.note,PAD,TOP,COVER,COVER,0x25);
   }
   gr.DrawRect(PAD,TOP,COVER,COVER,2,COLORS.frame);
   const fonts={};
   for(const r of rows){
    const f=fonts[r.kind]||(fonts[r.kind]=font(r.kind));
    // DT_SINGLELINE | DT_NOPREFIX | DT_END_ELLIPSIS | DT_VCENTER (| DT_RIGHT for the name)
    gr.GdiDrawText(r.text,f,COLORS[r.kind],r.x,r.y,r.w,r.h,r.kind==='brand'?0x8826:0x8824);
   }
  }finally{img.ReleaseGraphics(gr);}
  return img;
 }
 return Object.freeze({W,H,PAD,COVER,TOP,FONTS,COLORS,wrap,layout,render});
})();
