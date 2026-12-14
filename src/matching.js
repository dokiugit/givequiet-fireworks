// Anonymous intake extraction + matching. Built 15 Dec 2026 during the event.
import { screen } from "./safety.js";
const CATEGORIES = [
  ["pangan", /\b(beras|makanan|sembako|bahan pokok|sayur|buah|susu|roti|nasi|mie|telur|minyak|gula)\b/i],
  ["pakaian", /\b(baju|pakaian|celana|jaket|sepatu|seragam|kerudung)\b/i],
  ["sekolah", /\b(buku|tas sekolah|alat tulis|pensil|pulpen|seragam sekolah|biaya sekolah)\b/i],
  ["kesehatan", /\b(obat|vitamin|masker|popok|perban|kursi roda)\b/i],
  ["rumah", /\b(kasur|selimut|perabot|kompor|kipas|meja|kursi|lemari)\b/i],
  ["jasa", /\b(antar|jemput|perbaiki|servis|les|mengajar|bersihkan|angkut)\b/i],
  ["dana", /\b(uang|dana|biaya|ongkos|transport)\b/i],
];
const AREAS = ["jakarta","bogor","depok","tangerang","bekasi","bandung","semarang","yogyakarta","surabaya","medan","makassar","aceh","palembang","denpasar"];
export function extract(text = "") {
  const t = String(text).toLowerCase();
  const category = (CATEGORIES.find(([, re]) => re.test(t)) || ["lainnya"])[0];
  const qty = t.match(/(\d+(?:[.,]\d+)?)\s*(kg|gram|liter|pcs|buah|paket|dus|karung|lembar|pasang|ribu|juta)?/);
  const area = AREAS.find((a) => t.includes(a)) || null;
  const urgency = /\b(hari ini|sekarang|mendesak|darurat|urgent)\b/.test(t) ? "tinggi"
    : /\b(besok|minggu ini|segera)\b/.test(t) ? "sedang" : "rendah";
  return { category, quantity: qty ? qty[0] : null, area, urgency };
}
export function intake(kind, text) {
  const s = screen(text);
  return { kind, summary: s.redacted, safety: s, ...extract(s.redacted) };
}
export function scoreMatch(offer, need) {
  if (offer.safety.decision !== "pass" || need.safety.decision !== "pass") return null;
  let score = 0; const reasons = [];
  if (offer.category === need.category && offer.category !== "lainnya") { score += 60; reasons.push(`kategori sama: ${offer.category}`); }
  else if (offer.category === "pangan" && need.category === "dana") { score += 20; reasons.push("bantuan pangan dapat menutup kebutuhan dana pangan"); }
  if (offer.area && need.area && offer.area === need.area) { score += 25; reasons.push(`wilayah kasar sama: ${offer.area}`); }
  if (need.urgency === "tinggi") { score += 10; reasons.push("kebutuhan mendesak diprioritaskan"); }
  if (score < 40) return null;
  return { score, reasons, offerSummary: offer.summary, needSummary: need.summary, category: need.category, area: need.area || offer.area };
}
