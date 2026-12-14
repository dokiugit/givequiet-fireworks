// Optional Fireworks inference client. Configured ONLY via environment;
// no secret in code. When unset, the app uses deterministic local rules and
// says so. Nexus (coding-agent routing) usage is documented in BUILD_LOG.md.
export async function nexusAdvise(text, env = process.env) {
  const key = env.FIREWORKS_API_KEY, model = env.FIREWORKS_MODEL;
  if (!key || !model) return { source: "local-rules", note: "FIREWORKS_API_KEY/FIREWORKS_MODEL belum diatur; memakai aturan lokal deterministik." };
  const res = await fetch("https://api.fireworks.ai/inference/v1/chat/completions", {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
    body: JSON.stringify({ model, messages: [
      { role: "system", content: "Klasifikasikan teks bantuan anonim ke JSON {category,urgency}. Jangan keluarkan identitas." },
      { role: "user", content: String(text).slice(0, 1000) }], temperature: 0 }),
  });
  if (!res.ok) return { source: "local-rules", note: `Fireworks API ${res.status}; fallback aturan lokal.` };
  const data = await res.json();
  return { source: "fireworks", model, advice: data.choices?.[0]?.message?.content ?? null };
}
