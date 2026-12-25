// A way back to another interface when there is no Hariiro page to offer it: JS Panel's Web UI has no menu bar, and
// foobar2000 opens Preferences only from a menu. A plain script without the page's modules, so it also works when they
// do not load. <script data-now> (the installer's switch page, for people who chose "Web UI (JS Panel)" without
// having installed the Hariiro page): at once. In the page: when a script fails, or it is not ready after 20 s.
(function () {
  var now = document.currentScript && document.currentScript.hasAttribute('data-now'), box = null;
  var l = String(navigator.language || 'en').toLowerCase();
  var T = l.indexOf('zh') === 0 ? {
    title: now ? '这里还没有安装 Hariiro 的 Web UI' : 'Hariiro 没有正常打开',
    text: '点下面的按钮打开 foobar2000 的设置，在 Display 页的 “User interface module” 里选择要用的界面，例如 “Panels UI (reborn)”，然后点 OK。',
    more: now ? '想使用 Web UI，请重新运行 Hariiro 的安装程序并勾选它。' : '重新运行 Hariiro 的安装程序，可以修复 Web UI。',
    go: '打开 foobar2000 的设置', failed: '打不开设置。请按 Win+R，输入下面这行并回车（按实际位置修改路径）：'
  } : l.indexOf('ja') === 0 ? {
    title: now ? 'Hariiro の Web UI はまだインストールされていません' : 'Hariiro を正しく開けませんでした',
    text: '下のボタンで foobar2000 の設定を開き、Display ページの「User interface module」で使う画面（例：「Panels UI (reborn)」）を選んで OK をクリックしてください。',
    more: now ? 'Web UI を使うには、Hariiro のインストーラーをもう一度実行して選んでください。' : 'Hariiro のインストーラーをもう一度実行すると、Web UI を修復できます。',
    go: 'foobar2000 の設定を開く', failed: '設定を開けません。Win+R を押し、次の行を入力して Enter を押してください（場所は環境に合わせて変更）：'
  } : {
    title: now ? 'The Web UI of Hariiro is not installed here' : 'Hariiro did not open properly',
    text: 'Open the Preferences of foobar2000 with the button below, choose the interface you want at "User interface module" on the Display page, for example "Panels UI (reborn)", and click OK.',
    more: now ? 'To use the Web UI, run the Hariiro installer again and tick it.' : 'Running the Hariiro installer again repairs the Web UI.',
    go: 'Open the Preferences of foobar2000', failed: 'Preferences did not open. Press Win+R, type this line and press Enter (change the folder to yours):'
  };
  function el(tag, text, parent) { var e = document.createElement(tag); e.textContent = text; parent.appendChild(e); return e; }
  function show() {
    if (box || (!now && document.body.dataset.ready)) return;
    box = document.createElement('main');
    box.id = 'rescue';
    box.setAttribute('role', now ? 'main' : 'alertdialog');
    box.setAttribute('aria-labelledby', 'rescue-title');
    box.style.cssText = 'position:fixed;inset:0;z-index:9999;overflow:auto;box-sizing:border-box;padding:48px;background:#202020;color:#fff;font:15px/1.6 "Segoe UI Variable Text","Segoe UI",system-ui,sans-serif';
    var h = el('h1', T.title, box); h.id = 'rescue-title'; h.style.cssText = 'font-size:26px;line-height:1.3;margin:0 0 12px';
    [T.text, T.more].forEach(function (s) { el('p', s, box).style.cssText = 'max-width:640px;margin:0 0 12px'; });
    var b = el('button', T.go, box);
    b.type = 'button';
    b.style.cssText = 'font:inherit;padding:8px 20px;margin-top:8px;border:1px solid #4cc2ff;border-radius:4px;background:#4cc2ff;color:#000;outline-offset:3px';
    var said = el('p', '', box); said.setAttribute('role', 'status'); said.style.cssText = 'max-width:640px;white-space:pre-wrap;user-select:text';
    b.onclick = function () {
      Promise.resolve().then(function () { return window.fb2k.invoke('misc.showPreferences', {}); })
        .then(function (r) { if (r && r.success === false) throw r; })
        .catch(function () { said.textContent = T.failed + '\n"C:\\Program Files\\foobar2000\\foobar2000.exe" /command:Preferences'; });
    };
    document.body.appendChild(box);
    b.focus();
    if (!now) var wait = setInterval(function () { if (document.body.dataset.ready) { clearInterval(wait); box.remove(); } }, 500); // only slow
  }
  if (now) { document.documentElement.lang = l; document.title = T.title; addEventListener('DOMContentLoaded', show); return; }
  addEventListener('error', function (e) { if (e.target && e.target.tagName === 'SCRIPT') setTimeout(show, 0); else if (!e.target || e.target === window) setTimeout(show, 3000); }, true);
  addEventListener('unhandledrejection', function () { setTimeout(show, 20000); });
  setTimeout(show, 20000);
})();
