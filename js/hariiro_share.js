// Hariiro: share button under the heart (Round 30).
// SPDX-License-Identifier: MIT - Copyright (c) 2026 zainchung - see LICENSE
// A click opens a small menu: a picture of the playing track (cover, title, artist, album), its
// streaming link (HariiroShareLinks), or both. The picture is
// saved as <profile>\hariiro-share.png and copied to the clipboard, ready to paste into a chat.
// No subfolder: utils.CreateFolder is a stub in JS Panel 1.9.2 (its log: "doesn't implement").
// JS Panel cannot put a picture on the clipboard and utils.Run shows the window it starts, so a
// small VBScript (wscript has no window) starts a hidden PowerShell that copies the PNG. The
// script finds the PNG next to itself, so its text has no path in it (wscript reads ANSI only).
// Nothing is sent anywhere unless the owner picks an item with a link.
'use strict';
include('hariiro_shared.js');
include('hariiro_i18n.js');
include('hariiro_theme.js');
include('hariiro_share_links.js');
include('hariiro_share_card.js');
const T=k=>HariiroI18n.t(k);
const ICON=gdi.Font('Segoe MDL2 Assets',17,0),ICON_SHARE='';
const COLOR_ICON=0xfffab5d3,COLOR_HOVER=0xffffe1ef,COLOR_HALO=0x33ffb5d3;
const PICTURE='hariiro-share.png',COPIER='hariiro-share-copy.vbs',LINK_TEXT='hariiro-share-link.txt';
// Round 33: utils.SetClipboardText is missing in JS Panel 1.9.2 too ("not a function"), so text goes
// through the helper as well: one data object with the picture and / or the text (a chat takes the
// picture, a text field the link). Argument: image | text | both. The text file is UTF-8.
const COPIER_TEXT=[
 "' Hariiro share button: copies hariiro-share.png and / or hariiro-share-link.txt (next to this",
 "' file) to the clipboard. Argument: image | text | both (default image).",
 'Set fso = CreateObject("Scripting.FileSystemObject")',
 'dir = fso.GetParentFolderName(WScript.ScriptFullName)',
 'png = dir & "\\'+PICTURE+'"',
 'txt = dir & "\\'+LINK_TEXT+'"',
 'mode = "image"',
 'If WScript.Arguments.Count > 0 Then mode = WScript.Arguments(0)',
 'If mode <> "text" And Not fso.FileExists(png) Then WScript.Quit 1',
 'If mode <> "image" And Not fso.FileExists(txt) Then WScript.Quit 1',
 'ps = "Add-Type -AssemblyName System.Windows.Forms,System.Drawing; $d = New-Object System.Windows.Forms.DataObject; $i = $null; "',
 'If mode <> "text" Then ps = ps & "$i = [System.Drawing.Image]::FromFile(\'" & Replace(png, "\'", "\'\'") & "\'); $d.SetImage($i); "',
 'If mode <> "image" Then ps = ps & "$d.SetText([System.IO.File]::ReadAllText(\'" & Replace(txt, "\'", "\'\'") & "\', [System.Text.Encoding]::UTF8)); "',
 'ps = ps & "[System.Windows.Forms.Clipboard]::SetDataObject($d, $true); if ($i) { $i.Dispose() }"',
 'cmd = "powershell.exe -NoProfile -STA -WindowStyle Hidden -Command """ & ps & """"',
 'CreateObject("WScript.Shell").Run cmd, 0, False',
 ''].join('\r\n');
// Round 34: sources are ticked and ordered (HariiroShareLinks.prefs), no longer one choice.
const SOURCE_KEYS={netease:'shareNetease',qq:'shareQq',apple:'shareApple',youtube:'shareYoutube',
 spotify:'shareSpotify',amazon:'shareAmazon'};
// In the picture: the service's name (the menu says "search results" for these two).
const CARD_LABEL={spotify:'Spotify',amazon:'Amazon Music'};
const TIMEOUT_MS=10000;
let over=false,busy=false,mark='',markTimer=0;
const tf={title:fb.TitleFormat('$if2(%title%,%filename%)'),artist:fb.TitleFormat('$if2(%artist%,%album artist%)'),
 album:fb.TitleFormat('[%album%]'),length:fb.TitleFormat('[%length_seconds_fp%]')};
function field(h,k){try{return String(tf[k].EvalWithMetadb(h)||'').replace(/[\r\n\t]+/g,' ').trim();}catch(e){return '';}}
function trackOf(h){return {title:field(h,'title'),artist:field(h,'artist'),album:field(h,'album'),
 ms:Math.round((parseFloat(field(h,'length'))||0)*1000)};}
function stored(){try{return String(panelsui.GetVariable(HariiroShared.PVAR.shareLinkSource,'')||'');}catch(e){return '';}}
function sources(){return HariiroShareLinks.prefs(stored(),HariiroI18n.current());}
function saveSources(list){try{panelsui.SetVariable(HariiroShared.PVAR.shareLinkSource,list?HariiroShareLinks.serialize(list):'');}catch(e){}}
function folder(){let p=String(fb.ProfilePath||'');if(p&&!/[\\/]$/.test(p))p+='\\';return p;}
function picturePath(){return folder()+PICTURE;}

// The result is shown by NowDetails under the track's details (a tooltip of a windowless panel only
// appears on hover - seen in foobar2000). Also kept as the button's tooltip until the next result.
function tip(text){
 try{window.NotifyOthers('Hariiro.ShareStatus',String(text));}catch(e){console.log('Hariiro share: '+text);}
 try{const t=window.CreateTooltip();t.Text=text;t.Activate();}catch(e){}
}
function setMark(m){
 mark=m;window.Repaint();
 if(markTimer)window.ClearTimeout(markTimer);
 markTimer=m?window.SetTimeout(()=>{markTimer=0;mark='';window.Repaint();},2500):0;
}
// GET, or POST when there is a body (YouTube Music).
function fetchText(url,headers,body){
 return new Promise((resolve,reject)=>{
  let done=false;
  const timer=window.SetTimeout(()=>{if(!done){done=true;reject(new Error('timeout'));}},TIMEOUT_MS);
  fetch(url,body===undefined?{headers}:{method:'POST',headers,body}).then(r=>r.ok?r.text():Promise.reject(new Error('HTTP '+r.status))).then(
   t=>{if(!done){done=true;window.ClearTimeout(timer);resolve(t);}},
   e=>{if(!done){done=true;window.ClearTimeout(timer);reject(e);}});
 });
}
// Starts a program. utils.Run is missing in JS Panel 1.9.2 (undefined when a skin panel runs, checked
// in foobar2000 2026-12); its WScript.Shell stand-in works. -> false when nothing could start it.
function launch(app,params,show){
 if(typeof utils.Run==='function')return utils.Run(app,params)!==false;
 if(typeof ActiveXObject!=='function')return false;
 new ActiveXObject('WScript.Shell').Run(app+(params?' '+params:''),show?1:0,false);
 return true;
}
// Writes the helper (and the text) and starts it. Throws when something fails.
function copy(mode,text){
 if(text!==undefined&&!utils.WriteTextFile(folder()+LINK_TEXT,text))throw new Error('cannot write '+LINK_TEXT);
 if(!utils.WriteTextFile(folder()+COPIER,COPIER_TEXT))throw new Error('cannot write '+COPIER);
 if(!launch('wscript.exe','"'+folder()+COPIER+'" '+mode))throw new Error('cannot start wscript.exe');
}
// Saves the picture and starts the copy (with the text when there is one). -> true when both worked.
function savePicture(meta,cover,link,text){
 let img=null;
 try{
  img=HariiroShareCard.render(meta,cover,link);
  if(!img.SaveAs(picturePath()))throw new Error('cannot save '+picturePath());
  copy(text?'both':'image',text||undefined);
  return true;
 }catch(e){console.log('Hariiro share: '+String(e));tip(T('shareFailed')+' '+String(e&&e.message||e));setMark('!');return false;}
 finally{try{if(img)img.Dispose();}catch(e){}}
}
function share(withLink){
 const h=fb.GetNowPlaying();
 if(!h){tip(T('shareNothing'));return Promise.resolve(false);}
 if(busy)return Promise.resolve(false);
 const meta=trackOf(h);
 let cover=null;
 try{cover=utils.GetAlbumArtV2(h,0)||null;}catch(e){cover=null;}
 const finish=link=>{
  const text=link?[meta.title,meta.artist].filter(Boolean).join(' - ')+'\r\n'+link.url:'';
  const ok=savePicture(meta,cover,link?{label:CARD_LABEL[link.platform]||T(SOURCE_KEYS[link.platform]),text:HariiroShareLinks.display(link.url)}:null,text);
  try{if(cover)cover.Dispose();}catch(e){}
  busy=false;
  if(ok){
   setMark('✓');
   tip(withLink&&!link?T('shareNoLink'):link?T(link.search?'shareCopiedSearch':'shareCopied')+'\n'+link.url:T('shareCopied'));
  }else window.Repaint();
  return ok;
 };
 if(!withLink)return Promise.resolve(finish(null));
 busy=true;window.Repaint();tip(T('shareBusy'));
 return HariiroShareLinks.lookup(meta,sources(),HariiroI18n.current(),fetchText).then(finish,e=>{
  console.log('Hariiro share link: '+String(e));return finish(null);});
}
// Round 41: the playing track's link alone, as text (no picture).
function shareLink(){
 const h=fb.GetNowPlaying();
 if(!h){tip(T('shareNothing'));return Promise.resolve(false);}
 if(busy)return Promise.resolve(false);
 busy=true;window.Repaint();tip(T('shareBusy'));
 const finish=link=>{
  busy=false;
  if(!link){tip(T('shareLinkNone'));setMark('!');return false;}
  try{copy('text',link.url);}
  catch(e){console.log('Hariiro share: '+String(e));tip(T('shareLinkFailed')+' '+String(e&&e.message||e));setMark('!');return false;}
  setMark('✓');tip(T('shareLinkCopied')+' · '+T(SOURCE_KEYS[link.platform])+'\n'+link.url);
  return true;
 };
 return HariiroShareLinks.lookup(trackOf(h),sources(),HariiroI18n.current(),fetchText).then(finish,e=>{
  console.log('Hariiro share link: '+String(e));return finish(null);});
}
// Menu ids: 10+i tick / untick source i, 30+i move it up, 50+i move it down, 70+i move it to the
// top, 40 default order. Round 37: each source (in its order) is a submenu with these, so ticks and
// order are in one place.
function shareMenu(x,y){
 const list=sources(),playing=!!fb.GetNowPlaying(),anyOn=list.some(s=>s.on);
 const menu=window.CreatePopupMenu(),src=window.CreatePopupMenu();
 const off=playing&&!busy?0:1; // MF_GRAYED
 menu.AppendMenuItem(off,1,T('shareImage'));
 menu.AppendMenuItem(anyOn?off:1,3,T('shareLink'));
 menu.AppendMenuItem(anyOn?off:1,2,T('shareWithLink'));
 const last=list.length-1;
 list.forEach((s,i)=>{
  const row=window.CreatePopupMenu();
  row.AppendMenuItem(0,10+i,(s.on?'✓ ':'    ')+T('shareUseSource'));
  row.AppendMenuSeparator();
  row.AppendMenuItem(i>0?0:1,30+i,'↑ '+T('shareMoveUp'));
  row.AppendMenuItem(i<last?0:1,50+i,'↓ '+T('shareMoveDown'));
  row.AppendMenuItem(i>0?0:1,70+i,'⤒ '+T('shareMoveTop'));
  row.AppendTo(src,0,(i+1)+'. '+(s.on?'✓ ':'    ')+T(SOURCE_KEYS[s.platform]));
 });
 src.AppendMenuSeparator();
 src.AppendMenuItem(0,40,T('shareDefaultOrder'));
 src.AppendTo(menu,0,T('shareLinkSource'));
 menu.AppendMenuSeparator();
 let saved=false;try{saved=!!utils.IsFile(picturePath());}catch(e){}
 menu.AppendMenuItem(saved?0:1,4,T('shareShowFile'));
 const cmd=menu.TrackPopupMenu(x,y);
 if(cmd===1)share(false);
 else if(cmd===2)share(true);
 else if(cmd===3)shareLink();
 else if(cmd===4){try{launch('explorer.exe','/select,"'+picturePath()+'"',true);}catch(e){console.log('Hariiro share: '+String(e));}}
 else if(cmd>=10&&cmd<10+list.length){list[cmd-10].on=!list[cmd-10].on;saveSources(list);}
 else if(cmd>30&&cmd<30+list.length){const i=cmd-30;[list[i-1],list[i]]=[list[i],list[i-1]];saveSources(list);}
 else if(cmd>=50&&cmd<50+last){const i=cmd-50;[list[i],list[i+1]]=[list[i+1],list[i]];saveSources(list);}
 else if(cmd>70&&cmd<70+list.length){list.unshift(list.splice(cmd-70,1)[0]);saveSources(list);}
 else if(cmd===40)saveSources(null);
 return true;
}
function on_paint(gr){
 gr=HariiroTheme.graphics(gr);
 const w=window.Width,h=window.Height;
 if(over&&!busy)gr.FillEllipse(Math.round(w/2)-14,Math.round(h/2)-14,28,28,COLOR_HALO);
 const color=busy?0x99fab5d3:over?COLOR_HOVER:COLOR_ICON;
 // DT_CENTER | DT_VCENTER | DT_SINGLELINE | DT_NOPREFIX
 gr.GdiDrawText(busy?'…':mark||ICON_SHARE,mark||busy?gdi.Font('Segoe UI Symbol',16,1):ICON,color,0,0,w,h,0x825);
}
function on_mouse_move(){if(!over){over=true;window.Repaint();}}
function on_mouse_leave(){over=false;window.Repaint();}
function on_mouse_lbtn_up(x,y){shareMenu(x,y);return true;}
function on_mouse_rbtn_up(){return true;}
function on_panelsui_variable_changed(name){if(HariiroTheme.isLookVariable(name))window.Repaint();}
