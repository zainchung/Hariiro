// Hariiro: finds the streaming link that fits the playing track best (Round 30, share button).
// SPDX-License-Identifier: MIT - Copyright (c) 2026 zainchung - see LICENSE
// Sources searched, only when the owner picks "with a streaming link":
//   NetEase Cloud Music  music.163.com/api/cloudsearch/pc   (unofficial; title, artists, album, ms)
//   QQ Music             c.y.qq.com/.../smartbox_new.fcg    (unofficial; title and singer only)
//   Apple Music          itunes.apple.com/search            (official iTunes Search API)
//   YouTube Music        music.youtube.com/youtubei/v1/search (the web page's own search, no login;
//                        title, artists, album, m:ss)
// Spotify and Amazon Music only get a search-results link (no network): their web searches need a
// token or session taken from the page, which the skin does not imitate.
// song.link's public API was closed (401 PUBLIC_API_ACCESS_DEPRECATED, checked 2026-12), so there
// is no page for every service: one link from the source whose result matches best.
// Matching is pure (score / best), so tests run it on recorded answers.
// Round 34: the owner ticks sources and orders them (prefs / serialize); the first ticked source in
// that order with a match gives the link. Spotify / Amazon always give one (a search link), so they
// are a fallback below the others and win, without anything being sent, above them.
'use strict';
var HariiroShareLinks=(function(){
 // Searched sources ("Best match" asks all of them) and search-link-only sources.
 const PLATFORMS=Object.freeze(['netease','qq','apple','youtube']);
 const SEARCH_ONLY=Object.freeze(['spotify','amazon']);
 const UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36';
 // Minimum score for a link (title 50 / 35 + artist 30 / 15 + album 10 + duration 10 / 5).
 const MIN_SCORE=65;
 // Apple's store for the skin language (search results and link use it).
 const STORE={'zh-CN':'cn','zh-TW':'tw',ja:'jp',en:'us',es:'es',pt:'br',fr:'fr',de:'de',ru:'us'};
 const AMAZON={ja:'music.amazon.co.jp',de:'music.amazon.de',fr:'music.amazon.fr',es:'music.amazon.es',pt:'music.amazon.com.br'};
 // YouTube Music: the web client's search, songs only. hl=ja keeps Japanese and Chinese artist
 // names in their own script (hl=zh-CN gave "Kenshi Yonezu" for 米津玄師; checked 2026-12).
 const YTM_CLIENT={clientName:'WEB_REMIX',clientVersion:'1.20241211.01.00',hl:'ja',gl:'JP'};
 const YTM_SONGS='EgWKAQIIAWoKEAoQCRADEAQQBQ==';
 // Ties go to the service people of that language use most.
 function order(language){
  return String(language||'').startsWith('zh')?['netease','qq','apple','youtube']:['apple','youtube','netease','qq'];
 }
 const ALL=Object.freeze(PLATFORMS.concat(SEARCH_ONLY));
 // Default: the searched sources in the language's order, ticked; the search links not ticked.
 function defaults(language){
  return order(language).map(p=>({platform:p,on:true})).concat(SEARCH_ONLY.map(p=>({platform:p,on:false})));
 }
 // Stored as "netease,qq,-apple,..." ('-' = not ticked). Empty or 'auto' (Round 30) = the default;
 // a single source (Round 30's choice) = that one only, first. Unknown names are dropped, missing
 // ones appended with their default.
 function prefs(stored,language){
  const s=String(stored||'').trim(),base=defaults(language);
  if(!s||s==='auto')return base;
  if(ALL.includes(s))return [{platform:s,on:true}].concat(base.filter(x=>x.platform!==s).map(x=>({platform:x.platform,on:false})));
  const out=[];
  for(const part of s.split(',')){
   const t=part.trim(),off=t.startsWith('-'),p=off?t.slice(1):t;
   if(ALL.includes(p)&&!out.some(x=>x.platform===p))out.push({platform:p,on:!off});
  }
  for(const x of base)if(!out.some(y=>y.platform===x.platform))out.push({platform:x.platform,on:x.on});
  return out;
 }
 function serialize(list){return list.map(x=>(x.on?'':'-')+x.platform).join(',');}
 function norm(s){
  let t=String(s||'');
  try{t=t.normalize('NFKC');}catch(e){}
  return t.toLowerCase().replace(/[\s　'"’`·・.,!?！？、。:：;；~〜\-‐–—_/\\]+/g,'');
 }
 // Without "(TV size)", "[Remastered]", "- Live", "feat. X" ...
 function loose(s){
  return norm(String(s||'').replace(/\s*[(\[（【「『][^)\]）】」』]*[)\]）】」』]/g,' ')
   .replace(/\s+(feat\.?|ft\.?|with)\s.*$/i,' ').replace(/\s+[-–—]\s+.*$/,' '));
 }
 function artists(s){
  return String(s||'').split(/\s*(?:,|，|、|;|；|\/|＆|&|\s+x\s+|\s+×\s+|\s+feat\.?\s+|\s+ft\.?\s+|\s+and\s+)\s*/i)
   .map(norm).filter(Boolean);
 }
 // 周杰伦 / 周杰倫: same length, all Han, at least `share` of the characters the same (simplified
 // and traditional forms of one name). Names: half, 2+ characters; titles: two thirds, 3+.
 const HAN=/^\p{Script=Han}+$/u;
 function hanVariant(a,b,share=1/2,min=2){
  const x=Array.from(a),y=Array.from(b);
  if(x.length<min||x.length!==y.length||!HAN.test(a)||!HAN.test(b))return false;
  return x.filter((ch,i)=>ch===y[i]).length>=share*x.length;
 }
 // track / candidate: {title, artist, album, ms}; candidate.artist may hold several names.
 function score(track,c){
  let s=0;
  const tt=norm(track.title),ct=norm(c.title);
  if(!tt||!ct)return 0;
  if(tt===ct)s+=50;
  else if((loose(track.title)&&loose(track.title)===loose(c.title))||hanVariant(tt,ct,2/3,3))s+=35;
  else return 0;
  const ta=artists(track.artist),ca=artists(c.artist);
  if(ta.some(a=>ca.includes(a)))s+=30;
  else if(ta.some(a=>ca.some(b=>a.length>1&&b.length>1&&(a.includes(b)||b.includes(a)||hanVariant(a,b)))))s+=15;
  if(track.album&&c.album&&norm(track.album)===norm(c.album))s+=10;
  if(track.ms>0&&c.ms>0){
   const d=Math.abs(track.ms-c.ms);
   if(d<=2000)s+=10;else if(d<=5000)s+=5;else if(d>15000)s-=20;
  }
  return s;
 }
 function query(track){return (String(track.title||'')+' '+String(track.artist||'').split(/[,;、，]/)[0]).trim();}
 // One search per source: {url, headers, body?} (a body means POST).
 function requests(track,language){
  const q=query(track),term=encodeURIComponent(q);
  const store=STORE[language]||'us';
  return {
   netease:{url:'https://music.163.com/api/cloudsearch/pc?s='+term+'&type=1&limit=10&offset=0',
    headers:{'Referer':'https://music.163.com/','User-Agent':UA}},
   qq:{url:'https://c.y.qq.com/splcloud/fcgi-bin/smartbox_new.fcg?format=json&key='+term,
    headers:{'Referer':'https://y.qq.com/','User-Agent':UA}},
   apple:{url:'https://itunes.apple.com/search?term='+term+'&entity=song&limit=10&country='+store,
    headers:{'User-Agent':UA}},
   youtube:{url:'https://music.youtube.com/youtubei/v1/search?prettyPrint=false',
    headers:{'Content-Type':'application/json','Origin':'https://music.youtube.com','Referer':'https://music.youtube.com/','User-Agent':UA},
    body:JSON.stringify({context:{client:YTM_CLIENT},query:q,params:YTM_SONGS})}
  };
 }
 // Spotify / Amazon Music: their search results for "title artist" (no request is made).
 function searchLink(platform,track,language){
  const term=encodeURIComponent(query(track));
  if(platform==='spotify')return 'https://open.spotify.com/search/'+term+'/tracks';
  if(platform==='amazon')return 'https://'+(AMAZON[language]||'music.amazon.com')+'/search/'+term;
  return '';
 }
 function ytmItems(d){
  const out=[];
  (function walk(o){
   if(!o||typeof o!=='object')return;
   if(Array.isArray(o)){o.forEach(walk);return;}
   if(o.musicResponsiveListItemRenderer){out.push(o.musicResponsiveListItemRenderer);return;}
   for(const k in o)walk(o[k]);
  })(d);
  return out;
 }
 function ytmPage(run){
  try{return run.navigationEndpoint.browseEndpoint.browseEndpointContextSupportedConfigs.browseEndpointContextMusicConfig.pageType||'';}
  catch(e){return '';}
 }
 function ytmCandidate(r){
  const cols=(r.flexColumns||[]).map(c=>((c.musicResponsiveListItemFlexColumnRenderer||{}).text||{}).runs||[]);
  const id=String(r.playlistItemData&&r.playlistItemData.videoId||'');
  if(!/^[\w-]{6,}$/.test(id)||cols.length<2)return null;
  const info=cols[1];
  const dur=info.map(x=>String(x.text||'')).reverse().find(t=>/^\d+(:\d\d){1,2}$/.test(t))||'';
  const ms=dur?dur.split(':').reduce((a,b)=>a*60+(+b),0)*1000:0;
  return {title:cols[0].map(x=>x.text).join(''),
   artist:info.filter(x=>ytmPage(x)==='MUSIC_PAGE_TYPE_ARTIST').map(x=>x.text).join(', '),
   album:(info.find(x=>ytmPage(x)==='MUSIC_PAGE_TYPE_ALBUM')||{}).text||'',ms,
   url:'https://music.youtube.com/watch?v='+id};
 }
 // Answer text -> [{title, artist, album, ms, url}]; [] for anything unexpected.
 function parse(platform,text,language){
  let d;try{d=JSON.parse(String(text||''));}catch(e){return [];}
  try{
   if(platform==='netease')return (d.result&&d.result.songs||[]).map(s=>({title:s.name,
    artist:(s.ar||s.artists||[]).map(a=>a.name).join(', '),album:(s.al||s.album||{}).name||'',ms:+s.dt||+s.duration||0,
    url:'https://music.163.com/song?id='+s.id})).filter(c=>/\d$/.test(c.url));
   if(platform==='qq')return (d.data&&d.data.song&&d.data.song.itemlist||[]).filter(s=>/^[0-9A-Za-z]+$/.test(String(s.mid||'')))
    .map(s=>({title:s.name,artist:s.singer||'',album:'',ms:0,url:'https://y.qq.com/n/ryqq_v2/songDetail/'+s.mid}));
   if(platform==='apple')return (d.results||[]).filter(s=>s.trackId).map(s=>({title:s.trackName,artist:s.artistName,
    album:s.collectionName||'',ms:+s.trackTimeMillis||0,
    url:'https://music.apple.com/'+(STORE[language]||'us')+'/song/'+s.trackId}));
   if(platform==='youtube')return ytmItems(d).map(ytmCandidate).filter(Boolean);
  }catch(e){}
  return [];
 }
 // found: {platform: [candidates]} -> {platform, url, score} | null.
 // mode 'auto' takes the best score over all sources (ties: order(language)); a platform name
 // takes that source only.
 function best(track,found,mode,language){
  // mode: a list of sources in priority order, 'auto' (the language's order) or one source.
  const list=Array.isArray(mode)?mode:mode==='auto'||!PLATFORMS.includes(mode)?order(language):[mode];
  for(const p of list){
   let pick=null;
   for(const c of found[p]||[]){
    const s=score(track,c);
    if(s>=MIN_SCORE&&(!pick||s>pick.score))pick={platform:p,url:c.url,score:s};
   }
   if(pick)return pick; // Round 34: priority first, then the best match within that source
  }
  return null;
 }
 // Asks the sources with fetchText(url, headers, body) -> Promise<string>; resolves to best(),
 // a search link ({platform, url, score: 0, search: true}) for Spotify / Amazon, or null.
 // mode: prefs() list, or a stored value (string). Only the ticked searched sources above the first
 // ticked search link are asked.
 function lookup(track,mode,language,fetchText){
  const list=(Array.isArray(mode)?mode:prefs(mode,language)).filter(x=>x.on).map(x=>x.platform);
  const cut=list.findIndex(p=>SEARCH_ONLY.includes(p));
  const asked=(cut<0?list:list.slice(0,cut)).filter(p=>PLATFORMS.includes(p));
  const req=asked.length?requests(track,language):null;
  return Promise.all(asked.map(p=>Promise.resolve().then(()=>fetchText(req[p].url,req[p].headers,req[p].body))
   .then(t=>[p,parse(p,t,language)],e=>{console.log('Hariiro share link ('+p+'): '+String(e));return [p,[]];})))
   .then(pairs=>{
    const found=Object.fromEntries(pairs);
    for(const p of list){
     if(SEARCH_ONLY.includes(p))return {platform:p,url:searchLink(p,track,language),score:0,search:true};
     const pick=best(track,found,[p],language);
     if(pick)return pick;
    }
    return null;
   });
 }
 // Shown in the picture: no scheme, search words readable.
 function display(url){
  let t=String(url||'').replace(/^https?:\/\//,'');
  try{t=decodeURIComponent(t);}catch(e){}
  return t;
 }
 return Object.freeze({PLATFORMS,SEARCH_ONLY,ALL,MIN_SCORE,order,defaults,prefs,serialize,norm,loose,artists,hanVariant,score,requests,searchLink,parse,best,lookup,display});
})();
