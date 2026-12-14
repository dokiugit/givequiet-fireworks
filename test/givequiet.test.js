import { test } from "node:test";
import assert from "node:assert/strict";
import { screen, redact } from "../src/safety.js";
import { intake, scoreMatch } from "../src/matching.js";

test("redaksi identitas", () => {
  const out = redact("Hubungi 081234567890 atau a@b.com di Jl. Merdeka No 5");
  assert.ok(!out.includes("081234567890") && !out.includes("a@b.com"));
});
test("safety menahan fraud", () => {
  assert.equal(screen("Transfer dulu DP, kirim KTP dan OTP").decision, "hold");
  assert.equal(screen("Punya beras 5 kg di Jakarta").decision, "pass");
});
test("matching anonim berkategori sama", () => {
  const m = scoreMatch(intake("offer","Punya beras 5 kg di Jakarta hari ini"),
                       intake("need","Butuh bahan pokok di Jakarta mendesak hari ini"));
  assert.ok(m && m.score >= 60 && m.reasons.length >= 2);
});
test("tidak cocok bila kategori jauh", () => {
  assert.equal(scoreMatch(intake("offer","Punya jaket di Bandung"), intake("need","Butuh obat di Medan")), null);
});
