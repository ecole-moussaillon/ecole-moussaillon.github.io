# Projet Premiere des vidéos pour les parents (scripts A à D de design/com/scripts-parents.md).
#   python tools/premiere-pub-voix.py         → voix off (ElevenLabs), à faire une fois
#   python tools/premiere-pub.py              → prépare Pub/_premiere : fiche spec.js, séquences vides, sons, images
#   python tools/premiere-pub.py --build [PROJET_OUVERT]  → construit le projet dans Premiere (ppro_run.py, BridgeTalk)
# Modèles de texte : tools/mogrt-moussaillon.jsx (After Effects) → Pub/_premiere/mogrt/*.mogrt.
# Tout est natif et retouchable dans Premiere : plans Kling et screencasts posés, textes = MOGRT réglables,
# carton de fin = MOGRT + icône, voix / musique du jeu / bruitages = fichiers sources avec leur volume.
# Les rushes Kling gardent leur nom d'origine dans Pub/Rushes : Premiere les renomme dans le chutier seulement.
import json, shutil, subprocess, sys
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
PUB = Path(r"C:/Users/p.rouby/Desktop/Moussaillon/Pub")
OUT = PUB / "_premiere"
AUD = PUB / "Audio"
PROJ = PUB / "Moussaillon_pub.prproj"
KIT = Path(r"C:/Users/p.rouby/Desktop/Claude/montage-xml")
SFXK = Path(r"C:/Users/p.rouby/Desktop/Claude/studi-sfx/sound-layer/kit")
SC = ROOT / "design" / "com" / "screencasts" / "9x16"
FPS, W, H = 24, 1080, 1920
VO_LUFS = -14.5                 # voix normalisée (crête vraie -1,5 dB) ; le reste se règle par rapport à elle
f = lambda p: str(p).replace("\\", "/")

# Rushes Higgsfield (Kling 4.0) → plan de design/com/prompts-kling.html
RUSH = {
    "1":   ("184754", "Le navire sur la mer (1er test, 6 s)"),
    "2":   ("185709", "La proue fend la vague (1er test, 6 s)"),
    "3":   ("190713", "Le capitaine dévoilé"),
    "L35": ("192127", "Enchaînement 3 → 5"),
    "4":   ("190253", "L'apparition de Pi"),
    "L45": ("192059", "Enchaînement 4 → 5"),
    "5":   ("191040", "Barbe-Grise et Pi : « Ohé, moussaillon ! »"),
    "6":   ("191150", "Le jeune capitaine prend la barre"),
    "7":   ("191207", "Le Kraken surgit"),
    "8":   ("191226", "Touché !"),
    "9":   ("191245", "Pi t'explique"),
    "10":  ("200336", "Cap sur l'archipel (plan final)"),
    "A":   ("191515", "Du cahier à l'océan"),
    "B":   ("191538", "La bouteille à la mer"),
    "C":   ("191551", "À travers les nuages"),
    "D":   ("191609", "Nuit étoilée et mer phosphorescente"),
    "E":   ("191626", "Sous la surface : l'œil du Kraken"),
    "F":   ("191656", "La tempête s'apaise"),
    "G":   ("191935", "Le trésor sur la plage"),
}


def probe(p):
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(p)],
                                capture_output=True, text=True).stdout)


def rush_file(k):
    hit = sorted((PUB / "Rushes").glob(f"hf_20261202_{RUSH[k][0]}_*.mp4"))
    if not hit:
        sys.exit(f"rush {k} introuvable dans Pub/Rushes")
    return f(hit[0])


def ia_name(k):
    return f"IA {k.zfill(2) if k.isdigit() else k} · {RUSH[k][1]}"


def ia(k, a, b):
    return {"kind": "ia", "key": k, "in": a, "out": b}


def sc(n, a, b, blur=0):
    return {"kind": "sc", "file": f(SC / f"{n}.mp4"), "name": f"SC {n}", "in": a, "out": b, "blur": blur}


FIN = ia("10", 0, 5.0)
# Chaque segment : la réplique (fichier VO), l'instant où la parole commence dans le segment (at), le texte à l'écran
# (None = aucun, "FIN" = carton de fin, "LISTE:a|b|c" = lignes révélées une à une), ses plans. La durée d'un segment est
# celle de ses plans, choisie pour couvrir la réplique (durées mesurées dans Pub/Audio/VO/voix.json).
SCRIPTS = [
    {"name": "Script A · Le bon écran", "music": "mus-carte.mp3", "accroche": "Du CP au CM2\rSans pub · sans abonnement", "segs": [
        ("A1", 0.3, "Encore un écran ?", [ia("A", 0, 3)]),
        ("A2", 0.2, "Un écran actif,\rpas passif", [sc("bonne-reponse", 0, 6.4)]),
        ("A3", 0.2, "5 min par session\rréglable", [sc("parents-duree", 0, 5)]),
        ("A4", 0.4, "Pas de notification\rpas de lecture auto", [sc("fin-session", 8, 14)]),
        ("A5", 0.2, "Programme officiel\rdu CP au CM2", [sc("erreur-pi", 1, 7)]),
        ("A6", 0.1, "FIN", [FIN])]},
    {"name": "Script B · Le programme de sa classe", "music": "mus-carte.mp3", "accroche": "Du CP au CM2", "segs": [
        ("B1", 0.3, "Réviser en pirate", [ia("7", 0.5, 2.5), ia("8", 0, 2.5)]),
        ("B2", 0.2, "15 îles\rprogramme officiel", [sc("carte", 0, 5.2), sc("choix-anglais", 0, 5.2)]),
        ("B3", 0.3, "Le bon niveau,\rtout de suite", [sc("accueil", 1, 4), sc("test-capitaine", 6.5, 9.7)]),
        ("B4", 0.2, "Chaque erreur\rexpliquée", [sc("erreur-pi", 1.5, 5.5), ia("9", 0, 4)]),
        ("B5", 0.2, "Révisions espacées\rJ+1 · J+3 · J+7", [sc("bonne-reponse", 0, 8.2)]),
        ("B6", 0.2, "Il en redemande", [sc("coffre", 5.5, 8.2)]),
        ("B7", 0.1, "FIN", [FIN])]},
    {"name": "Script C · Zéro piège", "music": "mus-carte.mp3", "accroche": "Du CP au CM2\rUn seul paiement · pour toujours", "segs": [
        ("C1", 0.2, "Pubs ? Achats ?\rAbonnement ?", [sc("carte", 3, 8, blur=60)]),
        ("C2", 0.1, None, [ia("5", 0, 2.2)]),
        ("C3", 0.2, "LISTE:0 pub|0 achat intégré|0 abonnement|0 compte|0 donnée", [sc("parents-tableau", 0, 4.2), sc("ile", 0, 4.2)]),
        ("C4", 0.2, "4,99 €, une seule fois\rtout inclus", [sc("coffre", 3, 11.6)]),
        ("C5", 0.2, "FIN", [FIN])]},
    {"name": "Script D · Vous gardez la barre", "music": "mus-carte.mp3", "accroche": "Du CP au CM2\rSans pub · sans données", "segs": [
        ("D1", 0.3, "Ce qu'il a vraiment\rtravaillé", [sc("bonne-reponse", 4, 7.2)]),
        ("D2", 0.2, "Espace parents\rprotégé", [sc("parents-porte", 1, 5.2)]),
        ("D3", 0.2, "Progrès · erreurs\rtemps de jeu", [sc("parents-tableau", 1, 9.6)]),
        ("D4", 0.2, "Toute la fratrie", [sc("parents-enfants", 0, 5)]),
        ("D5", 0.2, "Fonctionne\rhors ligne", [ia("6", 0, 4)]),
        ("D6", 0.3, "FIN", [FIN])]},
]
# Bande-annonce des plans IA, montée cut dans l'ordre de l'histoire (2 à 3 s par plan), son des plans + musique du boss
TEASER = [ia("1", 0.5, 2.5), ia("2", 0, 2), ia("3", 0, 2.5), ia("4", 0, 2), ia("5", 0, 2.5), ia("6", 0.5, 2.5),
          ia("7", 0.5, 2.5), ia("8", 0, 2.5), ia("E", 1, 2.5), ia("9", 0, 3), ia("F", 1, 3), ia("G", 0, 2), FIN]

# Bruitages (skill real-sfx, banque CC0 « studi_cc0 », choisis avec scripts/search.py) : crête visée en dBFS.
# Sous la voix : discrets, 6 à 10 dB sous les rôles par défaut de la skill.
SFX = {
    "papier": ([SFXK / "paper/fs-151221-page-turn-2-2.wav", SFXK / "paper/fs-397551-page-turn-04-wav-3.wav",
                SFXK / "paper/fs-397550-page-turn-03-wav-2.wav"], -22),            # étiquette de texte qui apparaît
    "coche": ([SFXK / "pop/fs-188381-3-popping-pops-1.wav", SFXK / "pop/fs-188381-3-popping-pops-2.wav",
               SFXK / "pop/fs-174695-sci-fi-bubble-pop-3.wav"], -19),              # lignes « 0 pub, 0 achat… »
    "souffle": ([SFXK / "swish/fs-14175-27-wav-1.wav", SFXK / "swish/fs-14171-23-wav-1.wav"], -20),   # coupe vers un plan IA
    "pieces": ([SFXK / "tap/kenney-rpg-handle-coins.wav"], -17),                    # le prix apparaît
}
LEVELS = {"kling_sous_voix": -14, "kling_seul": -5, "musique": -15}   # dB appliqués dans Premiere (gain du clip)


def peak_db(p):
    err = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(p), "-af", "volumedetect", "-f", "null", "-"], capture_output=True, text=True).stderr
    return float(err.split("max_volume: ")[1].split(" dB")[0])


def seq_xml(name, i):
    p = OUT / f"_seq_{i}.xml"
    rate = f"<rate><timebase>{FPS}</timebase><ntsc>FALSE</ntsc></rate>"
    esc = name.replace("&", "&amp;").replace("<", "&lt;")
    p.write_text(f'''<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE xmeml>
<xmeml version="4"><sequence id="sequence-1"><name>{esc}</name><duration>{FPS}</duration>{rate}
<media><video><format><samplecharacteristics>{rate}<width>{W}</width><height>{H}</height><pixelaspectratio>square</pixelaspectratio>
<fielddominance>none</fielddominance></samplecharacteristics></format><track></track></video>
<audio><numOutputChannels>2</numOutputChannels><format><samplecharacteristics><depth>16</depth><samplerate>48000</samplerate></samplecharacteristics></format>
<track></track><track></track><track></track></audio></media></sequence></xmeml>
''', encoding="utf-8")
    return f(p)


def fr(t):
    return round(t * FPS) / FPS


def prepare_media():
    """Voix normalisées, icône arrondie, dernière image du plan 10 (tenue sous le carton de fin)."""
    (AUD / "VO" / "norm").mkdir(parents=True, exist_ok=True)
    meta = json.loads((AUD / "VO" / "voix.json").read_text(encoding="utf-8"))
    for k, r in meta["repliques"].items():
        o = AUD / "VO" / "norm" / f"{k}.wav"
        if not o.exists():
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", r["fichier"], "-af", f"loudnorm=I={VO_LUFS}:TP=-1.5:LRA=11",
                            "-ar", "48000", "-ac", "2", str(o)], check=True)
        r["norm"] = f(o)
    ico = OUT / "icone-moussaillon.png"          # refaites seulement si absentes : Premiere verrouille les images importées
    hold = OUT / "IA-10-derniere-image.png"
    if ico.exists() and hold.exists():
        return meta["repliques"], f(ico), f(hold)
    im = Image.open(ROOT / "icon-1024.png").convert("RGBA")
    m = Image.new("L", im.size, 0)
    ImageDraw.Draw(m).rounded_rectangle([0, 0, im.width - 1, im.height - 1], radius=int(im.width * 0.2237), fill=255)
    im.putalpha(m)
    im.save(ico)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-sseof", "-0.1", "-i", rush_file("10"), "-frames:v", "1", str(hold)], check=True)
    return meta["repliques"], f(ico), f(hold)


def vo_onsets(path):
    """Débuts des phrases d'une réplique (après chaque pause ≥ 0,15 s à -35 dB)."""
    err = subprocess.run(["ffmpeg", "-hide_banner", "-i", path, "-af", "silencedetect=n=-35dB:d=0.15", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    return [float(l.split("silence_end: ")[1].split()[0]) for l in err.splitlines() if "silence_end" in l]


def build_script(S, vo, ico, hold, sfx_peaks):
    clips, texts, voice, sfx, t = [], [], [], [], 0.0
    turn = {k: 0 for k in SFX}

    def add_sfx(kind, at, label):
        files, target = SFX[kind]
        fl = files[turn[kind] % len(files)]
        turn[kind] += 1
        sfx.append({"file": f(fl), "start": fr(max(0, at)), "dur": round(probe(fl), 3), "db": round(target - sfx_peaks[f(fl)], 1),
                    "name": f"SFX {label}"})

    prev_kind, end_card = None, None
    for code, at, txt, cl in S["segs"]:
        r = vo[code]
        seg0 = t
        speech0 = seg0 + at
        voice.append({"file": r["norm"], "start": fr(speech0 - r["debut_parole"]), "dur": r["duree"], "name": f"VO {code} · {r['texte'][:48]}"})
        speech1 = speech0 + (r["fin_parole"] - r["debut_parole"])
        for c in cl:
            c = dict(c, start=fr(t))
            if c["kind"] == "ia":
                c["file"], c["name"] = rush_file(c["key"]), ia_name(c["key"])
                if prev_kind == "sc":
                    add_sfx("souffle", t - 0.12, "souffle (coupe)")
            clips.append(c)
            prev_kind = c["kind"]
            t += c["out"] - c["in"]
        seg1 = t
        if txt == "FIN":
            end = max(seg1, fr(speech1 + 1.0))
            if end > seg1 + 0.01:
                clips.append({"kind": "still", "file": hold, "name": "IA 10 · dernière image (tenue)", "start": fr(seg1), "end": end})
            end_card = {"start": fr(seg0), "end": end}
            add_sfx("pieces", seg0 + 0.95, "pièces (prix)")
            t = end
        elif txt and txt.startswith("LISTE:"):
            lines = txt[6:].split("|")
            on = [speech0 + (o - r["debut_parole"]) for o in vo_onsets(r["norm"])]
            on = [o for o in on if speech0 + 0.3 < o < speech1][:len(lines) - 1]
            step = (on[-1] - speech0) / (len(lines) - 1) if len(on) == len(lines) - 1 else (speech1 - speech0) / len(lines)
            texts.append({"text": "\r".join(lines), "start": fr(speech0 - 0.1), "end": fr(seg1 - 0.1), "delay": round(step, 2),
                          "pos": [540, 600], "name": "Texte · liste « 0 pub… »"})
            for i in range(len(lines)):
                add_sfx("coche", speech0 - 0.1 + i * step, f"coche {i + 1}")
        elif txt:
            texts.append({"text": txt, "start": fr(seg0 + 0.15), "end": fr(seg1 - 0.08), "delay": 0, "pos": [540, 380],
                          "name": "Texte · " + txt.replace("\r", " ")})
            add_sfx("papier", seg0 + 0.15, "papier (texte)")
    music = {"file": f(ROOT / "assets" / "audio" / S["music"]), "start": 0, "end": t, "db": LEVELS["musique"], "fade_out": 1.6}
    return {"name": S["name"], "dur": t, "clips": clips, "texts": texts, "voice": voice, "sfx": sfx, "music": music,
            "kling_db": LEVELS["kling_sous_voix"], "end_card": dict(end_card, accroche=S["accroche"], icon=ico),
            "markers": [{"a": v["start"], "b": v["start"] + v["dur"], "name": v["name"][3:6].strip(), "comments": v["name"]} for v in voice]}


def spec():
    OUT.mkdir(parents=True, exist_ok=True)
    vo, ico, hold = prepare_media()
    sfx_peaks = {f(p): peak_db(p) for files, _ in SFX.values() for p in files}
    seqs = []
    der, t = [], 0.0
    for k in RUSH:
        fl = rush_file(k)
        d = fr(probe(fl))
        der.append({"kind": "ia", "key": k, "file": fl, "name": ia_name(k), "in": 0, "out": d, "start": fr(t)})
        t += d
    seqs.append({"name": "00 Dérushage · plans IA", "dur": t, "clips": der, "texts": [], "voice": [], "sfx": [], "music": None,
                 "kling_db": 0, "end_card": None,
                 "markers": [{"a": c["start"], "b": c["start"] + c["out"], "name": c["name"], "comments": ""} for c in der]})
    tz, t = [], 0.0
    for c in TEASER:
        tz.append(dict(c, start=fr(t), file=rush_file(c["key"]), name=ia_name(c["key"])))
        t += c["out"] - c["in"]
    pk = SFX["pieces"][0][0]
    seqs.append({"name": "01 Bande-annonce IA (cut, sans voix)", "dur": t, "clips": tz, "texts": [], "voice": [],
                 "sfx": [{"file": f(pk), "start": fr(t - 5.0 + 0.95), "dur": round(probe(pk), 3),
                          "db": round(SFX["pieces"][1] - sfx_peaks[f(pk)], 1), "name": "SFX pièces (prix)"}],
                 "music": {"file": f(ROOT / "assets" / "audio" / "mus-boss.mp3"), "start": 0, "end": t, "db": -8, "fade_out": 1.6},
                 "kling_db": LEVELS["kling_seul"], "end_card": {"start": fr(t - 5.0), "end": t, "accroche": "Du CP au CM2", "icon": ico},
                 "markers": []})
    for S in SCRIPTS:
        seqs.append(build_script(S, vo, ico, hold, sfx_peaks))
    for i, s in enumerate(seqs):
        s["xml"] = seq_xml(s["name"], i)
    mg = OUT / "mogrt"
    sp = {"project": f(PROJ), "seqs": seqs, "screencasts": sorted(f(p) for p in SC.glob("*.mp4")),
          "rushes": [{"file": rush_file(k), "name": ia_name(k)} for k in RUSH],
          "music": sorted(f(p) for p in (ROOT / "assets" / "audio").glob("mus-*.mp3")),
          "voice": sorted(r["norm"] for r in vo.values()),
          "sfx": sorted({x["file"] for s in seqs for x in s["sfx"]}),
          "images": [ico, hold],
          "mogrt_texte": f(mg / "Moussaillon Texte.mogrt"), "mogrt_fin": f(mg / "Moussaillon Fin.mogrt"), "W": W, "H": H}
    (OUT / "spec.js").write_text("var SPEC = " + json.dumps(sp, ensure_ascii=False, indent=1) + ";\n", encoding="utf-8")
    shutil.copy(Path(__file__).with_suffix(".jsx"), OUT / "build.jsx")
    for s in seqs:
        print(f"{s['name']} : {s['dur']:.2f} s, {len(s['clips'])} plans, {len(s['texts'])} textes, {len(s['voice'])} répliques, {len(s['sfx'])} bruitages")
    return sp


def run_jsx(jsx, var, timeout=900):
    """Exécute un script dans Premiere par BridgeTalk depuis After Effects (même principe que montage-xml/ppro_run.py).
    Différence : After Effects 2027 en -noui ne transmet rien (fermé avant l envoi, ou script ignoré) : il tourne avec son interface,
    le relais attend donc la réponse de Premiere (BridgeTalk.pump) avant de finir."""
    import time
    jsx = Path(jsx).resolve()
    log = jsx.with_suffix(".log")
    log.unlink(missing_ok=True)
    afx = sorted(Path(r"C:/Program Files/Adobe").glob("Adobe After Effects 20*/Support Files/AfterFX.exe"))[-1]
    J = lambda x: json.dumps(f(x), ensure_ascii=False)
    body = f"var LOG_PATH = {J(log)}; " + "".join(f"var {k} = {J(v)}; " for k, v in var.items()) + f"$.evalFile(new File({J(jsx)})); \"ok\";"
    bt = OUT / "_bt_relais.jsx"
    bt.write_text(f"""(function(){{ var fini = false, bt = new BridgeTalk(); bt.target = "premierepro";
bt.body = {json.dumps(body, ensure_ascii=False)};
bt.onResult = function(){{ fini = true; }};
bt.onError = function(e){{ var l = new File({J(log)}); l.encoding = "UTF-8"; l.open("a"); l.writeln("BridgeTalk : " + e.body); l.writeln("OK fin"); l.close(); fini = true; }};
bt.send({timeout});
var t0 = new Date().getTime(); while (!fini && new Date().getTime() - t0 < {timeout * 1000}) {{ BridgeTalk.pump(); $.sleep(200); }}
}})();""", encoding="utf-8")
    watcher = subprocess.Popen(["powershell", "-NoProfile", "-ExecutionPolicy", "Bypass", "-File", str(KIT / "dialogs.ps1"),
                                "-Log", str(OUT / "dialogs.log"), "-Seconds", str(timeout + 60)])
    try:
        subprocess.Popen([str(afx), "-r", str(bt)])        # avec interface : en -noui, After Effects 2027 ne lance plus le script
        t0 = time.time()
        while time.time() - t0 < timeout:
            if log.exists() and "OK fin" in log.read_text(encoding="utf-8", errors="replace"):
                break
            time.sleep(2)
        out = log.read_text(encoding="utf-8", errors="replace") if log.exists() else "PAS DE RÉPONSE de Premiere"
        print(out)
        return out
    finally:
        watcher.terminate()


def ps(cmd):
    return subprocess.run(["powershell", "-NoProfile", "-Command", cmd], capture_output=True, text=True).stdout.strip()


def premiere_restart():
    """Ferme After Effects et Premiere (seul ce projet y est ouvert) et rouvre le projet comme un double-clic."""
    import time
    subprocess.run(["taskkill", "/IM", "AfterFX.exe", "/F"], capture_output=True)
    subprocess.run(["taskkill", "/IM", "Adobe Premiere Pro.exe", "/F"], capture_output=True)
    time.sleep(6)
    ps(f'Invoke-Item "{PROJ}"')
    for _ in range(80):
        if "Moussaillon_pub" in ps("(Get-Process | Where-Object { $_.ProcessName -match 'Premiere' }).MainWindowTitle"):
            break
        time.sleep(3)
    time.sleep(8)


def fresh_project():
    """Projet neuf : copie d'un projet vide au format Premiere 2027 (OUT/amorce_2027.prproj), ouvert comme un double-clic.
    L'amorce 2026 ne sert plus : sa conversion par Premiere 2027 laisse un projet où les imports échouent sans erreur."""
    import time
    am = OUT / "amorce_2027.prproj"
    if not am.exists():
        raise SystemExit(f"amorce absente : {am} (enregistrer un projet vide depuis Premiere 2027 sous ce nom)")
    subprocess.run(["taskkill", "/IM", "AfterFX.exe", "/F"], capture_output=True)
    subprocess.run(["taskkill", "/IM", "Adobe Premiere Pro.exe", "/F"], capture_output=True)
    time.sleep(5)
    for p in (PROJ, PROJ.with_suffix(".prin")):
        if p.exists():
            p.unlink()
    shutil.copy(am, PROJ)
    ps(f'Invoke-Item "{PROJ}"')
    for _ in range(100):
        if PROJ.stem in ps("(Get-Process | Where-Object { $_.ProcessName -match 'Premiere' }).MainWindowTitle"):
            break
        time.sleep(3)
    time.sleep(10)


def build(steps, proj):
    """Étape « prep » puis une séquence par appel ; une étape sans « OK fin » (Premiere bloqué) : redémarrage, 2e essai."""
    for n, st in enumerate(steps):
        # une étape lancée juste après une autre restait bloquée (7 min perdues à chaque fois) : Premiere neuf avant chacune
        if st != "prep":
            premiere_restart()
        for essai in (1, 2):
            subprocess.run(["taskkill", "/IM", "AfterFX.exe", "/F"], capture_output=True)   # relais neuf à chaque étape
            var = {"SPEC_PATH": f(OUT / "spec.js"), "PROJ_PATH": proj, "STEP": str(st)}
            print(f"étape {st}, essai {essai}", flush=True)
            out = run_jsx(OUT / "build.jsx", var, timeout=420 if st != "prep" else 300)
            if "OK fin" in out and "ERREUR" not in out:
                break
            print(f"étape {st} : échec (essai {essai}), redémarrage de Premiere", flush=True)
            if st == "prep":
                fresh_project()
            else:
                premiere_restart()


if __name__ == "__main__":
    sp = spec()
    if "--build" in sys.argv:
        i = sys.argv.index("--build")
        steps = sys.argv[i + 1].split(",") if len(sys.argv) > i + 1 else ["prep"] + [str(k) for k in range(len(sp["seqs"]))]
        if steps[0] == "prep":
            fresh_project()
        build(steps, f(PROJ))
