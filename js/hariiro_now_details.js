// Hariiro — unified artwork-side metadata flow.
// SPDX-License-Identifier: MIT - Copyright (c) 2026 zainchung - see LICENSE
// One paint pass owns all text positioning, avoiding independent TitleFormat
// rectangles overlapping when a Japanese title or album wraps.
'use strict';
include('hariiro_shared.js');
include('hariiro_i18n.js');
include('hariiro_theme.js');
const TITLE=gdi.Font('Yu Gothic UI',15,1);
const ARTIST=gdi.Font('Yu Gothic UI',12,1);
const OTHER=gdi.Font('Yu Gothic UI',11,0);
const COLOR_TITLE=0xffffeef7, COLOR_ARTIST=0xfff2d4e5;
const COLOR_ALBUM=0xffdfdfef, COLOR_META=0xffc7d0e6;
const COLOR_CODEC=0xffd2c7dd, DT=0x8024;
// Bottom of the share button (main.txt: y 101 + 33) in this panel (y 72).
const RIGHT_BUTTONS_BOTTOM=62;
const tf={
 title:fb.TitleFormat('$if2(%title%,%filename%)'),
 artist:fb.TitleFormat('$if2(%artist%,%album artist%)'),
 album:fb.TitleFormat('[%album%]'),
 date:fb.TitleFormat('[%date%]'),
 genre:fb.TitleFormat('[%genre%]'),
 codec:fb.TitleFormat('[%codec%][ · %samplerate% Hz][ · %bitspersample% bit]')
};
function field(handle,name){return HariiroShared.trackField(tf,handle,name);}
function measure(gr,text,font){
    try{return gr.CalcTextWidth(text,font);}
    catch(e){return Array.from(text).length*11;}
}
function trimToWidth(gr,text,font,width){
    if(measure(gr,text,font)<=width)return text;
    const chars=Array.from(text);
    while(chars.length && measure(gr,chars.join('')+'…',font)>width)chars.pop();
    return chars.join('')+'…';
}
function wrapLines(gr,text,font,width,limit){
    const chars=Array.from(text);
    if(!chars.length)return [];
    const lines=[];let current='';
    for(const ch of chars){
        if(current && measure(gr,current+ch,font)>width && lines.length<limit-1){
            lines.push(current.trimEnd());current='';
        }
        current+=ch;
    }
    if(current)lines.push(trimToWidth(gr,current,font,width));
    return lines.slice(0,limit);
}
function on_paint(gr){
 gr=HariiroTheme.graphics(gr);
    const w=window.Width,h=window.Height;if(w<30||h<30)return;
    const handle=fb.GetNowPlaying();
    if(!handle){gr.GdiDrawText(HariiroI18n.t('notPlaying'),TITLE,COLOR_TITLE,1,1,w-2,35,DT);drawShareStatus(gr,w,h,40);return;}
    let y=2;
    function write(text,font,color,cap,rowH,limit=1){
        if(!text)return;
        // Round 30: rows that start beside the heart or the share button below it keep clear of them.
        if(y<RIGHT_BUTTONS_BOTTOM)cap=Math.min(cap,w-47);
        const rows=wrapLines(gr,text,font,Math.max(28,cap),limit);
        for(const line of rows){
            if(y+rowH>h)break;
            gr.GdiDrawText(line,font,color,1,y,Math.max(26,cap),rowH,DT);
            y+=rowH;
        }
    }
    // Heart takes the right end of the title row, not the remaining rows.
    // Preserve Yu Gothic UI 15 / 12 / 11 while reducing unused vertical gaps.
    write(field(handle,'title'),TITLE,COLOR_TITLE,w-47,24,2);
    y+=3;
    write(field(handle,'artist'),ARTIST,COLOR_ARTIST,w-6,21,1);
    y+=1;
    write(field(handle,'album'),OTHER,COLOR_ALBUM,w-6,20,2);
    const date=field(handle,'date'),genre=field(handle,'genre');
    if(date)write(date,OTHER,COLOR_META,w-6,18);
    if(genre)write(genre,OTHER,COLOR_META,w-6,18);
    y+=1;
    write(field(handle,'codec'),OTHER,COLOR_CODEC,w-6,20,1);
    drawShareStatus(gr,w,h,y+6);
}
// Round 30: the share button's result ("picture copied", "no link found" ...) for a few seconds,
// under the details (or over the last rows when they fill the card).
const STATUS_MS=4500,COLOR_STATUS_BG=0xe01c1730,COLOR_STATUS_FRAME=0x66ffc8e7,COLOR_STATUS=0xffffeef7;
let shareStatus='',statusTimer=0;
function drawShareStatus(gr,w,h,y){
    if(!shareStatus)return;
    const lines=[];
    for(const part of shareStatus.split('\n'))lines.push(...wrapLines(gr,part,OTHER,w-16,3-lines.length));
    if(!lines.length)return;
    const boxH=Math.min(h,lines.length*18+10),top=Math.max(0,Math.min(y,h-boxH));
    gr.FillRoundRect(0,top,w-2,boxH-1,6,6,COLOR_STATUS_BG);
    gr.DrawRoundRect(0,top,w-2,boxH-1,6,6,1,COLOR_STATUS_FRAME);
    lines.forEach((line,i)=>gr.GdiDrawText(line,OTHER,COLOR_STATUS,7,top+5+i*18,w-14,18,DT));
}
function on_notify_data(name,info){
    if(name!=='Hariiro.ShareStatus')return;
    shareStatus=String(info||'');
    if(statusTimer)window.ClearTimeout(statusTimer);
    statusTimer=shareStatus?window.SetTimeout(()=>{statusTimer=0;shareStatus='';window.Repaint();},STATUS_MS):0;
    window.Repaint();
}
// Round 45: the Album Art elements of main.txt show no disc picture; main.txt swaps them for a file that has only
// that one. The disc picture is asked for in the background (few files have one), the front cover only after it:
// for a playing track without a front cover JS Panel 1.17.3 never answers.
const FRONT=0,DISC=2;
function setDiscCover(on){
    try{const v=on?'1':'';if(String(panelsui.GetVariable(HariiroShared.PVAR.coverDisc,''))!==v)panelsui.SetVariable(HariiroShared.PVAR.coverDisc,v);}
    catch(e){console.log('Hariiro cover: '+String(e));}
}
function size(image){const n=image?image.Width:0;try{if(image)image.Dispose();}catch(e){}return n;}
function checkCover(){
    const handle=fb.GetNowPlaying(),path=handle&&handle.Path;
    if(!handle||typeof utils.GetAlbumArtAsyncV2!=='function'){setDiscCover(false);return Promise.resolve();}
    return Promise.resolve(utils.GetAlbumArtAsyncV2(window.ID,handle,DISC,false)).then(r=>{
        const disc=size(r&&r.image),now=fb.GetNowPlaying();
        if(now&&now.Path===path)setDiscCover(disc>0&&!size(utils.GetAlbumArtV2(handle,FRONT,false)));
    }).catch(e=>{console.log('Hariiro cover: '+String(e));setDiscCover(false);});
}
checkCover();
function on_playback_new_track(){checkCover();window.Repaint();}
function on_playback_stop(reason){if(reason!==2)setDiscCover(false);window.Repaint();}
function on_playback_dynamic_info_track(){window.Repaint();} // a radio station's next title
function on_playback_edited(){checkCover();window.Repaint();}
function on_metadb_changed(){window.Repaint();}
function on_size(){window.Repaint();}

function on_mouse_rbtn_up(){return true;}

function on_panelsui_variable_changed(name){if(HariiroTheme.isLookVariable(name)||name===HariiroShared.PVAR.language)window.Repaint();}
