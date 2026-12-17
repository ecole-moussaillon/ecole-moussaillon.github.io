# Voix françaises en série avec Chatterbox Multilingual (sur la machine, sans compte ni clé).
# Usage : VO_REF=<extrait de voix de référence, hors du dépôt> python tools/vo-chatterbox.py <liste.json> <dossier de suivi>
#   liste.json : [{"f": "<chemin du mp3 à écrire>", "t": "<texte>"}, …]
# Chaque clip est contrôlé par reconnaissance vocale (Whisper) : jusqu'à 5 essais, on garde le meilleur.
#   - validé  : écrit à l'endroit demandé ;
#   - douteux : écrit dans <suivi>/douteux/ pour écoute, le jeu garde alors sa voix de synthèse.
# Le journal <suivi>/journal.jsonl permet de reprendre une série interrompue (--refaire-douteux pour retenter).
# Mots isolés (1 ou 2 mots) : le modèle invente autour d'un mot seul ; on lui fait dire « Mot. Voilà le mot. »
# et on coupe au premier silence.
import json, sys, io, os, re, difflib, unicodedata, warnings, logging, subprocess, tempfile
import torch, torchaudio as ta, whisper
from num2words import num2words
warnings.filterwarnings('ignore'); logging.disable(logging.WARNING)
from chatterbox.mtl_tts import ChatterboxMultilingualTTS

LISTE, SUIVI = sys.argv[1], sys.argv[2]
REF = os.environ['VO_REF']
REDO = '--refaire-douteux' in sys.argv
ESSAIS, SEUIL, SEUIL_MOT = 5, 0.90, 0.80
os.makedirs(f'{SUIVI}/douteux', exist_ok=True)
JOURNAL = f'{SUIVI}/journal.jsonl'
fait = {}
if os.path.exists(JOURNAL):
    for l in io.open(JOURNAL, encoding='utf-8'):
        if l.strip(): r = json.loads(l); fait[r['f']] = r
items = json.load(io.open(LISTE, encoding='utf-8'))
todo = [x for x in items if not (x['f'] in fait and (fait[x['f']]['etat'] == 'ok' and os.path.exists(x['f']) or fait[x['f']]['etat'] == 'douteux' and not REDO))]
print(len(items), 'textes,', len(todo), 'à faire', flush=True)
if not todo: sys.exit(0)

m = ChatterboxMultilingualTTS.from_pretrained(device='cuda'); W = whisper.load_model('small', device='cuda'); SR = m.sr

def norm(t):
    t = unicodedata.normalize('NFD', nombres(t).lower().replace('œ', 'oe')); t = ''.join(c for c in t if unicodedata.category(c) != 'Mn')
    # fins de mots muettes : « ajouter » et « ajoutez » s'entendent pareil, la reconnaissance vocale choisit au hasard
    return [re.sub(r'(?<=[a-z]{3})(er|ez|ent|es|e|s|t|x)$', '', x) or x for x in re.sub(r'[^a-z0-9 ]', ' ', t).split()]
def nombres(t): return re.sub(r'\d+', lambda x: num2words(int(x.group()), lang='fr'), t)
SONS = {'ch': 'che', 'oi': 'oua', 'gn': 'gne', 'ph': 'fe', 'qu': 'ke', 'au': 'o', 'ai': 'è'}
LETTRES = dict(zip('ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'a bé cé dé eu effe gé hache i ji ka elle emme enne o pé ku erre esse té u vé double-vé ixe i-grec zède'.split()))
def dire(t):
    # ce qui est dit, pas ce qui est écrit : sons entre guillemets, deux-points final, points de suspension, nombres
    t = re.sub(r'« ?([a-z]{1,2}) ?»', lambda x: SONS.get(x.group(1), x.group(1)), t)
    # lettres seules : le modèle avale ou déforme « D », « E »… ; on écrit leur nom comme il se dit
    t = re.sub(r"(?:(?<=[ «])|^(?=[A-Z] et ))([A-Z])(?![A-Za-zÀ-ÿ’'])", lambda x: LETTRES[x.group(1)], t)
    t = re.sub(r'\s*:\s*$', '.', t).replace('…', '...').replace('’', "'")
    return nombres(t)
def entend(w):
    r = W.transcribe(ta.functional.resample(w, SR, 16000)[0].numpy(), language='fr', word_timestamps=True, condition_on_previous_text=False)
    return r['text'].strip(), [x for s in r['segments'] for x in s.get('words', [])]
def enveloppe(w):
    n = int(0.01 * SR); a = w[0].abs(); a = a[:len(a) // n * n].view(-1, n).max(1).values
    return a, 0.05 * float(a.max())

def phrase(t, graine):
    txt = dire(t); w = m.generate(txt, language_id='fr', audio_prompt_path=REF, temperature=0.6, cfg_weight=0.4).cpu()
    ent, mots = entend(w)
    if not mots: return None
    A, B = norm(txt), norm(ent); sim = difflib.SequenceMatcher(None, A, B).ratio()
    # même nombre de mots et presque les mêmes lettres : simple faute d'orthographe de la reconnaissance (« quel / quelle »)
    if len(A) == len(B) and difflib.SequenceMatcher(None, ''.join(A), ''.join(B)).ratio() >= 0.95: sim = max(sim, 0.95)
    trop = len(B) - len(A); fin = mots[-1]['end'] + 0.18
    if trop > 0:
        # mots en trop à la fin (le modèle répète ou invente après la phrase) : si le début est juste, on coupe avant
        n = 0; k = None
        for j, x in enumerate(mots):
            n += len(norm(x['word']))
            if n >= len(A): k = j; break
        debut = [y for x in mots[:(k or 0) + 1] for y in norm(x['word'])]
        s2 = difflib.SequenceMatcher(None, A, debut).ratio()
        if k is not None and k + 1 < len(mots) and len(debut) == len(A) and difflib.SequenceMatcher(None, ''.join(A), ''.join(debut)).ratio() >= 0.95: s2 = max(s2, 0.95)
        if k is not None and k + 1 < len(mots) and s2 >= SEUIL and mots[k + 1]['start'] - mots[k]['end'] >= 0.12:
            sim = s2 - 0.02; fin = min(mots[k]['end'] + 0.18, mots[k + 1]['start'] - 0.04); ent += ' [coupé]'
        else: sim -= 0.15 * trop
    fin = min(w.shape[-1], int(fin * SR)); w = w[:, :fin].clone()
    f = int(0.08 * SR); w[:, -f:] *= torch.linspace(1, 0, f)
    return sim, w, ent

def mot(t, graine):
    T = dire(t).strip(' .'); T = T[0].upper() + T[1:]
    w = m.generate(f'{T}. Voilà le mot.', language_id='fr', audio_prompt_path=REF, temperature=0.6, cfg_weight=0.4).cpu()
    a, thr = enveloppe(w); bas = (a < thr).tolist(); i = 20; coupe = None
    while i < len(bas) - 15:
        if all(bas[i:i + 15]): coupe = i * 0.01 + 0.07; break
        i += 1
    if coupe is None: return None
    ent, mots = entend(w)
    k = next((j for j, x in enumerate(mots) if norm(x['word']) and norm(x['word'])[0].startswith('voila')), None)
    if k is None or k == 0: return None
    avant = ''.join(n for x in mots[:k] for n in norm(x['word']))
    sim = difflib.SequenceMatcher(None, ''.join(norm(T)), avant).ratio()
    if mots[k]['start'] < coupe - 0.15: sim -= 0.3   # le silence trouvé n'est pas la frontière avant « Voilà »
    dur = coupe
    if dur < 0.25 or dur > 3.5: sim -= 0.3
    w = w[:, :int(coupe * SR)].clone(); f = int(0.06 * SR); w[:, -f:] *= torch.linspace(1, 0, f)
    return sim, w, ent

def finir(w):
    a, thr = enveloppe(w); haut = (a >= thr).nonzero()
    if len(haut): w = w[:, max(0, int((int(haut[0]) * 0.01 - 0.03) * SR)):].clone()
    g = int(0.015 * SR); w[:, :g] *= torch.linspace(0, 1, g)
    rms = float(w.pow(2).mean().sqrt()) or 1e-6; w = w * (10 ** (-19 / 20) / rms)
    pic = float(w.abs().max())
    if pic > 0.89: w = w * (0.89 / pic)
    return w
def ecrire(w, chemin):
    os.makedirs(os.path.dirname(chemin), exist_ok=True)
    tmp = os.path.join(tempfile.gettempdir(), 'vo-chatterbox-tmp.wav'); ta.save(tmp, w, SR)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', tmp, '-ac', '1', '-ar', '24000', '-b:a', '48k', chemin], check=True)

J = io.open(JOURNAL, 'a', encoding='utf-8'); ok = dout = 0
for n, x in enumerate(todo, 1):
    t = x['t']; court = len(norm(t)) <= 2; seuil = SEUIL_MOT if court else SEUIL; best = None
    for e in range(ESSAIS):
        g = (hash(x['f']) % 100000) * 10 + e; torch.manual_seed(g)
        try: r = (mot if court else phrase)(t, g)
        except Exception as err: print('  erreur', err, flush=True); r = None
        if r and (best is None or r[0] > best[0]): best = r + (e + 1,)
        if best and best[0] >= seuil: break
    if best is None: best = (0, None, '', ESSAIS)
    sim, w, ent, e = best; etat = 'ok' if sim >= seuil else 'douteux'
    if w is not None: ecrire(finir(w), x['f'] if etat == 'ok' else f"{SUIVI}/douteux/{os.path.basename(x['f'])}")
    ok += etat == 'ok'; dout += etat != 'ok'
    J.write(json.dumps({'f': x['f'], 't': t, 'etat': etat, 'sim': round(sim, 2), 'essais': e, 'mot': court, 'entendu': ent}, ensure_ascii=False) + '\n'); J.flush()
    print(f'{n}/{len(todo)} {etat} {round(sim, 2)} essai {e} | {t[:60]} | {ent[:70]}', flush=True)
print('FIN', ok, 'validés,', dout, 'douteux', flush=True)
