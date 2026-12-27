// Every text a player can read passes through t(). English is written in the code; this file holds the Turkish.
const get = k => { try { return localStorage.getItem(k); } catch { return null; } };
export const keep = (k, v) => { try { localStorage.setItem('touge-' + k, v); } catch {} }, kept = k => get('touge-' + k);
export const LANG = kept('lang') || (/^tr/i.test(navigator.language || '') ? 'tr' : 'en');
export const TR = {
  'Loading': 'Yükleniyor', 'The game could not start': 'Oyun başlatılamadı',
  'Go to': 'Git', 'Parking area': 'Otopark', 'Viewpoint': 'Seyir noktası', 'Cherry road': 'Kirazlı yol', 'Waterfall': 'Şelale', 'From above': 'Yukarıdan', 'Bus stop': 'Otobüs durağı', 'Shrine': 'Tapınak', 'Red bridge': 'Kırmızı köprü', 'Old inns': 'Eski hanlar', 'Sound': 'Ses', 'Volume': 'Ses düzeyi', 'Sound on, off': 'Sesi aç, kapat',
  'Glide': 'Süzül', 'On': 'Açık', 'Off': 'Kapalı', 'Fly': 'Uç', 'Click': 'Tıkla', 'Look with the mouse': 'Fareyle etrafa bak', 'Mouse free again': 'Fareyi bırak', 'Wheel': 'Tekerlek', 'Change speed': 'Hızı değiştir', 'Space': 'Boşluk', 'Glide along the road': 'Yol boyunca süzül', 'Up, down': 'Yukarı, aşağı', 'Faster': 'Daha hızlı', 'Hide this': 'Bunu gizle',
};
export const t = s => LANG === 'tr' ? TR[s] ?? s : s;
