// Decides if a card may be shown. Swear words in English and Turkish, plus common ones from a few other languages.
// It reads through tricks such as "f.u.c.k", "sh1t" and "fuuuck", but no list catches everything.

// found anywhere inside a word
const INSIDE = `fuck fck fcuk phuck phvck shit bitch asshole arsehole nigger nigga faggot cunt whore slut bastard wanker motherf dickhead blowjob handjob cumshot jizz porn hentai dildo pussy retard
 orospu yarrak yarrag amcik ibne pezevenk kahpe gavat kaltak surtuk gotveren
 arschloch hurensohn fotze wichser schlampe putain salope encule connard mierda pendejo cabron maricon gilipoll puttana stronzo vaffanculo cazzo kurwa blyat pizdec`;
// only at the start of a word: "klasiktir" and "eksiktir" are harmless
const START = `siktir sikeyim sikerim sikiyim sikik`;
// only as a whole word, because harmless words contain them
const WHOLE = `fuk fuks rapist rapists yarak yaragi ass asses arse dick dicks cock cocks cum tit tits boob boobs sex sexy sexting nude nudes penis vagina anal anus rape raped raping fag fags dyke tranny paki spic chink kike coon homo piss pissed crap wank twat prick kys nazi nazis hitler heil isis porno
 amk amq aq oc picler got-veren yavsak serefsiz puta puto merde scheisse fick ficken suka`;
// written with their own letters, because without the dots they are normal words ("got", "pic", "sık sık")
const EXACT = `sik sikim sikis sikiş göt götü götün piç piçler oç şerefsiz yavşak sürtük amına`;
const PHRASES = [/\bkill (yo)?u?r?self\b/, /\bkill you\b/, /\bgo die\b/, /\bhate (jews|muslims|christians|gays|blacks|turks|kurds|arabs|women)\b/, /\bwhite power\b/, /\bana(n|ni|nin) (ami|sik[ei])/, /\bamina (ko|sok)/, /\bgeber\b/];
const FINE = /^(shiitake\w*|pussycat\w*|pussy ?willow\w*|scunthorpe|aminata\w*|amina|cockatoo\w*)$/;

const letters = w => [...w].map(c => c.replace(/[^\p{L}\p{N}]/u, '') + (/[\p{L}\p{N}]/u.test(c) ? '+' : '')).join('');
const list = s => s.trim().split(/\s+/), inside = new RegExp(list(INSIDE).map(letters).join('|')), whole = new RegExp(`^(${list(WHOLE).map(letters).join('|')})$`), start = new RegExp(`^(${list(START).map(letters).join('|')})`), exact = new Set(list(EXACT));
const LEET = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', '@': 'a', $: 's', '!': 'i', '|': 'i' };
const TWIN = Object.fromEntries([...'аaеeоoрpсcуyхxіiѕsјjһhкkмmтtвbнhԁdɡgαaοoεeιiκkνvρpτtυuχx'].reduce((l, c, i, a) => i % 2 ? l : [...l, [c, a[i + 1]]], [])); // Cyrillic and Greek letters that look Latin
const flat = s => s.toLowerCase().replace(/ı/g, 'i').normalize('NFKD').replace(/\p{M}/gu, '').replace(/[\u0370-\u04ff\u0500-\u052fɡ]/g, c => TWIN[c] ?? c);

export function rude(text) {
  const own = text.normalize('NFKC').toLocaleLowerCase('tr').match(/\p{L}+/gu) || []; if (own.some(w => exact.has(w))) return true;
  let s = flat(text).replace(/([a-z])[*]+(?=[a-z])/g, '$1');                                   // f*ck
  s = s.replace(/(?<![a-z0-9])[a-z0-9@$!](?:[\s._\-*,]+[a-z0-9@$!](?![a-z0-9])){2,}/g, m => m.replace(/[\s._\-*,]/g, '')); // f u c k
  if (PHRASES.some(p => p.test(s))) return true;
  return s.split(/[^a-z0-9@$!|]+/).some(raw => { const w = (/[a-z]/.test(raw) ? raw.replace(/[!|]+$/, '').replace(/[013457@$!|]/g, c => LEET[c]) : raw); return w && !FINE.test(w) && (inside.test(w) || start.test(w) || whole.test(w)); });
}
const TLD = 'com|net|org|io|co|ru|xyz|me|info|biz|shop|site|online|app|dev|gg|ly|tv|tr|de|uk|link|top|club';
const LINK = new RegExp(`https?:|www\\.|\\S@\\S+\\.\\w|(^|\\s)@\\w{2,}|\\b[\\w-]+\\.(${TLD})\\b|\\w\\s*\\.\\s*(com|net|org|xyz)\\b|\\w\\W*\\b(dot|nokta)\\b\\W*(${TLD})\\b`, 'i');
export const contact = v => { const t = v.normalize('NFKC').replace(/[。｡]/g, '.'); return LINK.test(t) || /(\d[\s().+-]*){9,}/.test(t); };

// one line, no invisible or text-flipping characters, no towers of accents. Joined emoji stay whole. Text with nothing to see becomes empty.
export const clean = v => {
  if (typeof v !== 'string') return '';
  const t = v.normalize('NFC').replace(/(?<=[\p{Extended_Pictographic}\p{Emoji_Modifier}\ufe0f])\u200d(?=\p{Extended_Pictographic})/gu, '\ue000').replace(/\p{Cc}|[\s\u2800]/gu, ' ').replace(/(?!\ufe0f)[\p{Cf}\p{Default_Ignorable_Code_Point}]/gu, '').replace(/\ue000/g, '\u200d').replace(/(\p{M})\p{M}+/gu, '$1').replace(/ +/g, ' ').trim();
  return /[\p{L}\p{N}\p{P}\p{S}]/u.test(t) ? t : '';
};
