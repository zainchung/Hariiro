# Hariiro

[English](README.md) | [简体中文](README.zh-CN.md) | 日本語

foobar2000 用のガラス風スキンです。ジャケット、同期歌詞、再生キュー、ミニプレーヤーを備えています。

![Hariiro のデモ：複数選択、ドラッグ＆ドロップ、アクセントカラー、ミニプレーヤー](docs/guide/hariiro-demo.gif)

**[Hariiro.zip をダウンロード](https://github.com/zainchung/Hariiro/releases/latest)** · [ガイド（英語）](docs/GUIDE.md) · [操作説明](docs/USER_README.ja.txt) · [不具合の報告](https://github.com/zainchung/Hariiro/issues)

Windows と [foobar2000](https://www.foobar2000.org/) v2（64 ビット）が必要です。**通常版でもポータブル版でも**使えます。

## インストール

1. **foobar2000 を起動**し、開いたままにします。インストーラーが見つけられるようにするためです。複数ある場合は、使うものだけを開いてください。foobar2000 がまだない場合は、この手順は不要です。インストーラーが公式サイトからダウンロードできます。
2. **`Hariiro.zip` をダウンロード**してすべて展開し、**`Install-Hariiro.cmd`** をダブルクリックします。**Web UI**（おすすめ）、**クラシックスキン**、または両方にチェックを入れ、**インストール**をクリックします。必要なコンポーネントはすべて追加されます。
3. foobar2000 が再び起動したら、**Hariiro を選びます**：
   - **Web UI**：「New user interface module(s) found」で **Web UI (JS Panel)** を選び、OK をクリックします。設定画面が開いた場合は、「User interface module」で選びます。
   - **クラシックスキン**：同じ画面で **Panels UI (reborn)** を選びます。Panels UI のレイアウトウィザードが開くので、**閉じる**をクリックしてから、メニューの **View → Panels UI → スキン（Skins）→ Hariiro** を選びます。

Windows に 2 つのメッセージが表示されることがあります。

- インストーラーをダブルクリックしたときの**発行元不明**の警告：デジタル署名がないためです。 [Releases](https://github.com/zainchung/Hariiro/releases) ページからダウンロードしたファイルであることを確認して、**実行**をクリックします。
- foobar2000 の初回起動時の**ネットワークへのアクセス許可**の確認：Hariiro ではなく、foobar2000 に付属する UPnP 出力機能によるものです。ネットワーク再生機器を使わない場合は、**キャンセル**をクリックしてかまいません。

すでに foobar2000 をお使いの場合は、先に profile フォルダーをバックアップしてください。

更新するときは、新しいバージョンのインストーラーを実行します。インストール済みの画面には最初からチェックが入っています。設定とプレイリストは残ります。

### Web UI とクラシックスキンの違い

見た目は同じで、プレイリストとお気に入りは共通です。両方入れておけば、いつでも切り替えられます：File → Preferences → Display → User interface module。

| | Web UI | クラシックスキン |
|---|---|---|
| CPU 使用率と長いリスト | 低く、スクロールもなめらか | 高め |
| メモリ | 多め。長時間の再生でさらに増加 | 少なめ |
| 曲をほかのプログラムへドラッグ | できません | できます |
| Microsoft WebView2 Runtime | 必要（Windows 11 には標準で付属） | 不要 |

## できること

- アルバムごとにまとまった、ジャケット付きの**プレイリスト**
- 曲リスト、プレイリスト、キューの間の**ドラッグ＆ドロップ**。エクスプローラーからも直接追加できます
- **ショートカットキーと複数選択**。削除は Ctrl+Z で元に戻せます
- 音楽に合わせて動く**歌詞**。ファイルやタグから読み込み、なければオンラインで探します
- ワンクリックで切り替わる**ミニプレーヤー**
- **自分好みの見た目**：アクセントカラー 6 色、ライトとダーク。壁紙、カラー、アイコンも追加できます
- 再生中の曲を画像で**共有**。必要ならストリーミングのリンクも付けられます
- **9 言語**：English、Español、Português、Français、Deutsch、Русский、简体中文、繁體中文、日本語

![明るい壁紙とブルーの Hariiro](docs/preview/hariiro-light-sakura.png)
![ミニプレーヤー、ライトとダーク](docs/preview/hariiro-mini-player.png)

各パネルとショートカットの使い方は[操作説明](docs/USER_README.ja.txt)、見た目の変え方は[ガイド（英語）](docs/GUIDE.md#change-the-look)をご覧ください。

## よくある質問

**ポータブル版の foobar2000 でも使えますか？**
はい。インストーラーを実行する前に、お使いのポータブル版を開いておいてください。ファイルはすべてその `profile` フォルダーに入ります。

**Hariiro が入った状態の foobar2000 はありますか？**
ありません。foobar2000 のライセンスで再配布が認められているのは、元のインストーラーだけです。

**プレイリストや設定は変わりますか？**
インストーラーはプレイリストを変更しません。書き込む設定は歌詞コンポーネントのものだけで、すでにご自分の設定がある場合は、置き換える前に確認します。Hariiro は Favorites など、いくつかのプレイリストを追加します。プレイリストから曲を削除しても、音楽ファイルは消えません。

**歌詞が表示されないのはなぜですか？**
歌詞がない曲は、一緒にインストールされる OpenLyrics がオンラインで探して保存します。見つからない曲もあるので、そのときは：
1. 空の歌詞パネルにある **OpenLyrics** または **ESLyric** をクリックして、手動で検索します。歌詞は保存されると Hariiro に表示されます。
2. 歌詞が別のフォルダーにある場合は、空の歌詞パネルを右クリックして **歌詞フォルダーを指定** を選びます。
3. OpenLyrics や ESLyric の設定をそのまま残した場合は、[おすすめの設定](docs/LYRIC_SETTINGS.txt)と比べてみてください。

**オンラインに何か送信しますか？**
歌詞を探すとき、OpenLyrics がアーティスト、アルバム、曲名を QQ Music と NetEase に送信します。不要な場合は、File → Preferences → Tools → OpenLyrics → Searching で自動検索のチェックを外してください。ストリーミングのリンクは、必要なときだけ検索します。

**パネルは動かせますか？**
いいえ、レイアウトは固定です。カラー、壁紙、アイコンは変えられます。

**切り替えた画面にメニューがなく、戻せないときは？**
Hariiro のインストーラーを実行し、左下の**foobar2000 の画面を切り替える**をクリックします。foobar2000 の設定が開くので、User interface module で画面を選んで OK をクリックします。

**元の画面に戻すには？**
File → Preferences → Display → User interface module で元の画面を選びます。その後、foobar2000 の profile にある `webview-ui\hariiro`（Web UI）または `foo_ui_panels-skins\Hariiro`（クラシックスキン）フォルダーを削除できます。クラシックスキンだけの場合は `webview-ui\zz-hariiro-switch` もあります。Web UI を入れずに「Web UI (JS Panel)」を選んだときだけ表示される予備のページで、画面を切り替えるボタンがあります。これも削除できます。

ほかの質問は [Discussions](https://github.com/zainchung/Hariiro/discussions) へどうぞ。

## 開発者向け

確認済みのバージョン、既知の制限、インストーラーが変更するもの、コードの構成、ZIP の作り方：**[docs/DEVELOPMENT.md](docs/DEVELOPMENT.md)**（英語）。

## 支援とライセンス

Hariiro は [MIT ライセンス](LICENSE)の無料オープンソースソフトウェアです。気に入っていただけたら、[GitHub Sponsors](https://github.com/sponsors/zainchung) から支援していただけます。支援は任意です。いつもありがとうございます。

同梱コンポーネント：Santiago Rodriguez の Panels UI (reborn) 1.36.2 と foo_js_panel 1.21.0、Jacques Heunis の OpenLyrics 1.14。それぞれの [MIT ライセンス](third_party/THIRD-PARTY-NOTICES.txt)に従っています。
