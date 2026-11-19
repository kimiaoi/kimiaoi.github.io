// Chiffre contenu.js (privé) → contenu.chiffre.js (publiable).
// Usage : node outils/chiffrer.mjs jj/mm/aaaa
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import vm from "node:vm";

const ITERATIONS = 250000;
const dossier = join(dirname(fileURLToPath(import.meta.url)), "..");

// Même normalisation que app.js : "1/2/2000", "01-02-2000", "01022000" → "01022000"
function normaliser(s) {
  const parts = String(s).trim().split(/\D+/).filter(Boolean);
  if (parts.length === 3) return parts[0].padStart(2, "0") + parts[1].padStart(2, "0") + parts[2];
  return parts.join("");
}

const mdp = process.argv[2];
if (!mdp) { console.error("Usage : node outils/chiffrer.mjs <mot de passe>"); process.exit(1); }

const ctx = { window: {} };
vm.runInNewContext(readFileSync(join(dossier, "contenu.js"), "utf8"), ctx);
// Les fichiers de prive/ (ignoré par git) sont intégrés au contenu chiffré en data URI
const TYPES = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", gif: "image/gif", mp3: "audio/mpeg" };
const integrer = (v) => {
  if (typeof v === "string" && v.startsWith("prive/")) {
    const ext = v.split(".").pop().toLowerCase();
    return `data:${TYPES[ext] || "application/octet-stream"};base64,` + readFileSync(join(dossier, v)).toString("base64");
  }
  if (v && typeof v === "object") for (const k of Object.keys(v)) v[k] = integrer(v[k]);
  return v;
};
const clair = new TextEncoder().encode(JSON.stringify(integrer(ctx.window.CALENDRIER)));

const { subtle } = globalThis.crypto;
const sel = crypto.getRandomValues(new Uint8Array(16));
const iv = crypto.getRandomValues(new Uint8Array(12));
const base = await subtle.importKey("raw", new TextEncoder().encode(normaliser(mdp)), "PBKDF2", false, ["deriveKey"]);
const cle = await subtle.deriveKey(
  { name: "PBKDF2", salt: sel, iterations: ITERATIONS, hash: "SHA-256" },
  base, { name: "AES-GCM", length: 256 }, false, ["encrypt"]);
const chiffre = new Uint8Array(await subtle.encrypt({ name: "AES-GCM", iv }, cle, clair));

const b64 = (u8) => Buffer.from(u8).toString("base64");
const sortie = `// Généré par outils/chiffrer.mjs — ne pas modifier à la main.
window.CALENDRIER_CHIFFRE = ${JSON.stringify({ iterations: ITERATIONS, sel: b64(sel), iv: b64(iv), donnees: b64(chiffre) })};
`;
writeFileSync(join(dossier, "contenu.chiffre.js"), sortie);
console.log(`contenu.chiffre.js écrit (${clair.length} octets chiffrés).`);
