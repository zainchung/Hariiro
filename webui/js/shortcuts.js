// The keys assigned in foobar2000 (Preferences > Keyboard Shortcuts). They do not reach a Web UI page and the host does not
// tell them, but foobar2000 2.x writes them to config.sqlite on Apply: table configBlobs, row core.keyboardShortcuts,
// 40 bytes each: key | modifiers << 8, command GUID, sub GUID, kind (0 main menu, 1 selection, 2 playlist, 3 now playing).
const NAME = 'core.keyboardShortcuts', NONE = '{00000000-0000-0000-0000-000000000000}';

// The first row of `table` whose first column is `name`: its second column as bytes. Read-only, just what this needs of SQLite.
function rowOf(b, table, name) {
  const text = new TextDecoder();
  if (b.length < 512 || text.decode(b.subarray(0, 15)) !== 'SQLite format 3') return null;
  const u16 = p => (b[p] << 8) | b[p + 1], u32 = p => u16(p) * 65536 + u16(p + 2);
  const size = u16(16) === 1 ? 65536 : u16(16), usable = size - b[20];
  const varint = p => {
    let v = 0;
    for (let i = 0; i < 8; i++) { v = v * 128 + (b[p + i] & 127); if (b[p + i] < 128) return [v, p + i + 1]; }
    return [v * 256 + b[p + 8], p + 9];
  };
  const payload = p => {
    const [length, q] = varint(p), at = varint(q)[1], min = Math.floor((usable - 12) * 32 / 255) - 23;
    const k = min + (length - min) % (usable - 4), local = length <= usable - 35 ? length : k <= usable - 35 ? k : min;
    const out = new Uint8Array(length);
    out.set(b.subarray(at, at + local));
    for (let n = local, page = local < length ? u32(at + local) : 0; page && n < length; n += usable - 4) {
      const from = (page - 1) * size;
      out.set(b.subarray(from + 4, from + 4 + Math.min(usable - 4, length - n)), n);
      page = u32(from);
    }
    return out;
  };
  const columns = row => {
    const read = p => { let v = 0; for (;; p++) { v = v * 128 + (row[p] & 127); if (row[p] < 128) return [v, p + 1]; } };
    const out = [];
    let [end, p] = read(0), at = end;
    while (p < end) {
      let type;
      [type, p] = read(p);
      const n = type >= 12 ? (type - 12) >> 1 : [0, 1, 2, 3, 4, 6, 8, 8, 0, 0, 0, 0][type];
      out.push(row.subarray(at, at += n));
    }
    return out;
  };
  const rows = function* (page, depth = 0) {
    const from = (page - 1) * size, h = from + (page === 1 ? 100 : 0), inner = b[h] === 5;
    if ((!inner && b[h] !== 13) || depth > 20) return;
    for (let i = 0; i < u16(h + 3); i++) {
      const cell = from + u16(h + (inner ? 12 : 8) + 2 * i);
      if (inner) yield* rows(u32(cell), depth + 1); else yield columns(payload(cell));
    }
    if (inner) yield* rows(u32(h + 8), depth + 1);
  };
  for (const [type, , of, root] of rows(1)) {
    if (text.decode(type) !== 'table' || text.decode(of) !== table) continue;
    for (const [key, value] of rows(root.reduce((v, x) => v * 256 + x, 0))) if (text.decode(key) === name) return value;
  }
  return null;
}

const guid = b => {
  const h = [...b].map(x => x.toString(16).padStart(2, '0'));
  return `{${[[3, 2, 1, 0], [5, 4], [7, 6], [8, 9], [10, 11, 12, 13, 14, 15]].map(g => g.map(i => h[i]).join('')).join('-')}}`.toUpperCase();
};

// null: never changed, foobar2000's defaults hold.
export function parseShortcuts(bytes) {
  const v = rowOf(bytes, 'configBlobs', NAME);
  if (!v) return null;
  const out = [];
  for (let i = 0; i + 40 <= v.length; i += 40) {
    const sub = guid(v.subarray(i + 20, i + 36));
    out.push({ key: v[i], mods: v[i + 1], guid: guid(v.subarray(i + 4, i + 20)), sub: sub === NONE ? '' : sub, kind: v[i + 36] });
  }
  return out;
}

// JS Panel's context menu tells no GUIDs, so foobar2000's own right-click commands are known by their place in it.
// [GUID, sub GUID, path], read from a config.sqlite written by foobar2000 2.26 (docs/ROUND55_REVIEW.md).
const ASK = '{7C8B4405-DC8C-4899-B0AF-AC544CE0D552}'; // "...": asks where to, not a saved preset
export const CONTEXT = [
  ['{6A8212B3-203A-4B4F-A634-BE095F6095CE}', '', 'Add to playback queue'],
  ['{BA558EDB-87DC-4B19-99A5-898C157285BD}', '', 'Remove from playback queue'],
  ['{EFC1E9C8-EEEF-427A-8F42-E5781605846D}', '', 'Open containing folder'],
  ['{6F441057-1D18-4A58-9AC4-8F409CDA7DFD}', '', 'Properties'],
  ['{156F58DE-7549-4361-AE07-A7A0E6BC959B}', ASK, 'File Operations/Copy to...'],
  ['{EAEE8861-F715-4109-B4C9-F240E259EB20}', ASK, 'File Operations/Move to...'],
  ['{C8F2D191-95CD-4355-BAF3-9F0FCAA704EF}', ASK, 'File Operations/Rename to...'],
  ['{8F8DB4F1-D687-47AE-9905-9D26E22B2A1F}', '', 'File Operations/Delete file'],
  ['{69EAA594-13D9-4237-9BD7-11A39FDD1454}', '', 'Utilities/Save as playlist...'],
  ['{487DAED1-02FB-4336-A813-5E90317AB041}', '', 'ReplayGain/Scan per-file track gain'],
  ['{4EDDB3D4-9D77-4F08-A26A-3B0EF88B747D}', '', 'ReplayGain/Scan as a single album'],
  ['{6A2DBA02-260C-436F-8F41-0190A4298266}', '', 'ReplayGain/Scan as albums (by tags)'],
  ['{265AA153-26A8-494A-B743-F4647EB99ECF}', '', 'Tagging/Remove all pictures'],
];
// Alt+Enter, foobar2000's default, until any key was changed.
export const CONTEXT_DEFAULTS = [{ key: 13, mods: 4, guid: '{6F441057-1D18-4A58-9AC4-8F409CDA7DFD}', sub: '', kind: 1 }];
// Whether a menu item is the command of an assigned key.
export function isCommand(s) {
  const path = s.kind ? CONTEXT.find(c => c[0] === s.guid && c[1] === s.sub)?.[2] : '';
  return n => (n.guid ? n.guid.toUpperCase() === s.guid && (!s.sub || (n.subGuid || '').toUpperCase() === s.sub) : !!path && n.path === path);
}

export const fromBase64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
export const shortcutFor = (list, e) => (list || []).find(s => s.key === e.keyCode && s.mods === (e.shiftKey ? 1 : 0) + (e.ctrlKey ? 2 : 0) + (e.altKey ? 4 : 0)) || null;
// While typing only keys that write or edit nothing: F keys, and Ctrl / Alt without the editing ones.
export const whileTyping = e => (e.keyCode >= 0x70 && e.keyCode <= 0x87) || ((e.ctrlKey !== e.altKey) && !(e.ctrlKey && /^(Key[ACVXYZ]|Arrow.*|Home|End|Backspace|Delete)$/.test(e.code)));
