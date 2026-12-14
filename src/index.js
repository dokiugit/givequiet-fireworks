// GiveQuiet (Fireworks build) — anonymous giving agent demo.
// Built 15 Dec 2026 during the Fireworks Ultra-fast Buildathon.
import { createServer } from "node:http";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import { intake, scoreMatch } from "./matching.js";
import { nexusAdvise } from "./nexus.js";

const offers = [], needs = [], handovers = new Map();
const hash = (s) => createHash("sha256").update(s).digest("hex");
// Fictional seed data only — no real personal data.
offers.push({ id: randomUUID(), ...intake("offer", "Saya punya beras 5 kg dan telur 1 kg di Jakarta, bisa diambil hari ini") });
needs.push({ id: randomUUID(), ...intake("need", "Butuh bahan pokok untuk keluarga di Jakarta, mendesak hari ini") });

function matches() {
  const out = [];
  for (const o of offers) for (const n of needs) {
    const m = scoreMatch(o, n);
    if (m) out.push({ id: `${o.id}:${n.id}`, ...m });
  }
  return out.sort((a, b) => b.score - a.score);
}
const json = (res, code, obj) => { res.writeHead(code, { "content-type": "application/json" }); res.end(JSON.stringify(obj)); };
async function body(req) { let s = ""; for await (const c of req) s += c; return s ? JSON.parse(s) : {}; }

const PAGE = `<!doctype html><html lang="id"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>GiveQuiet — berbagi tanpa membuka identitas</title>
<style>body{font-family:system-ui;max-width:640px;margin:auto;padding:20px;line-height:1.5}textarea{width:100%;height:80px}button{padding:10px 16px;margin:6px 4px}.card{border:1px solid #ccc;border-radius:12px;padding:14px;margin:10px 0}code{font-size:20px}</style>
<h1>GiveQuiet</h1><p>Pemberi dan penerima tetap anonim. Sistem mencocokkan, menyaring, dan menerbitkan kode serah-terima sekali pakai.</p>
<textarea id="t" placeholder="Contoh: Saya punya beras 5 kg di Jakarta hari ini / Butuh bahan pokok di Jakarta mendesak"></textarea><br>
<button onclick="send('offer')">Saya memberi</button><button onclick="send('need')">Saya butuh</button>
<div id="out"></div>
<script>
async function send(kind){const r=await fetch('/api/intake',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({kind,text:t.value})});const d=await r.json();out.innerHTML='<div class=card>'+JSON.stringify(d,null,2).replace(/\\n/g,'<br>')+'</div>';load();}
async function load(){const d=await(await fetch('/api/matches')).json();out.innerHTML+=d.matches.map(m=>'<div class=card><b>Cocok '+m.score+'</b> — '+m.reasons.join('; ')+'<br>'+m.offerSummary+'<br>'+m.needSummary+'<br><button onclick="hand(\\''+m.id+'\\')">Terbitkan kode serah-terima</button></div>').join('');}
async function hand(id){const d=await(await fetch('/api/handover',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({matchId:id})})).json();out.innerHTML+='<div class=card>Kode sekali pakai: <code>'+d.code+'</code><br><button onclick="confirmCode(\\''+d.code+'\\')">Konfirmasi serah-terima</button></div>';}
async function confirmCode(code){const d=await(await fetch('/api/confirm',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({code})})).json();out.innerHTML+='<div class=card>'+JSON.stringify(d)+'</div>';}
load();
</script></html>`;

export const server = createServer(async (req, res) => {
  try {
    if (req.url === "/" ) { res.writeHead(200, { "content-type": "text/html; charset=utf-8" }); return res.end(PAGE); }
    if (req.url === "/api/matches") return json(res, 200, { matches: matches() });
    if (req.url === "/api/intake" && req.method === "POST") {
      const { kind, text } = await body(req);
      if (!["offer","need"].includes(kind) || !text) return json(res, 400, { error: "kind offer|need dan text wajib" });
      const item = { id: randomUUID(), ...intake(kind, text) };
      const advice = await nexusAdvise(item.summary);
      if (item.safety.decision === "pass") (kind === "offer" ? offers : needs).push(item);
      return json(res, 200, { item, advice, matches: matches() });
    }
    if (req.url === "/api/handover" && req.method === "POST") {
      const { matchId } = await body(req);
      if (!matches().some((m) => m.id === matchId)) return json(res, 404, { error: "match tidak ditemukan" });
      const code = "GQ-" + randomBytes(3).toString("hex").toUpperCase();
      handovers.set(hash(code), { matchId, expires: Date.now() + 24*3600*1000, used: false });
      return json(res, 200, { code, expiresInHours: 24 });
    }
    if (req.url === "/api/confirm" && req.method === "POST") {
      const { code } = await body(req);
      const h = handovers.get(hash(String(code || "")));
      if (!h) return json(res, 404, { error: "kode tidak dikenal" });
      if (h.used) return json(res, 409, { error: "kode sudah dipakai" });
      if (Date.now() > h.expires) return json(res, 410, { error: "kode kedaluwarsa" });
      h.used = true;
      return json(res, 200, { status: "serah-terima terkonfirmasi, identitas tetap anonim" });
    }
    return json(res, 404, { error: "not found" });
  } catch (e) { return json(res, 500, { error: String(e.message || e) }); }
});
if (import.meta.url === `file://${process.argv[1]}`) {
  const port = process.env.PORT || 3000;
  server.listen(port, () => console.log(`GiveQuiet demo http://localhost:${port}`));
}
