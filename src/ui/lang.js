// Every text a player can read passes through t(). English is written in the code; this file holds the Turkish.
const get = k => { try { return localStorage.getItem(k); } catch { return null; } };
export const keep = (k, v) => { try { localStorage.setItem('touge-' + k, v); } catch {} }, kept = k => get('touge-' + k);
export const LANG = kept('lang') || (/^tr/i.test(navigator.language || '') ? 'tr' : 'en');
export const TR = {
  'Loading': 'Yükleniyor', 'The game could not start': 'Oyun başlatılamadı',
  'Go to': 'Git', 'Cherry road': 'Kirazlı yol', 'First hairpin': 'İlk keskin viraj', 'Second hairpin': 'İkinci keskin viraj', 'Cedar bend': 'Sedirli viraj', 'From above': 'Yukarıdan',
  'Glide': 'Süzül', 'On': 'Açık', 'Off': 'Kapalı', 'Walk': 'Yürü', 'Step aside': 'Yana geç', 'Up, down': 'Yukarı, aşağı', 'Faster': 'Daha hızlı', 'Mouse': 'Fare', 'Hold and look around': 'Basılı tut ve etrafa bak', 'Hide this': 'Bunu gizle',
};
export const t = s => LANG === 'tr' ? TR[s] ?? s : s;
