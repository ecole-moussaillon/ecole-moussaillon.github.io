// Voix anglaise de l'île d'anglais : un clip par phrase à écouter, généré sur la machine avec Kokoro
// (modèle libre, licence Apache 2.0, voix britannique « George », choisie par Pierre le 12/12/2026). Ni compte ni clé.
// Phrases : tools/vo-anglais-phrases.json (relevé des générateurs ; une date est dite en deux clips : « Monday, » puis « the third of May »).
// Fichiers : assets/audio/en/en-<empreinte>.mp3 + index assets/audio/en/idx.json (lu par le jeu). Même empreinte que vfHash dans src/app.html.
//
// Préparation (une fois, hors du dépôt) : dans un dossier vide, `npm i kokoro-js` ; ffmpeg doit être installé.
// Usage : KOKORO=<ce dossier> node tools/vo-anglais.mjs [--etat] [--index]
// Les fichiers déjà présents sont sautés.
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, unlinkSync } from 'fs';
import { execFileSync } from 'child_process';
import { pathToFileURL } from 'url';
import { join } from 'path';

const VOICE = 'bm_george', SPEED = 0.85, DIR = 'assets/audio/en';
const hash = t => { let h = 0x811c9dc5; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(36); };
const phrases = JSON.parse(readFileSync('tools/vo-anglais-phrases.json', 'utf8'));
const fichier = t => `${DIR}/en-${hash(t)}.mp3`;
mkdirSync(DIR, { recursive: true });
const index = () => { const a = readdirSync(DIR).filter(f => /^en-.*\.mp3$/.test(f)).map(f => f.slice(3, -4)).sort(); writeFileSync(`${DIR}/idx.json`, JSON.stringify(a)); console.log(a.length, 'clips dans idx.json'); };
const manque = phrases.filter(t => !existsSync(fichier(t)));
console.log(phrases.length, 'phrases,', manque.length, 'à générer');
if (process.argv.includes('--etat')) process.exit(0);
if (process.argv.includes('--index') || !manque.length) { index(); process.exit(0); }
if (!process.env.KOKORO) { console.error('Indique le dossier où kokoro-js est installé : KOKORO=<dossier>'); process.exit(1); }
const { KokoroTTS } = await import(pathToFileURL(join(process.env.KOKORO, 'node_modules/kokoro-js/dist/kokoro.js')).href);
const tts = await KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX', { dtype: 'q8', device: 'cpu' });
let n = 0;
for (const t of manque) {
  const a = await tts.generate(t, { voice: VOICE, speed: SPEED }), wav = `${DIR}/tmp.wav`;
  await a.save(wav);
  // Mono 24 kHz, 40 kbit/s, silences de début et de fin raccourcis, niveau égalisé
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', wav, '-af', 'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.12,areverse,loudnorm=I=-18:TP=-1.5', '-ac', '1', '-ar', '24000', '-b:a', '40k', fichier(t)]);
  unlinkSync(wav);
  if (++n % 50 === 0) console.log(n, '/', manque.length);
}
index();
