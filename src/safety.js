// Safety screening + identity redaction. Built 15 Dec 2026 during the
// Fireworks Ultra-fast Buildathon. Deterministic rules: the model may advise,
// these rules decide what is shown to another user.
const PATTERNS = [
  { re: /(\+?62|0)8\d{7,12}/g, label: "[nomor disembunyikan]" },
  { re: /[\w.+-]+@[\w-]+\.[\w.]+/g, label: "[email disembunyikan]" },
  { re: /https?:\/\/\S+|www\.\S+/gi, label: "[tautan disembunyikan]" },
  { re: /\b(jl\.?|jalan|gang|gg\.?|rt\.?\s?\d+|rw\.?\s?\d+|no\.?\s?\d+)\b[^,.]*/gi, label: "[alamat persis disembunyikan]" },
];
const BLOCKED = [
  { re: /\b(transfer dulu|dp dulu|bayar dulu|deposit|uang muka)\b/i, reason: "meminta pembayaran di muka" },
  { re: /\b(ktp|nik|kk|kartu keluarga|rekening|pin|otp|password|kata sandi)\b/i, reason: "meminta data identitas/kredensial" },
  { re: /\b(senjata|narkoba|sabu|ganja|judi|pinjol)\b/i, reason: "barang/jasa terlarang" },
  { re: /\b(wa saya|whatsapp saya|hubungi saya di|dm saya|chat saya)\b/i, reason: "mengarahkan kontak langsung di luar sistem" },
];
export function redact(text = "") {
  let out = String(text);
  for (const p of PATTERNS) out = out.replace(p.re, p.label);
  return out.replace(/\s+/g, " ").trim();
}
export function screen(text = "") {
  const reasons = BLOCKED.filter((b) => b.re.test(text)).map((b) => b.reason);
  const redacted = redact(text);
  return {
    decision: reasons.length ? "hold" : "pass",
    reasons,
    redacted,
    identityRedacted: redacted !== String(text).replace(/\s+/g, " ").trim(),
  };
}
