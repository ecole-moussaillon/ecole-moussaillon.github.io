#!/usr/bin/env python3
"""Séquences Premiere des pubs Moussaillon en XML (format Final Cut Pro 7 « xmeml », importé nativement par Premiere :
Fichier > Importer). Sert quand le pilotage de Premiere par script ne répond plus : un seul import, aucun script.

    python tools/pub-xml.py 3 4 5      # rangs des séquences dans la fiche (défaut : toutes)

Lit Pub/_premiere/spec.js (tools/premiere-pub.py) et écrit Pub/_premiere/Moussaillon_sequences.xml.
Pistes : V1 images (plans IA, captures du jeu, dernière image tenue) ;
A1-A2 son des plans IA (stéréo), A3-A4 voix off (stéréo), A5-A6 musique (stéréo), A7 bruitages (mono).
Sans titres : Pierre les pose lui-même. Les répliques sont repérées par des marqueurs de séquence.
"""
import json, subprocess, sys
from pathlib import Path
from urllib.parse import quote
from xml.sax.saxutils import escape

PUB = Path("C:/Users/p.rouby/Desktop/Moussaillon/Pub")
SPEC = PUB / "_premiere" / "spec.js"
OUT = PUB / "_premiere" / "Moussaillon_sequences.xml"
FPS, W, H = 24, 1080, 1920
RATE = f"<rate><timebase>{FPS}</timebase><ntsc>FALSE</ntsc></rate>"


def F(t):
    return int(round(t * FPS))


def lin(db):
    return f"{10 ** (db / 20):.6f}"


_probe, _ids = {}, {}


def probe(path):
    if path not in _probe:
        o = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "stream=codec_type,channels,sample_rate,r_frame_rate:format=duration",
                           "-of", "json", path], capture_output=True, text=True).stdout
        j = json.loads(o)
        v = next((s for s in j["streams"] if s["codec_type"] == "video"), None)
        a = next((s for s in j["streams"] if s["codec_type"] == "audio"), None)
        dur = float(j.get("format", {}).get("duration") or 0)
        _probe[path] = {"video": v is not None, "audio": a, "dur": dur, "still": path.lower().endswith(".png")}
    return _probe[path]


def file_el(path):
    """Élément <file> : complet la première fois, simple référence ensuite."""
    if path in _ids:
        return f'<file id="{_ids[path]}"/>'
    fid = _ids[path] = f"file-{len(_ids) + 1}"
    p = probe(path)
    url = "file://localhost/" + quote(path.replace("\\", "/"), safe="/:").replace(":", "%3a", 1)
    media = ""
    if p["video"]:
        media += f"<video><samplecharacteristics><width>{W}</width><height>{H}</height></samplecharacteristics></video>"
    if p["audio"]:
        media += (f"<audio><samplecharacteristics><depth>16</depth><samplerate>{p['audio']['sample_rate']}</samplerate>"
                  f"</samplecharacteristics><channelcount>{p['audio']['channels']}</channelcount></audio>")
    dur = F(p["dur"]) if p["dur"] else F(3600)
    return (f'<file id="{fid}"><name>{escape(Path(path).name)}</name><pathurl>{url}</pathurl>{RATE}'
            f"<duration>{dur}</duration><media>{media}</media></file>")


def levels(keys):
    """Filtre « Audio Levels » : [(image relative au plan, gain en dB)] ; une seule valeur = niveau fixe."""
    if len(keys) == 1:
        val = f"<value>{lin(keys[0][1])}</value>"
    else:
        val = "".join(f"<keyframe><when>{w}</when><value>{lin(d)}</value></keyframe>" for w, d in keys)
    return ("<filter><effect><name>Audio Levels</name><effectid>audiolevels</effectid><effectcategory>audiolevels</effectcategory>"
            "<effecttype>audiolevels</effecttype><mediatype>audio</mediatype><parameter><parameterid>level</parameterid>"
            f"<name>Level</name><valuemin>0</valuemin><valuemax>3.98109</valuemax>{val}</parameter></effect></filter>")


def blur(radius):
    return ("<filter><effect><name>Gaussian Blur</name><effectid>Gaussian Blur</effectid><effectcategory>Blur</effectcategory>"
            "<effecttype>filter</effecttype><mediatype>video</mediatype><parameter><parameterid>radius</parameterid>"
            f"<name>Radius</name><valuemin>0</valuemin><valuemax>100</valuemax><value>{radius}</value></parameter></effect></filter>")


class Seq:
    def __init__(self):
        self.n = 0

    def item(self, name, path, start, end, src_in, kind, ch=1, filt=""):
        self.n += 1
        p = probe(path)
        dur = F(p["dur"]) if p["dur"] else end - start + src_in
        st = f"<sourcetrack><mediatype>audio</mediatype><trackindex>{ch}</trackindex></sourcetrack>" if kind == "audio" else ""
        still = "<stillframe>TRUE</stillframe>" if p["still"] else ""
        return (f'<clipitem id="clipitem-{self.n}"><name>{escape(name)}</name><enabled>TRUE</enabled><duration>{dur}</duration>'
                f"{RATE}<start>{start}</start><end>{end}</end><in>{src_in}</in><out>{src_in + end - start}</out>{still}"
                f"{file_el(path)}{st}{filt}</clipitem>")


def track(items, kind, explode=None):
    attrs = ""
    if explode is not None:
        attrs = f' currentExplodedTrackIndex="{explode}" totalExplodedTrackCount="2" premiereTrackType="Stereo"'
    elif kind == "audio":
        attrs = ' premiereTrackType="Mono"'
    return f"<track{attrs}>{''.join(items)}<enabled>TRUE</enabled><locked>FALSE</locked></track>"


def sequence(S, sid):
    q = Seq()
    clips = sorted(S["clips"], key=lambda c: c["start"])
    total = F(S["dur"])
    v1, k = [], ([], [])
    for i, c in enumerate(clips):
        a = F(c["start"])
        b = F(clips[i + 1]["start"]) if i + 1 < len(clips) else total
        if b <= a:
            continue
        src_in = 0 if c["kind"] == "still" else F(c["in"])
        filt = blur(round(c["blur"] / 3)) if c.get("blur") else ""
        v1.append(q.item(c["name"], c["file"], a, b, src_in, "video", filt=filt))
        if c["kind"] == "ia" and probe(c["file"])["audio"]:
            for j in (0, 1):
                k[j].append(q.item(c["name"], c["file"], a, b, src_in, "audio", j + 1, levels([(0, S.get("kling_db") or 0)])))
    vo = ([], [])
    for v in S["voice"]:
        a = F(v["start"])
        for j in (0, 1):
            vo[j].append(q.item(v["name"], v["file"], a, a + F(v["dur"]), 0, "audio", j + 1))
    mu = ([], [])
    M = S.get("music")
    if M:
        a, b = F(M["start"]), F(M["end"])
        n = b - a
        keys = [(0, M["db"] - 20), (F(0.4), M["db"]), (n - F(M["fade_out"]), M["db"]), (n - 1, -80)]
        for j in (0, 1):
            mu[j].append(q.item("Musique · " + Path(M["file"]).name, M["file"], a, b, 0, "audio", j + 1, levels(keys)))
    fx = []
    for s in S["sfx"]:
        a = F(s["start"])
        fx.append(q.item(s["name"], s["file"], a, a + max(1, F(s["dur"])), 0, "audio", 1, levels([(0, s["db"])])))
    marks = "".join(f"<marker><name>{escape(m['name'])}</name><comment>{escape(m['comments'])}</comment>"
                    f"<in>{F(m['a'])}</in><out>{F(m['b'])}</out></marker>" for m in S.get("markers", []))
    fmt = (f"<format><samplecharacteristics>{RATE}<width>{W}</width><height>{H}</height><anamorphic>FALSE</anamorphic>"
           "<pixelaspectratio>square</pixelaspectratio><fielddominance>none</fielddominance></samplecharacteristics></format>")
    audio = (track(k[0], "audio", 0) + track(k[1], "audio", 1) + track(vo[0], "audio", 0) + track(vo[1], "audio", 1)
             + track(mu[0], "audio", 0) + track(mu[1], "audio", 1) + track(fx, "audio"))
    return (f'<sequence id="sequence-{sid}"><name>{escape(S["name"])}</name><duration>{total}</duration>{RATE}'
            f"<media><video>{fmt}{track(v1, 'video')}</video><audio><numOutputChannels>2</numOutputChannels>"
            f"<format><samplecharacteristics><depth>16</depth><samplerate>48000</samplerate></samplecharacteristics></format>"
            f"{audio}</audio></media>{marks}</sequence>")


def main():
    s = SPEC.read_text(encoding="utf-8")
    sp = json.loads(s[s.index("{"):s.rindex("}") + 1])
    which = [int(a) for a in sys.argv[1:] if a.isdigit()] or list(range(len(sp["seqs"])))
    seqs = "".join(sequence(sp["seqs"][i], n + 1) for n, i in enumerate(which))
    OUT.write_text('<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE xmeml>\n<xmeml version="4">'
                   f"<project><name>Moussaillon pubs</name><children>{seqs}</children></project></xmeml>\n", encoding="utf-8")
    for i in which:
        print(sp["seqs"][i]["name"])
    print("->", OUT)


if __name__ == "__main__":
    main()
