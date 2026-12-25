// foobar2000's own menus as items of the page's menu (js/menu.js): { label, checked, disabled, run, items, sep }.
// The main menu as the skin's ☰ shows it (js/hariiro_top_chrome.js appendMainMenus: File ... Help,
// level by level); the track menu as fb.CreateContextMenuManager builds it (js/hariiro_glass_playlist.js).

// Separators never lead, trail or come twice; empty submenus go.
function tidy(items) {
  const out = [];
  for (const i of items) {
    if (i.sep) { if (out.length && !out.at(-1).sep) out.push(i); } else if (!i.items || i.items.length) out.push(i);
  }
  while (out.at(-1)?.sep) out.pop();
  return out;
}

function convert(nodes, command) {
  return tidy((nodes || []).filter(n => !n.hidden).map(n => {
    if (n.type === 'separator') return { sep: true };
    const base = { label: n.label || n.displayLabel || '', checked: !!n.checked, disabled: n.enabled === false };
    if (n.type === 'submenu' || n.children) return { ...base, items: convert(n.children, command) };
    return { ...base, id: n.commandId, run: () => command(n) };
  }));
}

// run gets what menu.runMainMenuCommand needs: the command's GUID (and sub GUID for dynamic entries),
// or its path when it has no stable GUID.
export const mainMenuItems = (tree, run) => convert(tree, n => run(n.guid
  ? (n.subGuid ? { command: n.guid, subGuid: n.subGuid } : { command: n.guid })
  : { command: n.path }, n.path));

// run gets the id for menu.runContextCommandById (with the same handles the menu was built for).
export const contextItems = (tree, run) => convert(tree, n => run(n.commandId));
