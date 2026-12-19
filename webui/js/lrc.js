// Lyrics without the page: reading LRC, where ESLyric and the skin look for files, timing of the current
// line. parseLrc and the file rules follow js/hariiro_lyrics.js (tests/test_webui_lyrics.mjs compares them).
const NEAR_DUP_SECONDS = 3.0;
const norm = s => String(s === null || s === undefined ? '' : s);

function lrcSeconds(tag, offset) {
  const frac = tag[3] ? Number(tag[3]) / Math.pow(10, tag[3].length) : 0;
  return Math.max(0, Number(tag[1]) * 60 + Number(tag[2]) + frac + offset);
}

export function parseLrc(src) {
  const raw = norm(src).replace(/^﻿/, '').replace(/\r\n?/g, '\n');
  const input = raw.split('\n').slice(0, 4000);
  const offsetMatch = raw.match(/^\[offset:([+-]?\d+)\]/im);
  const offset = offsetMatch ? Math.max(-30000, Math.min(30000, Number(offsetMatch[1]))) / 1000 : 0;
  const timed = [], plain = [];
  const tagRe = /\[(\d{1,3}):(\d{1,2})(?:[.:](\d{1,3}))?\]/g;
  for (const sourceLine of input) {
    const timeTags = [...sourceLine.matchAll(tagRe)];
    const body = sourceLine.replace(tagRe, '');
    const enhancedTag = /<(\d{1,3}):(\d{1,2})(?:[.:](\d{1,3}))?>/g;
    const stripped = body.replace(enhancedTag, '').trim();
    const pieces = [];
    // [mm:ss.xx] line stamps; <mm:ss.xx> word stamps are absolute times, not durations.
    const firstTime = timeTags.length ? lrcSeconds(timeTags[0], offset) : 0;
    let cursor = 0, previous = null;
    for (const m of body.matchAll(enhancedTag)) {
      const before = body.slice(cursor, m.index);
      if (previous) previous.text += before;
      else if (before.trim()) pieces.push({ time: firstTime, text: before });
      previous = { time: lrcSeconds(m, offset), text: '' };
      pieces.push(previous);
      cursor = m.index + m[0].length;
    }
    if (previous) previous.text += body.slice(cursor);
    const karaoke = pieces.filter(v => v.text.length && Number.isFinite(v.time));
    if (!stripped || /^\[(ar|al|ti|by|offset|length|re|ve):/i.test(stripped)) continue;
    if (timeTags.length) {
      for (const m of timeTags) {
        const sec = lrcSeconds(m, offset);
        if (Number.isFinite(sec)) timed.push({ time: sec, text: stripped, karaoke: karaoke.length > 0 ? karaoke.map(v => ({ ...v })) : null });
      }
    } else if (!/^\[[^\]]+\]$/.test(stripped)) {
      plain.push(stripped);
    }
  }
  if (timed.length) {
    timed.sort((a, b) => a.time - b.time);
    const lines = [];
    let lastKey = null, lastRawTime = -Infinity;
    for (const cue of timed) {
      // Repeats of the same text within a few seconds are one line (word-by-word re-emissions).
      const key = cue.text.normalize('NFKC').replace(/[\s​-‍﻿]/g, '');
      const duplicate = key && key === lastKey && cue.time >= lastRawTime && cue.time - lastRawTime <= NEAR_DUP_SECONDS;
      if (!duplicate) lines.push(cue);
      lastKey = key;
      lastRawTime = cue.time;
    }
    return { kind: 'synced', lines: lines.slice(0, 3000), rawCount: timed.length };
  }
  if (plain.length) return { kind: 'plain', lines: plain.slice(0, 3000) };
  return { kind: 'empty', lines: [] };
}

export function currentIndex(lines, t) {
  let lo = 0, hi = lines.length - 1, found = -1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (lines[mid].time <= t + 0.025) { found = mid; lo = mid + 1; } else hi = mid - 1;
  }
  return found;
}

// Glyphs of the current line with the time each is sung, as the skin colours them.
export function lineGlyphs(lines, index, length, singSeconds) {
  const cue = lines[index], next = lines[index + 1];
  const parts = cue.karaoke || [], out = [];
  if (parts.length) {
    for (let i = 0; i < parts.length; i++) {
      const chars = Array.from(parts[i].text), at = parts[i].time;
      const after = i + 1 < parts.length ? parts[i + 1].time
        : next && Number.isFinite(next.time) ? next.time : at + Math.max(0.8, chars.length * 0.22);
      const end = Math.max(at + 0.05, Math.min(at + Math.max(0.8, chars.length * 0.32), after));
      chars.forEach((c, k) => out.push({ char: c, at: at + (end - at) * k / chars.length, end: at + (end - at) * (k + 1) / chars.length }));
    }
    return out;
  }
  // Line stamps only: an estimate over the time the line takes to sing, never past the next line.
  const lineEnd = next && Number.isFinite(next.time) ? next.time : Math.max(cue.time + 3, length || cue.time + 6);
  const finish = Math.min(lineEnd, cue.time + singSeconds(cue.text)), d = Math.max(0.1, finish - cue.time);
  const chars = Array.from(cue.text);
  // The skin colours round(fraction * n) glyphs, all of them from 95 %.
  return chars.map((c, k) => { const end = cue.time + d * Math.min(0.95, (k + 0.5) / chars.length); return { char: c, at: end, end }; });
}

// ESLyric's %fb2k_profile_path% (marked by `mark` before evaluating) ends with a backslash, as fb.ProfilePath does.
export const profileFolder = (dir, mark) => norm(dir).split(mark).join('%profile%\\').replace(/^%profile%\\[\\/]+/, '%profile%\\');

export const safeFileName = s => norm(s).replace(/[<>:"/\\|?*\x00-\x1f]/g, '_').replace(/[. ]+$/g, '').replace(/\s+/g, ' ').trim().slice(0, 160);
const ABSOLUTE = /^(?:[A-Za-z]:[\\/]|\\\\)/;

const isFolder = d => ABSOLUTE.test(d) || /^%profile%[\\/]/i.test(d), trimDir = d => norm(d).trim().replace(/[\\/]+$/, '');
// Every name ESLyric can be set to save under.
const allNames = (f, tools) => tools.fileNames({ artist: safeFileName(f.artist), albumArtist: safeFileName(f.albumArtist), album: safeFileName(f.album),
  title: safeFileName(f.title), track: safeFileName(f.track), stem: safeFileName(norm(f.path).split(/[\\/]/).pop().replace(/\.[^.]+$/, '')) });
// When those below are missing: the chosen folder, ESLyric's and the profile's lyrics folder, under every name.
// Together these are the places of the skin's "Read lyrics" choices.
export function wideLyricFiles(f, folders, tools) {
  if (!ABSOLUTE.test(norm(f.path))) return [];
  const names = allNames(f, tools), dirs = [...new Set([...folders, f.eslDir, '%profile%\\lyrics'].map(trimDir).filter(isFolder))];
  return [...new Set(dirs.flatMap(d => names.flatMap(n => [d + '\\' + n + '.lrc', d + '\\' + n + '.txt'])))];
}

// Files to try, in the skin's order for its default mode "Follow ESLyric settings", plus OpenLyrics' default file.
// f: { path, title, artist, albumArtist, album, track, eslDir, eslName } (eslDir/eslName: ESLyric's
// save location and file name, already evaluated for the track); tools: HariiroLyricTools.
export function lyricFiles(f, tools) {
  const p = norm(f.path);
  if (!ABSOLUTE.test(p)) return [];
  const sep = Math.max(p.lastIndexOf('\\'), p.lastIndexOf('/')), dot = p.lastIndexOf('.');
  const stem = dot > sep ? p.slice(0, dot) : p, folder = p.slice(0, sep + 1);
  const own = [];
  // Each name as the tags give it, spaces at its ends (also full-width ones) included, then without them.
  const add = (folder, names) => { for (const n of new Set(names)) if (n) own.push(folder + '\\' + n + '.lrc', folder + '\\' + n + '.txt'); };
  const dir = trimDir(f.eslDir), parts = norm(f.eslName).split('\\');
  if (isFolder(dir) && norm(f.eslName).trim()) {
    add(dir, [parts.map(v => v.replace(/[<>:"/|?*\x00-\x1f]/g, '_')), parts.map(safeFileName)].map(v => v.filter(Boolean).join('\\')));
  }
  const eslyric = new Set(own).size;
  // OpenLyrics' default save location: %profile%\lyrics\$replace([%artist% - ][%title%],/,-,\,-,<,-,>,-,:,-,",-,|,-,?,-,*,-)
  if (norm(f.title).trim()) {
    add('%profile%\\lyrics', [v => v, v => v.trim()].map(fit => ((norm(f.artist).trim() ? fit(norm(f.artist)) + ' - ' : '') + fit(norm(f.title)))
      .replace(/[/\\<>:"|?*]/g, '-').replace(/[\x00-\x1f]/g, '_')));
  }
  const sidecars = [stem + '.lrc', stem + '.txt', p + '.lrc', folder + 'lyrics.lrc', folder + 'lyrics.txt'];
  const more = allNames(f, tools).flatMap(n => [folder + n + '.lrc', folder + n + '.txt']);
  const files = [...new Set([...own, ...sidecars, ...more])].slice(0, 200);
  files.eslyric = eslyric; // of them ESLyric's
  files.own = new Set(own).size; // the files ESLyric and OpenLyrics write come first
  return files;
}

// Existing files, newest first; the given order breaks ties.
export const newestFirst = found => found.map((f, i) => ({ ...f, i })).filter(f => f.time !== null)
  .sort((a, b) => b.time - a.time || a.i - b.i).map(f => f.path);
