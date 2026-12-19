# Hariiro

[English](README.md) | [简体中文](README.zh-CN.md) | 日本語

**Panels UI (reborn)** と JS Panel で作った foobar2000 用の透明な「ガラス」スキンです。ジャケットと反射付きの
ガラスのプレイリスト、アーティスト / ライブラリ / プレイリストのナビゲーション、元に戻せる再生キュー、
ローカル歌詞（ESLyric が保存したファイルとタグ、曲ごとのずれ調整）、画像の再生コントロール、フォルダーで
追加できるアクセントカラー（`images/controls/`、6 色同梱）、壁紙の選択（`images/wallpapers/`）、
9 つの表示言語（English、Español、Português、简体中文、繁體中文、日本語、Français、Deutsch、Русский）。
新規インストールでは GLASS モードで起動します。

![Hariiro — 再生中（歌詞付き）](docs/preview/hariiro-glass-now-playing.png)
![Hariiro — 明るい壁紙でのライトな画面、ブルー](docs/preview/hariiro-light-sakura.png)
![Hariiro — ミニプレーヤー（ライト / ダーク）](docs/preview/hariiro-mini-player.png)

**新登場：Hariiro Web UI（ベータ版、おすすめ）。** 見た目はそのままで、CPU 使用率は約 3 分の 1、リストもなめらかです。
[1 つの ZIP に両方の画面](https://github.com/zainchung/Hariiro/releases/tag/webui-beta-1)が入っていて、インストール時に選べます。クラシックスキン、プレイリスト、お気に入りは残ります。

現在のバージョン：**1.0.4**（2026-12-15）：曲のリンクだけを共有、foobar2000 のメインメニューを階層表示、インストーラーで ESLyric を任意ダウンロード、歌詞フォルダーのポータブル表記、コンポーネントを更新。foobar2000 2.26.3、
foo_js_panel 1.17.3、Panels UI (reborn) 1.31.0 で確認しています。スクリーンショットは架空のサンプル
アルバムです。

## インストール

1. [foobar2000](https://www.foobar2000.org/) v2（64 ビット）をインストールして一度起動します。foobar2000 は
   同梱していません（ライセンス上、再配布できるのは改変していないインストーラーだけです）。
2. [最新の Release](https://github.com/zainchung/Hariiro/releases/latest) から `Hariiro.zip` をダウンロードして展開し、**`Install-Hariiro.cmd`** をダブルクリックします。
   foobar2000 を見つけ、終了する前に確認し、足りなければ `components\` から Panels UI (reborn) と JS Panel を
   追加し（インストール済みのものは置き換えません）、`Hariiro\` を `<profile>\foo_ui_panels-skins\Hariiro` に
   コピーして（既存のものは先にバックアップ）、foobar2000 を起動します。設定やプレイリストは変更しません。
3. 初回起動で 2 回クリック：「New user interface module(s) found」で **Panels UI (reborn)** を選び、
   メニューの **View → Panels UI → スキン（Skins）→ Hariiro** を選びます（Panels UI は最初に独自の
   レイアウトウィザードを開きます）。

手動インストール、元に戻す方法、言語の切り替え、すべての操作：[`docs/USER_README.ja.txt`](docs/USER_README.ja.txt)
（ZIP 内では `Hariiro-README.ja.txt`）。

## 主な機能

- **GLASS リスト**：アルバムごとの透明なプレイリスト。ジャケット、反射、お気に入りのハート付き。
- **ミニプレーヤー**：ジャケット、曲情報、再生操作、シークバーだけの小さなウィンドウ（☰ の右のボタン）。
- **サイドバー**：アーティストまたはプレイリスト。作成、名前変更、複製、削除、フォルダーの追加。Ctrl / Shift +
  クリックで複数選択し、Delete で削除。
- **ドラッグ＆ドロップ**：曲をプレイリストやキューへ。エクスプローラーからファイルやフォルダーを追加すると、
  並べ替えて重複をスキップします。
- **ライブラリ検索**、**お気に入り**、**再生キューパネル**（ドラッグで並べ替え、ゴミ箱で削除、クリア）。
- **歌詞**：同期歌詞と通常の歌詞、ドラッグで移動、曲ごとに 0.5 秒早く / 遅く、ESLyric のデスクトップ歌詞の
  オン / オフ。
- **元に戻す**：削除したプレイリスト、曲、キューの項目を 8 秒の通知または **Ctrl+Z** で復元。
- **アクセントカラー**と**壁紙**はフォルダー / 画像を置くだけで追加でき、**9 言語**に対応（メニュー ☰ →
  スキンの言語）。
- **インターフェースの配色**：壁紙の明るさに合わせてライト / ダークを自動で切り替え、固定も可能
  （メニュー ☰ → インターフェースの配色）。

質問やアイデアは [Discussions](https://github.com/zainchung/Hariiro/discussions) へ、不具合の報告は [Issues](https://github.com/zainchung/Hariiro/issues) へどうぞ。

## 自分好みに

レイアウトは固定ですが、見た目は自由に変えられます。パスはすべてスキンフォルダー（`<profile>\foo_ui_panels-skins\Hariiro`）内です。
- **アクセントカラー**：`images/controls/` のフォルダー（6 色同梱）をコピーして名前を変え、PNG と `theme.json` を編集し、☰ → アクセントカラー で選択
- **壁紙**：JPG / PNG / BMP 画像を `images/wallpapers/` に入れ、☰ → 壁紙 で選択。画面の明暗は既定で壁紙に連動
- **コントロールアイコン**：カラーフォルダーとその `light/` 内の PNG を差し替え（ファイル名と透過は維持）

## サポート

Hariiro は [MIT ライセンス](LICENSE) で公開している無料のオープンソースソフトウェアです。気に入っていただけたら、[GitHub Sponsors](https://github.com/sponsors/zainchung) から開発を支援していただけるとうれしいです。支援は任意です。

## ライセンス

[MIT License](LICENSE)、Copyright (c) 2026 zainchung。スクリプト、レイアウト、ドキュメント、同梱のすべての画像
（コントロール、角、2 枚の壁紙）に適用されます。改変版で「Hariiro」の名前を使う権利は含みません。Release の ZIP
には Panels UI (reborn) と foo_js_panel をそれぞれの MIT ライセンスのまま同梱しています（`components\`、
`THIRD-PARTY-NOTICES.txt`）。foobar2000 と ESLyric は同梱していないので、それぞれのライセンスに従って
別途インストールしてください。

開発者向けの情報（リポジトリ構成、テスト、パッケージ作成）は英語の [README](README.md) を参照してください。
