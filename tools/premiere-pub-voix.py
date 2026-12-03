# Voix off des vidéos pour les parents (scripts A à D) : une prise ElevenLabs v4 par réplique.
#   python tools/premiere-pub-voix.py [--force]   → Pub/Audio/VO/<script><n>.mp3 + voix.json (durées, transcription)
# Voix d'adulte posée qui s'adresse aux parents (pas la voix du capitaine). Une requête par réplique,
# language_code fr, texte voisin, graine fixe : pas de dérive d'accent. Chaque prise est retranscrite (Scribe)
# pour vérifier qu'elle dit le texte, sigles compris (CP, CM2). La clé est lue par vo_eleven.api_key(), jamais affichée.
import json, subprocess, sys
from pathlib import Path

sys.path.insert(0, r"C:/Users/p.rouby/Desktop/Claude/vox-motion-graphics/scripts")
import vo_eleven as ve

ROOT = Path(__file__).resolve().parent.parent
OUT = Path(r"C:/Users/p.rouby/Desktop/Moussaillon/Pub/Audio/VO")
VOICE = ("ICk609TItINMseDpChFt", "Léa formatrice - ton posé et pédagogue")   # parisienne, déjà entendue par Pierre
MODEL = "eleven_v4"

sys.path.insert(0, str(ROOT / "tools"))
import importlib
pp = importlib.import_module("premiere-pub")

SAY = {"4,99 €": "quatre euros quatre-vingt-dix-neuf"}   # ce qui est dit ≠ ce qui est écrit


def spoken(t):
    for k, v in SAY.items():
        t = t.replace(k, v)
    return t


def tts(text, prev, nxt, seed):
    body = {"text": text, "model_id": MODEL, "language_code": "fr", "seed": seed,
            "voice_settings": {"stability": 1.0, "similarity_boost": 0.8}}
    if prev:
        body["previous_text"] = prev
    if nxt:
        body["next_text"] = nxt
    r = ve.req().post(f"{ve.API}/text-to-speech/{VOICE[0]}", params={"output_format": "mp3_44100_192"},
                      headers={"xi-api-key": ve.api_key(), "Content-Type": "application/json"}, json=body, timeout=300)
    if r.status_code != 200:
        sys.exit(f"TTS {r.status_code} : {r.text[:300]}")
    return r.content


def scribe(path):
    with open(path, "rb") as f:
        r = ve.req().post(f"{ve.API}/speech-to-text", headers={"xi-api-key": ve.api_key()},
                          data={"model_id": "scribe_v1", "language_code": "fra", "tag_audio_events": "false"},
                          files={"file": (path.name, f, "audio/mpeg")}, timeout=300)
    r.raise_for_status()
    return r.json().get("text", "").strip()


def silences(path):
    """Début et fin de la parole (silencedetect à -40 dB) : pour caler la réplique au plus juste."""
    err = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(path), "-af", "silencedetect=n=-40dB:d=0.08", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    dur = ve.duration(str(path))
    st = [float(l.split("silence_start: ")[1].split()[0]) for l in err.splitlines() if "silence_start" in l]
    en = [float(l.split("silence_end: ")[1].split()[0]) for l in err.splitlines() if "silence_end" in l]
    a = en[0] if st and st[0] <= 0.01 and en else 0.0
    b = st[-1] if st and (not en or st[-1] > en[-1]) else dur
    return round(a, 3), round(b, 3), dur


def main(force=False):
    OUT.mkdir(parents=True, exist_ok=True)
    meta, chars = {"voix": VOICE[1], "voice_id": VOICE[0], "modele": MODEL, "repliques": {}}, 0
    for s_i, (name, _, marks) in enumerate(pp.SCRIPTS):
        L = "ABCD"[s_i]
        lines = [spoken(m[2]) for m in marks]
        for i, t in enumerate(lines):
            p = OUT / f"{L}{i + 1}.mp3"
            if force or not p.exists():
                p.write_bytes(tts(t, " ".join(lines[max(0, i - 2):i]), lines[i + 1] if i + 1 < len(lines) else "", 4200 + 10 * s_i + i))
                chars += len(t)
            a, b, d = silences(p)
            heard = scribe(p)
            meta["repliques"][p.stem] = {"texte": t, "fichier": str(p).replace("\\", "/"), "debut_parole": a, "fin_parole": b,
                                         "duree": d, "entendu": heard}
            print(f"{p.stem} {b - a:5.2f} s | {t}\n      entendu : {heard}")
    meta["caracteres_factures"] = chars
    (OUT / "voix.json").write_text(json.dumps(meta, ensure_ascii=False, indent=1), encoding="utf-8")
    print("caractères facturés :", chars)


if __name__ == "__main__":
    main("--force" in sys.argv)
