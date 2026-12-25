// Headings that live in main.txt, not in the dictionary: en, zh-CN, zh-TW, ja, es, pt, fr, de, ru.
const LANGS = ['en', 'zh-CN', 'zh-TW', 'ja', 'es', 'pt', 'fr', 'de', 'ru'];
export const HEADINGS = {
  webSidebarTitle: ['Artists / Library', '艺术家/媒体库', '藝人/媒體庫', 'アーティスト/ライブラリ', 'Artistas / Biblioteca', 'Artistas / Biblioteca', 'Artistes / Bibliothèque', 'Künstler / Bibliothek', 'Артисты / Медиатека'],
  webTracksTitle: ['ALBUMS / TRACKS', '专辑 / 曲目', '專輯 / 曲目', 'アルバム / 曲目', 'ÁLBUMES / PISTAS', 'ÁLBUNS / FAIXAS', 'ALBUMS / PISTES', 'ALBEN / TITEL', 'АЛЬБОМЫ / ТРЕКИ'],
  // The buttons of the name dialog (the skin uses Windows' InputBox, which brings its own).
  webOk: ['OK', '确定', '確定', 'OK', 'Aceptar', 'OK', 'OK', 'OK', 'ОК'],
  webCancel: ['Cancel', '取消', '取消', 'キャンセル', 'Cancelar', 'Cancelar', 'Annuler', 'Abbrechen', 'Отмена'],
  webQueueTitle: ['♫ QUEUE · NEXT UP', '♫ 队列 · 即将播放', '♫ 佇列 · 即將播放', '♫ QUEUE · 次に再生', '♫ COLA · SIGUIENTES', '♫ FILA · A SEGUIR', '♫ FILE · À SUIVRE', '♫ WARTESCHLANGE', '♫ ОЧЕРЕДЬ · ДАЛЕЕ'],
  webESLyricSearch: ['ESLyric: Search for lyrics (manually)…', 'ESLyric：手动搜索歌词…', 'ESLyric：手動搜尋歌詞…', 'ESLyric：歌詞を手動で検索…', 'ESLyric: buscar letra (manual)…', 'ESLyric: pesquisar letra (manual)…', 'ESLyric : rechercher les paroles (manuel)…', 'ESLyric: Songtext manuell suchen…', 'ESLyric: найти текст вручную…'],
  webSpectrumStandard: ['Standard', '标准', '標準', '標準', 'Estándar', 'Padrão', 'Standard', 'Standard', 'Стандартный'],
  webSpectrumBars: ['Bars', '柱状', '柱狀', 'バー', 'Barras', 'Barras', 'Barres', 'Balken', 'Столбцы'],
  webSpectrumLinear: ['Linear scale', '线性刻度', '線性刻度', 'リニアスケール', 'Escala lineal', 'Escala linear', 'Échelle linéaire', 'Lineare Skala', 'Линейная шкала'],
  webSpectrumLog: ['Logarithmic scale', '对数刻度', '對數刻度', '対数スケール', 'Escala logarítmica', 'Escala logarítmica', 'Échelle logarithmique', 'Logarithmische Skala', 'Логарифмическая шкала'],
  webNoLyrics: ['No lyrics found', '未发现歌词', '未發現歌詞', '歌詞が見つかりません', 'No se encontró la letra', 'Letra não encontrada', 'Paroles introuvables', 'Kein Songtext gefunden', 'Текст не найден'],
  webManualSearch: ['Search manually', '手动搜索', '手動搜尋', '手動で検索', 'Buscar manualmente', 'Pesquisar manualmente', 'Rechercher manuellement', 'Manuell suchen', 'Искать вручную'],
  webOpenLyricsSearch: ['OpenLyrics: Search for lyrics (manually)…', 'OpenLyrics：手动搜索歌词…', 'OpenLyrics：手動搜尋歌詞…', 'OpenLyrics：歌詞を手動で検索…', 'OpenLyrics: buscar letra (manual)…', 'OpenLyrics: pesquisar letra (manual)…', 'OpenLyrics : rechercher les paroles (manuel)…', 'OpenLyrics: Songtext manuell suchen…', 'OpenLyrics: найти текст вручную…'],
  webMiniBack: ['Full window', '完整窗口', '完整視窗', 'フルウィンドウ', 'Ventana completa', 'Janela completa', 'Fenêtre complète', 'Volles Fenster', 'Полное окно'],
  webOpenFolder: ['Open this folder', '打开此文件夹', '開啟此資料夾', 'このフォルダーを開く', 'Abrir esta carpeta', 'Abrir esta pasta', 'Ouvrir ce dossier', 'Diesen Ordner öffnen', 'Открыть эту папку'],
  webPowerSaving: ['Save power on battery', '使用电池时省电', '使用電池時省電', 'バッテリー使用時に省電力', 'Ahorrar energía con batería', 'Economizar energia na bateria', 'Économiser l’énergie sur batterie', 'Energie sparen im Akkubetrieb', 'Экономить заряд при работе от батареи'],
  webStopped: ['Stopped', '已停止', '已停止', '停止中', 'Detenido', 'Parado', 'Arrêté', 'Gestoppt', 'Остановлено'],
};
export const t = key => HEADINGS[key]?.[Math.max(0, LANGS.indexOf(window.HariiroI18n.current()))] ?? window.HariiroI18n.t(key);
export const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const time = s => {
  const n = Math.max(0, Math.floor(Number(s) || 0)), h = Math.floor(n / 3600), m = Math.floor(n / 60) % 60, x = String(n % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${x}` : `${m}:${x}`;
};
// Scroll bar drawn over the list, as in the skin: the native one would take its own column.
export const thumb = (view, total, top, min = 28) => {
  if (total <= view) return null;
  const size = Math.max(min, Math.round(view * view / total));
  return { size, top: Math.round((view - size) * Math.min(1, top / (total - view))) };
};
export function scrollbar(list, host) {
  const bar = document.createElement('div');
  bar.className = 'bar';
  bar.innerHTML = '<div></div>';
  host.append(bar);
  const knob = bar.firstChild;
  let grip = null;
  const draw = () => {
    const k = thumb(list.clientHeight, list.scrollHeight, list.scrollTop);
    bar.hidden = !k;
    if (k) knob.style.cssText = `top:${k.top}px;height:${k.size}px`;
  };
  const move = e => {
    const k = thumb(list.clientHeight, list.scrollHeight, list.scrollTop), y = e.clientY - bar.getBoundingClientRect().top - grip;
    if (k) list.scrollTop = y / (list.clientHeight - k.size) * (list.scrollHeight - list.clientHeight);
  };
  bar.addEventListener('pointerdown', e => {
    grip = e.target === knob ? e.clientY - knob.getBoundingClientRect().top : knob.offsetHeight / 2;
    bar.setPointerCapture(e.pointerId); bar.classList.add('drag'); move(e);
  });
  bar.addEventListener('pointermove', e => { if (grip !== null) move(e); });
  bar.addEventListener('lostpointercapture', () => { grip = null; bar.classList.remove('drag'); });
  list.addEventListener('scroll', draw, { passive: true });
  new ResizeObserver(draw).observe(list);
  new ResizeObserver(draw).observe(list.firstElementChild);
  draw();
}
// Corner ornaments of a glass card.
export const CORNERS = ['tl', 'tr', 'bl', 'br'].map(c => `<i class="corner ${c}"></i>`).join('');
