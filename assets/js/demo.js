// Örnek oda (#r=demoroom): fb.js ile aynı arayüz, ama her şey bu sekmenin belleğinde. Firebase'e bağlanmaz, hiçbir şey kaydetmez.
import { roundStart } from "./show.js?v=202612172330";
const LANG = document.documentElement.lang, ME = "demome", HOST = "demohost";
// [anne & baba, misafirler]
const CAST = {
  tr: ["Elif & Can", "Anneanne Ayşe,Dayı Murat,Hala Zeynep,Deniz,Mert,Ece,Burak,Selin"],
  en: ["Emma & Jack", "Grandma Rose,Uncle Dave,Aunt Linda,Mia,Noah,Olivia,Ben,Chloe"],
  de: ["Anna & Lukas", "Oma Helga,Onkel Jan,Tante Petra,Mia,Felix,Lena,Paul,Clara"],
  fr: ["Camille & Hugo", "Mamie Jeanne,Tonton Marc,Tata Sophie,Léa,Louis,Chloé,Jules,Inès"],
  es: ["Lucía & Pablo", "Abuela Carmen,Tío Javier,Tía Marta,Sofía,Diego,Paula,Hugo,Alba"],
  it: ["Giulia & Marco", "Nonna Rosa,Zio Paolo,Zia Carla,Sofia,Luca,Chiara,Matteo,Elena"],
  pt: ["Ana & Pedro", "Vovó Maria,Tio João,Tia Clara,Sofia,Lucas,Beatriz,Miguel,Laura"],
  nl: ["Emma & Daan", "Oma Riet,Oom Jan,Tante Els,Sophie,Bram,Lotte,Sem,Noor"],
  pl: ["Anna & Tomek", "Babcia Zofia,Wujek Marek,Ciocia Ewa,Maja,Kuba,Ola,Janek,Hania"],
  ru: ["Анна & Иван", "Бабушка Оля,Дядя Саша,Тётя Лена,Маша,Дима,Катя,Миша,Соня"],
  id: ["Dewi & Budi", "Nenek Siti,Om Agus,Tante Rina,Putri,Andi,Ayu,Rizky,Citra"],
  ja: ["さくら & 健太", "おばあちゃん,たけしおじさん,ゆみおばさん,美咲,大輝,葵,陽太,結衣"],
  ko: ["지은 & 민수", "외할머니,영호 삼촌,수진 이모,하은,준호,서연,도윤,유나"],
  ar: ["سارة & أحمد", "الجدة فاطمة,العم خالد,الخالة منى,ليلى,عمر,نور,يوسف,مريم"],
  ku: ["Berfîn & Azad", "Dapîra Gulê,Apê Rêzan,Meta Zîn,Rojda,Baran,Helîn,Serhat,Nûjîn"]
};
const [parents, crew] = CAST[LANG] || CAST.en, names = crew.split(",");
const now = Date.now(), partyAt = now + 12 * 60000;
const T = {
  meta: { babyName: "", parents, partyAt, expiresAt: partyAt + 6048e5, lang: LANG, hostUid: HOST, revealerUid: HOST, status: "open", createdAt: now },
  guests: { [HOST]: { name: parents.slice(0, 40), joinedAt: now } }, votes: {}, presence: { [HOST]: { c: now } }, scores: {}, taps: {}, show: {}, wall: {}, invitees: {}
};
names.forEach((name, i) => {
  const u = "demo" + i;
  T.guests[u] = { name, joinedAt: now + i, ...(i < 5 ? { voted: true } : {}) };
  if (i < 5) T.votes[u] = { pick: i % 2 ? "boy" : "girl" };
  if (i !== 2) T.presence[u] = { c: now };
});
T.scores.demo3 = { name: names[3], score: 34 }; T.scores.demo4 = { name: names[4], score: 21 };
const result = Math.random() < .5 ? "girl" : "boy";

const subs = new Set(), parts = (p) => p.split("/").filter(Boolean);
const read = (p) => { const v = parts(p).reduce((o, k) => o == null ? null : o[k], T); return v == null ? null : structuredCloneSafe(v); };
const structuredCloneSafe = (v) => JSON.parse(JSON.stringify(v));
function write(p, v) {
  const ks = parts(p), last = ks.pop(), o = ks.reduce((o, k) => (o[k] ??= {}), T);
  if (v === null) delete o[last]; else o[last] = v;
  subs.forEach(s => { if ((p + "/").startsWith(s.p + "/") || (s.p + "/").startsWith(p + "/")) s.cb(read(s.p)); });
}
const later = (ms, f) => setTimeout(f, ms);
function botVote(i, pick) { if (T.meta.status !== "open") return; write("votes/demo" + i, { pick }); write(`guests/demo${i}/voted`, true); }

export const ready = Promise.resolve(ME);
export const serverNow = () => Date.now();
export const isConnected = () => true;
export const isLocked = async () => false;
export const isMember = async () => true;
export const enterPassword = async () => true;
export const claimHost = async () => T.meta;
export const createRoom = async () => { throw new Error("demo"); };
export function watch(id, path, cb) { const s = { p: path, cb }; subs.add(s); Promise.resolve().then(() => subs.has(s) && cb(read(path))); return () => subs.delete(s); }
export async function join(id, name) { write("guests/" + ME, { name, joinedAt: Date.now() }); later(5000, () => botVote(5, "girl")); later(11000, () => botVote(6, "boy")); }
export async function vote(id, data) { write("votes/" + ME, data); if (data.pick) write(`guests/${ME}/voted`, true); }
export async function presence() { write("presence/" + ME, { c: Date.now() }); }
export function presenceStop() {}
export const setScore = async (id, name, score) => { if (!(T.scores[ME]?.score >= score)) write("scores/" + ME, { name, score }); };
export const addTaps = async (id, d) => { if (d > 0) write("taps/" + ME, (T.taps[ME] || 0) + d); };
export const postWall = async (id, d) => write("wall/w" + Date.now().toString(36), { uid: ME, ...d, at: Date.now() });
export const deleteWall = async (id, k) => write("wall/" + k, null);
export const seal = async () => {}, delegate = async () => {}, deleteRoom = async () => {}, startFinalSong = async () => {};
export const getResult = async () => T.show.pop != null ? result : null;
export async function setRound(id, k, o, t) { if (T.show.r?.[k]) return true; write("show/r/" + k, { o, t }); if (o === "pop") write("show/pop", k); return true; }
// Kısa örnek açılış: ilk tur yetmez, ikincide balon patlar; misafirler de dokunuyormuş gibi sayılır
export async function startReveal() {
  const revealAt = Date.now() + 2500, at = (s) => revealAt + s * 1000 - Date.now();
  T.show = { n: names.length }; write("show", T.show);
  write("meta", { ...T.meta, status: "reveal", revealAt });
  const sum = () => Object.values(T.taps).reduce((a, b) => a + b, 0);
  for (const k of [0, 1]) {
    for (let s = .6; s < 9.6; s += .5) later(at(roundStart(k) + s), () => { const u = "demo" + Math.floor(Math.random() * names.length); write("taps/" + u, (T.taps[u] || 0) + 1 + Math.floor(Math.random() * 4)); });
    later(at(roundStart(k) + 10.6), () => setRound(null, k, k ? "pop" : "fail", sum()));
  }
}
