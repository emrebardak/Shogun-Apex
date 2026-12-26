// Every text a player can read passes through t(). English is written in the code; this file holds the Turkish.
const get = k => { try { return localStorage.getItem(k); } catch { return null; } };
export const keep = (k, v) => { try { localStorage.setItem('touge-' + k, v); } catch {} }, kept = k => get('touge-' + k);
export const LANG = kept('lang') || (/^tr/i.test(navigator.language || '') ? 'tr' : 'en');
export const TR = {
  'Loading': 'Yükleniyor', 'Car': 'Araba', 'Gearbox': 'Vites', 'Automatic': 'Otomatik', 'Manual': 'Manuel', 'Help': 'Yardım', 'hard': 'zor', 'easy': 'kolay', 'Go to': 'Git', 'Parking area': 'Otopark', 'Hairpins': 'Keskin virajlar', 'Section': 'Bölüm', 'Pause': 'Duraklat', 'Paused': 'Duraklatıldı', 'Click or press P to go on': 'Devam etmek için tıkla ya da P\'ye bas',
  'Throttle, brake, steer': 'Gaz, fren, direksiyon', 'Handbrake': 'El freni', 'Gear up, down': 'Vites yükselt, düşür', 'Clutch kick': 'Debriyaj vuruşu', 'Back on the road': 'Yola dön', 'Run': 'Parkur', 'Upper half': 'Üst yarı', 'Lower half': 'Alt yarı', 'Whole road': 'Tüm yol', 'Racing line': 'Yarış çizgisi', 'On': 'Açık', 'Off': 'Kapalı', 'Best': 'En iyi', 'New best time': 'Yeni en iyi süre', 'Counter-steer': 'Ters direksiyon', 'Drift angle': 'Drift açısı', 'Grip': 'Yol tutuşu', 'Standard': 'Standart', 'Drift: hold the arrow into the corner and the throttle. Tap Space to slide sooner. The car counter-steers by itself.': 'Drift: viraja doğru oku ve gazı basılı tut. Daha erken kaymak için Boşluk\'a dokun. Araba direksiyonu kendisi toplar.', 'Space': 'Boşluk', 'Too fast for that gear': 'Bu vites için çok hızlısın', 'Press R to get back on the road': 'Yola dönmek için R\'ye bas', 'Finish': 'Bitiş', 'Hide this': 'Bunu gizle',
  'The game could not start': 'Oyun başlatılamadı',
};
export const t = s => LANG === 'tr' ? TR[s] ?? s : s;
