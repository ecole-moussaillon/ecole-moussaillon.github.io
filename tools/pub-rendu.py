#!/usr/bin/env python3
"""Rendu direct (ffmpeg + Pillow) des pubs Moussaillon, sans Premiere, à partir de la fiche Pub/_premiere/spec.js
écrite par tools/premiere-pub.py (mêmes plans, temps, voix, musique, bruitages, textes et carton de fin).

    python tools/pub-rendu.py            # les 5 vidéos (bande-annonce + scripts A à D)
    python tools/pub-rendu.py 2 4        # seulement les séquences 2 et 4 de la fiche

Sortie : Pub/Exports/*.mp4 (1080×1920, 24 i/s, H.264 + AAC, -14 LUFS, crête ≤ -1,5 dBTP).
"""
import json, shutil, subprocess, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageFont

PUB = Path("C:/Users/p.rouby/Desktop/Moussaillon/Pub")
SPEC = PUB / "_premiere" / "spec.js"
WORK = PUB / "_rendu"
EXP = PUB / "Exports"
W, H, FPS = 1080, 1920, 24
FONTS = Path("C:/Windows/Fonts")
CREAM, GOLD, WOOD, INK = (255, 243, 214), (245, 196, 81), (42, 22, 12), (28, 15, 8)
OUTNAME = {"01": "Moussaillon_bande-annonce-IA", "Script A": "Moussaillon_A_le-bon-ecran",
           "Script B": "Moussaillon_B_le-programme", "Script C": "Moussaillon_C_zero-piege",
           "Script D": "Moussaillon_D_vous-gardez-la-barre"}


def font(name, size):
    return ImageFont.truetype(str(FONTS / f"{name}.ttf"), size)


def run(cmd):
    r = subprocess.run(cmd, capture_output=True, text=True, errors="replace")
    if r.returncode:
        sys.exit("ffmpeg : " + r.stderr[-2500:])
    return r


def fr(t):
    return round(t * FPS)


# ---------- images des textes ----------

def plate_text(lines, size=68, fnt="Cinzel-Bold", fill=CREAM, bg=WOOD, border=GOLD, pad=(80, 46), alpha=230):
    """Étiquette de bois liserée d'or, texte crème centré : image RGBA plein cadre, centrée sur (0,0) relatif."""
    f = font(fnt, size)
    lh = int(size * 1.28)
    widths = [f.getbbox(l)[2] - f.getbbox(l)[0] for l in lines]
    tw, th = max(widths), lh * len(lines)
    pw, ph = tw + 2 * pad[0], th + 2 * pad[1]
    im = Image.new("RGBA", (pw + 40, ph + 40), (0, 0, 0, 0))
    sh = Image.new("RGBA", im.size, (0, 0, 0, 0))
    ImageDraw.Draw(sh).rounded_rectangle((24, 28, pw + 20, ph + 24), 30, fill=(0, 0, 0, 120))
    im.alpha_composite(sh.filter(ImageFilter.GaussianBlur(10)))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((20, 20, pw + 20, ph + 20), 30, fill=border + (255,))
    d.rounded_rectangle((26, 26, pw + 14, ph + 14), 25, fill=bg + (alpha,))
    for i, l in enumerate(lines):
        y = 20 + pad[1] + i * lh + lh // 2
        d.text((20 + pw // 2, y), l, font=f, fill=fill + (255,), anchor="mm")
    return im


def frame_with(im, cx, cy):
    fr_ = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    fr_.alpha_composite(im, (int(cx - im.width / 2), int(cy - im.height / 2)))
    return fr_


def list_plate(lines, k, size=60):
    """Liste « 0 pub… » : toutes les lignes réservent leur place, seules les k premières sont écrites."""
    f = font("Cinzel-Bold", size)
    lh = int(size * 1.45)
    tw = max(f.getbbox("✓ " + l)[2] for l in lines)
    pad = (70, 44)
    pw, ph = tw + 2 * pad[0], lh * len(lines) + 2 * pad[1]
    im = Image.new("RGBA", (pw + 40, ph + 40), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((20, 20, pw + 20, ph + 20), 30, fill=GOLD + (255,))
    d.rounded_rectangle((26, 26, pw + 14, ph + 14), 25, fill=WOOD + (230,))
    for i, l in enumerate(lines[:k]):
        y = 20 + pad[1] + i * lh + lh // 2
        d.text((20 + pad[0], y), l, font=f, fill=CREAM + (255,), anchor="lm")
    return im


def end_card_layers(accroche, icon):
    """Carton de fin : voile + icône + titre + sous-titre + accroche + pastille prix + store, une image par élément
    (révélation décalée), avec le même étagement que le modèle After Effects « Moussaillon Fin »."""
    out = []
    veil = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    vd = ImageDraw.Draw(veil)
    for y in range(0, 1250):
        a = 200 if y < 700 else int(200 * (1 - (y - 700) / 550) ** 1.6)
        vd.line([(0, y), (W, y)], fill=(0, 0, 0, a))
    out.append(("veil", veil, 0.0))
    ic = Image.open(icon).convert("RGBA").resize((250, 250), Image.LANCZOS)
    out.append(("icon", frame_with(ic, 540, 300), 0.05))
    def txt(s, fnt, size, col, cy, stroke=3):
        f = font(fnt, size)
        im = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        ImageDraw.Draw(im).text((540, cy), s, font=f, fill=col + (255,), anchor="mm",
                                stroke_width=stroke, stroke_fill=(20, 10, 5, 200))
        return im
    out.append(("titre", txt("Moussaillon", "PirataOne-Regular", 168, GOLD, 545, 4), 0.15))
    out.append(("sous", txt("L'école pirate", "Cinzel-Bold", 62, CREAM, 670), 0.4))
    acc = accroche.split("\r")
    y = 775
    acc_im = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    for l in acc:
        acc_im.alpha_composite(txt(l, "Cinzel-Bold", 44, CREAM, y))
        y += 58
    out.append(("accroche", acc_im, 0.65))
    py = y + 52
    prix = plate_text(["4,99 €, une seule fois"], size=54, fnt="Cinzel-Black", fill=INK, bg=GOLD, border=GOLD,
                      pad=(56, 26), alpha=255)
    out.append(("prix", frame_with(prix, 540, py), 0.9))
    out.append(("store", txt("Sur l'App Store", "Cinzel-Bold", 42, CREAM, py + 100), 1.15))
    return out


# ---------- vidéo ----------

def video_track(S, tag):
    """Plans bout à bout, découpés à l'image près (chaque plan dure jusqu'au début du suivant)."""
    clips = sorted(S["clips"], key=lambda c: c["start"])
    total = fr(S["dur"])
    parts = []
    for i, c in enumerate(clips):
        a = fr(c["start"])
        b = fr(clips[i + 1]["start"]) if i + 1 < len(clips) else total
        n = b - a
        if n <= 0:
            continue
        seg = WORK / f"{tag}_v{i:02d}.mp4"
        vf = f"scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},fps={FPS},setsar=1"
        if c.get("blur"):
            vf += f",gblur=sigma={c['blur'] / 3:.1f}"
        vf += ",tpad=stop_mode=clone:stop_duration=2"
        if c["kind"] == "still":
            src = ["-loop", "1", "-i", str(PUB / "_premiere" / "IA-10-derniere-image.png")]
        else:
            src = ["-ss", f"{c['in']:.3f}", "-i", c["file"]]
        run(["ffmpeg", "-y", "-v", "error", *src, "-vf", vf, "-frames:v", str(n), "-an",
             "-c:v", "libx264", "-preset", "veryfast", "-crf", "12", "-pix_fmt", "yuv420p", str(seg)])
        parts.append(seg)
    lst = WORK / f"{tag}_list.txt"
    lst.write_text("".join(f"file '{p.as_posix()}'\n" for p in parts), encoding="utf-8")
    base = WORK / f"{tag}_base.mp4"
    run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", str(lst), "-c", "copy", str(base)])
    return base


def overlays(S, tag):
    """(png, début, durée, fondu entrant, fondu sortant) pour les textes et le carton de fin."""
    ov = []
    for j, t in enumerate(S["texts"]):
        lines = t["text"].split("\r")
        d = t["end"] - t["start"]
        if t.get("delay"):
            for k in range(1, len(lines) + 1):
                st = t["start"] + (k - 1) * t["delay"]
                en = t["start"] + k * t["delay"] if k < len(lines) else t["end"]
                p = WORK / f"{tag}_t{j}_{k}.png"
                frame_with(list_plate(lines, k), t["pos"][0], t["pos"][1]).save(p)
                ov.append((p, st, en - st, 0.2 if k == 1 else 0.0, 0.2 if k == len(lines) else 0.0))
        else:
            p = WORK / f"{tag}_t{j}.png"
            frame_with(plate_text(lines), t["pos"][0], t["pos"][1]).save(p)
            ov.append((p, t["start"], d, 0.25, 0.2))
    E = S.get("end_card")
    if E:
        for name, im, off in end_card_layers(E["accroche"], E["icon"]):
            p = WORK / f"{tag}_fin_{name}.png"
            im.save(p)
            ov.append((p, E["start"] + off, E["end"] - E["start"] - off, 0.35, 0.0))
    return ov


# ---------- son ----------

def audio_track(S, tag):
    ins, fl, labels = [], [], []
    def add(args):
        ins.extend(args)
        return len([a for a in ins if a == "-i"]) - 1
    dur = S["dur"]
    kdb = S.get("kling_db") or 0
    clips = sorted(S["clips"], key=lambda c: c["start"])
    for i, c in enumerate(clips):
        if c["kind"] != "ia" or not kdb:
            continue
        nxt = clips[i + 1]["start"] if i + 1 < len(clips) else dur
        ln = nxt - c["start"]
        k = add(["-ss", f"{c['in']:.3f}", "-t", f"{ln:.3f}", "-i", c["file"]])
        ms = int(c["start"] * 1000)
        fl.append(f"[{k}:a]aformat=sample_rates=48000:channel_layouts=stereo,volume={kdb}dB,"
                  f"afade=t=in:d=0.03,afade=t=out:st={max(ln - 0.06, 0):.3f}:d=0.06,adelay={ms}|{ms}[k{i}]")
        labels.append(f"[k{i}]")
    for i, v in enumerate(S["voice"]):
        k = add(["-i", v["file"]])
        ms = int(v["start"] * 1000)
        fl.append(f"[{k}:a]aformat=sample_rates=48000:channel_layouts=stereo,adelay={ms}|{ms}[v{i}]")
        labels.append(f"[v{i}]")
    for i, s in enumerate(S["sfx"]):
        k = add(["-i", s["file"]])
        ms = int(s["start"] * 1000)
        fl.append(f"[{k}:a]aformat=sample_rates=48000:channel_layouts=stereo,volume={s['db']}dB,adelay={ms}|{ms}[s{i}]")
        labels.append(f"[s{i}]")
    M = S.get("music")
    if M:
        k = add(["-stream_loop", "-1", "-i", M["file"]])
        ln = M["end"] - M["start"]
        fo = M.get("fade_out", 1.6)
        fl.append(f"[{k}:a]aformat=sample_rates=48000:channel_layouts=stereo,atrim=0:{ln:.3f},asetpts=N/SR/TB,"
                  f"volume={M['db']}dB,afade=t=in:d=0.4,afade=t=out:st={ln - fo:.3f}:d={fo}[m]")
        labels.append("[m]")
    fl.append("".join(labels) + f"amix=inputs={len(labels)}:normalize=0:dropout_transition=0,"
              f"atrim=0:{dur:.3f},apad=whole_dur={dur:.3f}[mix]")
    raw = WORK / f"{tag}_mix.wav"
    run(["ffmpeg", "-y", "-v", "error", *ins, "-filter_complex", ";".join(fl), "-map", "[mix]",
         "-ar", "48000", "-c:a", "pcm_s24le", str(raw)])
    # normalisation en deux passes : -14 LUFS intégrés, crête vraie -1,5 dBTP
    err = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(raw), "-af",
                          "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"],
                         capture_output=True, text=True, errors="replace").stderr
    m = json.loads(err[err.rindex("{"):err.rindex("}") + 1])
    out = WORK / f"{tag}_audio.wav"
    run(["ffmpeg", "-y", "-v", "error", "-i", str(raw), "-af",
         f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:"
         f"measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true,"
         f"aresample=48000", "-c:a", "pcm_s24le", str(out)])
    return out


def render(S):
    key = next(k for k in OUTNAME if S["name"].startswith(k))
    tag = OUTNAME[key].split("_", 1)[1]
    base = WORK / f"{tag}_base.mp4"
    if "--reprendre" not in sys.argv or not base.exists():
        base = video_track(S, tag)
    aud = audio_track(S, tag)
    ov = overlays(S, tag)
    # Les textes et le carton de fin sont composés image par image en Python (une seule couche RGBA, envoyée à
    # ffmpeg par un tube) : une entrée ffmpeg par élément faisait s'enliser le rendu dès une douzaine d'éléments.
    items = []
    for p, st, d, fi, fo in ov:
        im = Image.open(p).convert("RGBA")
        x0, y0, x1, y1 = im.getbbox()
        items.append((im.crop((x0, y0, x1, y1)), (x0, y0), st, d, fi, fo))
    n = fr(S["dur"])
    EXP.mkdir(exist_ok=True)
    out = EXP / f"{OUTNAME[key]}.mp4"
    log = WORK / f"{tag}_ffmpeg.log"
    with open(log, "w") as lf:
        pr = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-i", str(base), "-i", str(aud),
                               "-f", "rawvideo", "-pix_fmt", "rgba", "-s", f"{W}x{H}", "-framerate", str(FPS), "-i", "pipe:0",
                               "-filter_complex", "[0:v][2:v]overlay=0:0:format=auto,format=yuv420p[vout]",
                               "-map", "[vout]", "-map", "1:a", "-r", str(FPS), "-c:v", "libx264", "-preset", "slow",
                               "-crf", "17", "-profile:v", "high", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "256k",
                               "-t", f"{S['dur']:.3f}", "-movflags", "+faststart", str(out)],
                              stdin=subprocess.PIPE, stderr=lf)
        cache, faded = {}, {}
        for f in range(n):
            t = f / FPS
            state = []
            for i, (im, xy, st, d, fi, fo) in enumerate(items):
                if not (st <= t < st + d):
                    continue
                a = 1.0
                if fi:
                    a = min(a, (t - st) / fi)
                if fo:
                    a = min(a, (st + d - t) / fo)
                state.append((i, round(max(0.0, min(1.0, a)) * 24)))
            key_ = tuple(state)
            if key_ not in cache:
                fr_ = Image.new("RGBA", (W, H), (0, 0, 0, 0))
                for i, q in state:
                    im, xy = items[i][0], items[i][1]
                    if q < 24:
                        if (i, q) not in faded:
                            al = im.getchannel("A").point(lambda v, k=q / 24: int(v * k))
                            c2 = im.copy(); c2.putalpha(al); faded[(i, q)] = c2
                        im = faded[(i, q)]
                    fr_.alpha_composite(im, xy)
                if len(cache) > 400:
                    cache.clear()
                cache[key_] = fr_.tobytes()
            pr.stdin.write(cache[key_])
        pr.stdin.close()
        rc = pr.wait()
    if rc:
        sys.exit("ffmpeg : " + log.read_text(errors="replace")[-2500:])
    return out


def main():
    s = SPEC.read_text(encoding="utf-8")
    sp = json.loads(s[s.index("{"):s.rindex("}") + 1])
    WORK.mkdir(exist_ok=True)
    which = [int(a) for a in sys.argv[1:] if a.isdigit()] or [i for i, q in enumerate(sp["seqs"]) if any(q["name"].startswith(k) for k in OUTNAME)]
    for i in which:
        S = sp["seqs"][i]
        print(f"{S['name']} …", flush=True)
        print("  ->", render(S), flush=True)


if __name__ == "__main__":
    main()
