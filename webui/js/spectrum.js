// The spectrum's look, chosen in its right-click menu as in Panels UI's own spectrum panel: Standard (thin
// columns) or Bars, on a linear or logarithmic frequency scale.
import { t } from './util.js';

const MODE = 'hariiro.spectrum.mode', SCALE = 'hariiro.spectrum.scale';
const COLUMNS = { bars: 22, standard: 96 }, SCALES = ['linear', 'log'];
export function spectrumLook(store) {
  const mode = store.getItem(MODE), scale = store.getItem(SCALE);
  return { mode: mode in COLUMNS ? mode : 'bars', scale: SCALES.includes(scale) ? scale : 'log' };
}
export function spectrumMenu(store, changed) {
  const now = spectrumLook(store);
  const item = (label, key, value, used) => ({ label: t(label), checked: used, run: () => { if (!used) { store.setItem(key, value); changed(); } } });
  return [item('webSpectrumStandard', MODE, 'standard', now.mode === 'standard'), item('webSpectrumBars', MODE, 'bars', now.mode === 'bars'), { sep: true },
    item('webSpectrumLinear', SCALE, 'linear', now.scale === 'linear'), item('webSpectrumLog', SCALE, 'log', now.scale === 'log')];
}
// What to ask the host for. Its bands are logarithmic only; a small FFT is enough for evenly spaced columns.
export const spectrumRequest = ({ mode, scale }, fps = 30) => (scale === 'log' ? { bands: COLUMNS[mode], fps } : { output: 'bins', fftSize: 512, fps });
// Column heights 0..1 of a frame (-60..-6 dB, as the host weighs its bands); null: a frame of an earlier request.
export function spectrumLevels(frame, { mode, scale }) {
  if ((frame.output === 'bins') !== (scale === 'linear')) return null;
  if (scale === 'log') return frame.spectrum;
  const n = COLUMNS[mode], bins = frame.spectrum, amp = bins.map(db => 10 ** (db / 20));
  return Array.from({ length: n }, (_, i) => {
    const from = Math.floor(i * bins.length / n), part = amp.slice(from, Math.max(from + 1, Math.floor((i + 1) * bins.length / n)));
    const avg = part.reduce((a, b) => a + b, 0) / (part.length || 1);
    return avg > 0 ? Math.max(0, Math.min(1, (20 * Math.log10(avg) + 60) / 54)) : 0;
  });
}
