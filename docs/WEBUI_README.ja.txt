Hariiro Web UI — バージョン 1.0.6（2026-12-25）

foobar2000 のウィンドウ全体に表示する Web ページ版の Hariiro です。JS Panel の
「Web UI (JS Panel)」で動作します。ZIP にはクラシック版の Hariiro（Panels UI
スキン）も入っていて、インストーラーで片方または両方を選べます。クラシック版の説明は
Hariiro-README.ja.txt にあります。

Web UI をおすすめする理由（同じ PC、歌詞とスペクトラムを表示して再生中）
+ CPU：1 コアの約 10 %。クラシックは 27 %
+ 長いリストの高速スクロール：毎秒 144 フレーム。クラシックは約 28
次の場合はクラシックをお使いください
- メモリを抑えたい：クラシック 106 MB、Web UI 140 MB（3 時間の連続再生で 230 MB までゆっくり増加）
- リストの曲をほかのプログラムへドラッグしたい
- Windows 10 に WebView2 Runtime がない

必要なもの
- foobar2000 v2 64 ビット版（2.26.3 と 2.26.5 で確認）：https://www.foobar2000.org/
  ない場合は、インストーラーが公式サイトからダウンロードできます。
- Windows 11、または Microsoft WebView2 Runtime のある Windows 10（通常は導入済み）
- ZIP に同梱（なければ自動で導入）：JS Panel 1.21.0、OpenLyrics 1.14（どちらも MIT ライセンス）
- 任意：ESLyric（デスクトップ歌詞）。ダウンロードするかどうかをインストーラーが確認します。

インストール
1. すでに foobar2000 を使っている場合は、先に profile フォルダーをバックアップしてください。
2. ZIP をすべて展開し、Install-Hariiro.cmd をダブルクリックします。Web UI に
   チェックを入れて（クラシックスキンと両方でも可）「インストール」をクリックします。
   起動中の foobar2000 は終了します。
3. 起動した foobar2000 の「New user interface module(s) found」で「Web UI (JS Panel)」を選び、OK。
   表示されない場合：File > Preferences > Display > User interface module > Web UI (JS Panel)。
   別の Web テンプレートが開いた場合：View > JS Panel > Web UI template... で「hariiro」を選びます。

クラシック版からの移行：上の質問の代わりに Preferences > Display が開きます。「User interface module」で
Web UI (JS Panel) を選び、OK をクリックして再起動してください。クラシック版は残ります。
プレイリストとお気に入りは共通で、色や壁紙などの
外観は ☰ メニューで選び直します。

元の画面に戻すには：File > Preferences > Display > User interface module で元のものを選びます。
今の画面にメニューがなく戻せないとき：インストーラーを実行し、左下の「foobar2000 の画面を切り替える」を
クリックします。Hariiro Web UI を削除するには、さらに <profile>\webview-ui\hariiro を削除します。
（<profile>：foobar2000.exe の隣の profile フォルダー、または %APPDATA%\foobar2000-v2）

歌詞
- 曲が始まったとき、タグ、曲のフォルダー、<profile>\lyrics のどこにも歌詞がなければ、OpenLyrics が
  オンライン（QQ Music、NetEase）で検索し、同期歌詞を <profile>\lyrics に保存します。検索のために
  アーティスト、アルバム、曲名がこれらのサービスに送信されます。無効にするには：Preferences > Tools >
  OpenLyrics > Searching の「Automatically search remote sources...」のチェックを外します。
- ESLyric は保存済みの歌詞を読み、デスクトップ歌詞を表示するだけです。ESLyric 自身のオンライン検索は
  無効になっています。Preferences > Tools > ESLyric > Lyric Options > Lyric Sources で有効にできます。
- 最初からオンライン検索をしない場合：インストール時に「歌詞を自動でオンライン検索」のチェックを外します。
- すでに OpenLyrics や ESLyric を使っている場合、設定はそのまま残ります。「おすすめの歌詞設定に変更」に
  チェックを入れたときだけ、フォントや色も含めてすべて置き換わります（古いファイルは残ります）。必要な項目だけ
  変えたいときは、Hariiro-lyric-settings.txt（ZIP と <profile>\webview-ui\hariiro の中）をご覧ください。

既知の制限
- リストの曲をほかのプログラムへドラッグすることはできません。
- 曲名に ? : / などの記号があると、歌詞が ESLyric のデスクトップ歌詞に反映されないことがあります。
- Windows 11、表示スケール 150 % でのみ確認しています。

不具合の報告（foobar2000 と JS Panel のバージョンを添えてください）：
https://github.com/zainchung/Hariiro/issues

ライセンス：MIT（LICENSE を参照）。Copyright (c) 2026 zainchung.
