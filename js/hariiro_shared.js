// Hariiro: names and drag-origin helpers shared by several JS Panels.
// SPDX-License-Identifier: MIT - Copyright (c) 2026 zainchung - see LICENSE
// One definition for panel-variable keys, reserved playlist names and the
// OLE origin marker format, so the sidebar and the Glass list cannot drift.
'use strict';
var HariiroShared=(function(){
 // Panels UI variables (panelsui.GetVariable / SetVariable).
 const PVAR=Object.freeze({
  dragOrigin:'hariiro.drag.origin',
  navMode:'hariiro.nav.mode',
  queueBuffer:'hariiro.queue.buffer.name',
  searchOwned:'hariiro.search.results.owned',
  searchName:'hariiro.search.results.name',
  searchQuery:'hariiro.search.query', // Round 63: what the results are for (sidebar: save as autoplaylist)
  sidebarEditable:'hariiro.sidebar.editable.name',
  dropPending:'hariiro.drop.pending', // Round 15: external drop to redirect (HariiroDropFix)
  undoOrder:'hariiro.undo.order', // Round 24: panels with undoable actions, newest last (HariiroUndo)
  redoOrder:'hariiro.redo.order', // Round 53: the same for Ctrl+Y
  undoRestore:'hariiro.undo.restore', // Round 24: playlist an undo is refilling (not an import)
  // Owned by hariiro_theme.js / hariiro_i18n.js (they load standalone and keep the same value).
  themeHue:'hariiro.theme.hue',
  themeAccent:'hariiro.accent',
  themeDegree:'hariiro.theme.degree', // Round 22: hue of the chosen colour folder
  themeColorPrefix:'hariiro.tc.', // Round 22: + base 'r-g-b' of a main.txt colour = recoloured value
  tone:'hariiro.tone', // Round 27: 'light' | 'dark' as shown (written by the title-bar panel)
  controlsLight:'hariiro.controls.light', // Round 27: 'light/' when the colour's light images are used
  toneMode:'hariiro.tone.mode', // Round 27: owner's choice 'auto' | 'dark' | 'light'
  toneAuto:'hariiro.tone.auto', // Round 27: cache '<wallpaper>|<tone>' of the last analysis
  language:'hariiro.language',
  // Round 21: the language actually shown ("auto" resolved); written by the title-bar
  // panel, read by main.txt.
  languageShown:'hariiro.language.shown',
  // Skin toggles; main.txt and foo_ui_panels.ini read them by name too.
  queueOpen:'hariiro.queue.open',
  chromeHidden:'hariiro.chrome.hidden',
  // Round 29: '1' once the menubar = 0 default was applied to the window (first load only).
  menubarApplied:'hariiro.menubar.applied',
  windowSized:'hariiro.window.sized', // Round 43: '1' once the first window size was chosen (HariiroFirstSize)
  favoriteCurrent:'hariiro.favorite.current',
  coverDisc:'hariiro.cover.disc', // Round 45: '1' while the playing file has a disc picture but no front cover (main.txt)
  shareLinkSource:'hariiro.share.link', // Round 34: ticked sources in priority order, 'netease,qq,-apple,...' ('-' = off); '' = default (older 'auto' / one source still read)
  wallpaper:'hariiro.wallpaper', // Round 19; also background.image_pvar in the ini
  resizing:'hariiro.resizing' // Round 31: '1' while the window border is dragged (main.txt hides the layout)
 });
 // Playlists created and owned by the skin. Users never drop into these.
 const LIST=Object.freeze({
  favorites:'Favorites',
  library:'Music Library',
  queueBuffer:'Queue Buffer',
  sortedView:'Sorted Library View',
  artistView:'Artist View',
  importStaging:'Import Staging'
 });
 // Round 54: the skin's own lists show the library; foobar2000's Edit menu must not empty or sort them.
 const VIEW_LOCK=Object.freeze(['AddItems','RemoveItems','ReorderItems','ReplaceItems']);
 // OLE origin markers (value of PVAR.dragOrigin while a drag is in progress):
 //   glass:<playlist>          tracks selected in the Glass (middle) list
 //   sidebar:<kind>:<index>    kind = artist | library | fixedFavorites | fixedSearch | playlist
 //   ''                        no marker: external files / another application
 const SIDEBAR_RE=/^sidebar:(?:([A-Za-z]+):)?(-?\d+)$/;
 const GLASS_RE=/^glass:(-?\d+)$/;
 function getOrigin(){try{return String(panelsui.GetVariable(PVAR.dragOrigin,'')||'');}catch(e){return '';}}
 function setOrigin(v){try{panelsui.SetVariable(PVAR.dragOrigin,v);}catch(e){}}
 // Clear the marker only if it still belongs to the given owner ('glass:' / 'sidebar:').
 function clearOriginIf(prefix){if(getOrigin().startsWith(prefix))setOrigin('');}
 function glassMarker(playlist){return 'glass:'+playlist;}
 function sidebarMarker(kind,index){return 'sidebar:'+kind+':'+String(index===undefined?-1:index);}
 // -> {kind:'sidebar',type,index} | {kind:'glass',index} | {kind:'external'}
 //    type is 'unknown' and index -1 for a malformed sidebar marker;
 //    index is -2 for a malformed glass marker.
 function parseOrigin(o){
  o=String(o||'');
  if(o.startsWith('sidebar:')){
   const m=SIDEBAR_RE.exec(o);
   return {kind:'sidebar',type:m&&m[1]?m[1]:'unknown',index:m?parseInt(m[2],10):-1};
  }
  if(o.startsWith('glass:')){const m=GLASS_RE.exec(o);return {kind:'glass',index:m?parseInt(m[1],10):-2};}
  return {kind:'external'};
 }
 // "Base" or "Base #2", "Base #3"... (numbered duplicates created on name clashes).
 function isViewName(name,base){name=String(name);return name===base||name.indexOf(base+' #')===0;}
 // Reserved by name alone. The Queue buffer and search results are also reserved,
 // but their names are dynamic: check them with the PVARs above.
 function isReservedName(name){
  name=String(name);
  return name===LIST.favorites||name===LIST.library||name===LIST.queueBuffer||
   isViewName(name,LIST.sortedView)||isViewName(name,LIST.artistView)||
   name.indexOf(LIST.importStaging)===0;
 }
 // Round 45: many MP3s have their only picture tagged as the disc (ID3 type 6). Front cover, else that one, else
 // foobar2000's own placeholder. Null when there is none.
 function coverArt(handle){
  return utils.GetAlbumArtV2(handle,0,false)||utils.GetAlbumArtV2(handle,2,false)||utils.GetAlbumArtV2(handle,0)||null;
 }
 // Round 52: the playing radio station's running title and artist are not in its handle; TitleFormat.Eval() has them.
 // The station's name (the handle's title) then goes to the album. tfs = {title, artist, album, ...}.
 const STREAM_RE=/^(https?|mms|mmsh|mmst|rtsp|rtmp|icy):\/\//i;
 const clean=v=>String(v||'').replace(/[\r\n\t]+/g,' ').trim();
 function trackField(tfs,handle,name){
  try{
   const own=clean(tfs[name].EvalWithMetadb(handle)),now=STREAM_RE.test(String(handle.Path||''))?fb.GetNowPlaying():null;
   if(!now||now.Path!==handle.Path)return own;
   const known=v=>v==='?'?'':v,live=known(clean(tfs[name].Eval()));
   if(name!=='album'||live)return live||known(own);
   const station=clean(tfs.title.EvalWithMetadb(handle));
   return known(own)||(station!==clean(tfs.title.Eval())?station:'');
  }catch(e){return '';}
 }
 return Object.freeze({VIEW_LOCK,trackField,coverArt,PVAR,LIST,getOrigin,setOrigin,clearOriginIf,glassMarker,sidebarMarker,parseOrigin,isViewName,isReservedName});
})();
