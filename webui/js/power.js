// Saving power: fewer frames a second while the computer runs on battery (☰, on by default). The sound is not
// touched. fps: spectrum; lyrics and bars (the playing mark): ms between two steps.
export const RATES = { full: { fps: 30, lyrics: 50, bars: 160 }, saving: { fps: 15, lyrics: 100, bars: 320 } };
const KEY = 'hariiro.powerSaving';

// battery(): the browser's BatteryManager; its "charging" is true whenever there is external power, also on a
// computer without a battery. changed(saving) is called only when it changes; it starts as false.
export function createPower(battery, store, changed) {
  let saving = false, manager = null;
  const enabled = () => store.getItem(KEY) !== '0';
  const look = () => {
    const now = enabled() && !!manager && !manager.charging;
    if (now !== saving) changed(saving = now);
  };
  battery().then(b => { manager = b; b.addEventListener('chargingchange', look); look(); }).catch(() => {});
  return { enabled, toggle: () => { store.setItem(KEY, enabled() ? '0' : '1'); look(); } };
}
