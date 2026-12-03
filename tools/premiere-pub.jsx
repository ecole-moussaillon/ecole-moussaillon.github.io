// Construit le projet Premiere des vidéos pour les parents à partir de la fiche spec.js (tools/premiere-pub.py).
// Lancé par tools/premiere-pub.py (globales LOG_PATH, SPEC_PATH, PROJ_PATH = projet ouvert attendu, STEP = "prep" ou rang de séquence).
// Une étape par appel : un blocage de Premiere ne coûte qu'une séquence, refaite seule ensuite.
// Le projet ouvert est une amorce vide (ou une construction précédente : tout est vidé puis refait).
// Pistes : V1 images, V2 textes (MOGRT « Moussaillon Texte »), V3 carton de fin (MOGRT « Moussaillon Fin »), V4 icône ;
//          A1 son des plans IA, A2 voix off, A3 musique du jeu, A4 bruitages.
// Titres (textes MOGRT, carton de fin, icône) : non posés depuis le 03/12/2026, Pierre les fait lui-même
// (la pose des MOGRT par script figeait Premiere 2027). TITRES = true pour les remettre.
var TITRES = false;
var LOG = new File(LOG_PATH);
function log(s) { LOG.encoding = "UTF-8"; LOG.open("a"); LOG.writeln(s); LOG.close(); }
var ZERO_DB = 0.17782794;                     // Volume interne de Premiere = gain linéaire × 0,1778 (plafond 1,0 = +15 dB)
function T(sec) { var t = new Time(); t.seconds = sec; return t; }
function TK(sec) { return String(Math.round(sec * 254016000000)); }
function prop(comp, name) { if (!comp) return null; for (var i = 0; i < comp.properties.numItems; i++) if (comp.properties[i].displayName == name) return comp.properties[i]; return null; }
function compNamed(clip, name) { var r = null; for (var i = 0; i < clip.components.numItems; i++) if (clip.components[i].displayName == name) r = clip.components[i]; return r; }
function findClip(track, start) { for (var i = 0; i < track.clips.numItems; i++) { var c = track.clips[i]; if (Math.abs(c.start.seconds - start) < 0.03) return c; } return null; }
function qeAt(qtrack, start) { for (var i = 0; i < qtrack.numItems; i++) { var it = qtrack.getItemAt(i); if (it && it.type != "Empty" && Math.abs(Number(it.start.secs) - start) < 0.03) return it; } return null; }
function keys(p, base, list) { if (!p) return; p.setTimeVarying(true); for (var i = 0; i < list.length; i++) { var t = base + list[i][0]; p.addKey(t); p.setValueAtKey(t, list[i][1], true); } }
function gain(db) { return Math.min(1, Math.pow(10, db / 20) * ZERO_DB); }
function vol(clip, db) { var p = prop(compNamed(clip, "Volume"), "Niveau"); if (p) p.setValue(gain(db), true); else log("  ! Volume introuvable : " + clip.name); return p; }
function place(track, item, a, b, start) {
  item.setInPoint(a, 4); item.setOutPoint(b, 4);
  track.overwriteClip(item, start);
  try { item.clearInPoint(4); item.clearOutPoint(4); } catch (e) {}
  return findClip(track, start);
}
function still(track, item, a, b) { track.overwriteClip(item, a); var c = findClip(track, a); if (c) c.end = T(b); return c; }
function base(p) { return String(p).replace(/^.*[\\\/]/, ""); }
function quote(s) { return '"' + String(s).replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\r/g, "\\r").replace(/\n/g, "\\n") + '"'; }
function setParam(mg, name, v, label) {
  var p = mg.properties.getParamForDisplayName(name);
  if (!p) { log("  ! " + label + " : réglage « " + name + " » introuvable"); return; }
  try {
    if (typeof v == "string") {
      var cur = p.getValue();
      if (typeof cur == "string" && cur.charAt(0) == "{" && cur.indexOf("textEditValue") > 0)
        p.setValue(cur.replace(/"textEditValue"\s*:\s*"(?:[^"\\]|\\.)*"/, '"textEditValue":' + quote(v)), true);
      else p.setValue(v, true);
    } else if (v instanceof Array) {
      var c = p.getValue(), norm = c && c.length == 2 && Math.abs(c[0]) <= 1.5 && Math.abs(c[1]) <= 1.5;
      p.setValue(norm ? [v[0] / SPEC.W, v[1] / SPEC.H] : v, true);
    } else p.setValue(v, true);
  } catch (e) { log("  ! " + label + " : « " + name + " » " + e); }
}
function mogrt(s, path, start, end, vIdx, label) {
  s.importMGT(path, TK(start), vIdx, 0);
  var tr = s.videoTracks[vIdx], clip = null, mg = null;
  for (var w = 0; w < 40 && !clip; w++) { clip = findClip(tr, start); if (!clip) $.sleep(250); }
  if (!clip) { log("  ✗ " + label + " : modèle non posé"); return null; }
  clip.end = T(end);
  for (var w2 = 0; w2 < 40 && !mg; w2++) { try { mg = clip.getMGTComponent(); } catch (x) {} if (!mg) $.sleep(250); }
  if (!mg) { log("  ✗ " + label + " : réglages du modèle inaccessibles"); return null; }
  try { clip.name = label; } catch (x) {}
  return mg;
}

try {
  $.evalFile(new File(SPEC_PATH));
  var proj = app.project, root = proj.rootItem;
  var nz = function (x) { return String(x).split(String.fromCharCode(92)).join("/").toLowerCase(); };
  // PROJ_PATH = "*amorce" à la préparation : l'amorce 2026 convertie par Premiere 2027 porte un nom imprévisible (_1)
  var ok = PROJ_PATH.charAt(0) == "*" ? proj.name.toLowerCase().indexOf(PROJ_PATH.substr(1)) >= 0 : nz(proj.path) == nz(PROJ_PATH);
  if (!ok) throw "projet actif inattendu : " + proj.path + " (attendu " + PROJ_PATH + ")";
  var bins = {}, byPath = {};
  function BP(p) { return byPath[nz(p)]; }
  function bin(n) {
    if (bins[n]) return bins[n];
    for (var i = 0; i < root.children.numItems; i++) if (root.children[i].name == n && root.children[i].type == ProjectItemType.BIN) return (bins[n] = root.children[i]);
    return (bins[n] = root.createBin(n));
  }
  function walk(b, fn) { for (var i = 0; i < b.children.numItems; i++) { var x = b.children[i]; if (x.type == ProjectItemType.BIN) walk(x, fn); else fn(x); } }
  function seqNamed(n) { for (var sq = 0; sq < proj.sequences.numSequences; sq++) if (proj.sequences[sq].name == n) return proj.sequences[sq]; return null; }

  if (STEP == "prep") {
    // 1. on vide le projet et on importe les médias, rangés par chutier
    log("projet " + proj.path);
    var tmp = root.createBin("_amorce");
    // le chutier des modèles MOGRT n'est jamais supprimé : Premiere garde les modèles en cache et un réimport bloque
    var keep = function (n) { return n == "_amorce" || n.indexOf("Support de mod") == 0; };
    for (var k = root.children.numItems - 1; k >= 0; k--) if (!keep(root.children[k].name)) root.children[k].moveBin(tmp);
    for (var k2 = root.children.numItems - 1; k2 >= 0; k2--) if (root.children[k2].name == "_amorce") root.children[k2].deleteBin();
    var imp = function (files, b) {
      if (!files.length) return;
      proj.importFiles(files, true, bin(b), false);
      var ch = bin(b).children, map = {};
      for (var i = 0; i < ch.numItems; i++) map[ch[i].name] = ch[i];
      for (var j = 0; j < files.length; j++) { var it = map[base(files[j])]; if (it) byPath[nz(files[j])] = it; else log("  ! non importé : " + files[j]); }
    };
    var rf = []; for (var r = 0; r < SPEC.rushes.length; r++) rf.push(SPEC.rushes[r].file);
    imp(rf, "Plans IA (Kling 4.0)");
    for (var r2 = 0; r2 < SPEC.rushes.length; r2++) { var ri = BP(SPEC.rushes[r2].file); if (ri) ri.name = SPEC.rushes[r2].name; }
    imp(SPEC.screencasts, "Screencasts 9x16");
    imp(SPEC.voice, "Voix off (ElevenLabs, Léa)");
    imp(SPEC.music, "Musique du jeu");
    imp(SPEC.sfx, "Bruitages (real-sfx)");
    imp(SPEC.images, "Images");
    bin("Séquences");
    log(SPEC.rushes.length + " plans IA, " + SPEC.screencasts.length + " screencasts, " + SPEC.voice.length + " répliques, " +
        SPEC.music.length + " musiques, " + SPEC.sfx.length + " bruitages importés");
    var off = 0;
    walk(root, function (x) { if (x.isOffline && x.isOffline()) { off++; log("  ! hors ligne : " + x.name); } });
    log("médias hors ligne : " + off);
    if (typeof SAVE_AS != "undefined" && nz(SAVE_AS) != nz(proj.path)) { proj.saveAs(SAVE_AS); log("enregistré sous " + SAVE_AS); }
  } else {
    // 2. une séquence (STEP = son rang dans la fiche) : refaite de zéro si elle existe déjà
    walk(root, function (x) { try { var mp = x.getMediaPath(); if (mp) byPath[nz(mp)] = x; } catch (e) {} });
    app.enableQE();
    var S = SPEC.seqs[Number(STEP)], old = seqNamed(S.name);
    if (old) { proj.deleteSequence(old); log("ancienne séquence supprimée"); }
    proj.importFiles([S.xml], true, bin("Séquences"), false);
    var s = null;
    for (var w0 = 0; w0 < 80 && !s; w0++) { s = seqNamed(S.name); if (!s) $.sleep(250); }
    if (!s) throw "séquence « " + S.name + " » introuvable après import";
    log("… " + S.name);
    proj.openSequence(s.sequenceID); proj.activeSequence = s;
    var qs = qe.project.getActiveSequence();
    while (s.videoTracks.numTracks < 4) qs.addTracks(1, s.videoTracks.numTracks, 0);
    while (s.audioTracks.numTracks < 4) qs.addTracks(0, 0, 1, 1, s.audioTracks.numTracks);
    var vn = ["Images", "Textes", "Carton de fin", "Icône"], an = ["Son des plans IA", "Voix off", "Musique", "Bruitages"];
    for (var v = 0; v < 4; v++) try { s.videoTracks[v].name = vn[v]; } catch (e) {}
    for (var a = 0; a < 4; a++) try { s.audioTracks[a].name = an[a]; } catch (e) {}
    var v1 = s.videoTracks[0], nOK = 0, msg = [];
    // 1. images
    for (var c = 0; c < S.clips.length; c++) {
      var C = S.clips[c], it = BP(C.file);
      if (!it) { log("  ✗ média absent " + C.file); continue; }
      var cl = C.kind == "still" ? still(v1, it, C.start, C.end) : place(v1, it, C["in"], C.out, C.start);
      if (!cl) { log("  ✗ " + C.name + " non posé à " + C.start + " s"); continue; }
      nOK++;
      if (C.blur) {
        var qi = qeAt(qs.getVideoTrackAt(0), C.start), fx = qe.project.getVideoEffectByName("Flou gaussien");
        if (qi && fx) { qi.addVideoEffect(fx); var gb = compNamed(cl, "Flou gaussien"), fl = prop(gb, "Flou");
          if (fl) fl.setValue(C.blur, true); else { var nm = []; for (var z = 0; gb && z < gb.properties.numItems; z++) nm.push(gb.properties[z].displayName); log("  ! réglage « Flou » introuvable ; réglages : " + nm.join(" | ")); }
          var rp = prop(gb, "Répéter les pixels de contour"); if (rp) try { rp.setValue(true, true); } catch (e) {} }
        else log("  ! flou gaussien non posé");
      }
      try { cl.name = C.name; } catch (e) {}
      if (C.kind == "ia") { var ac = findClip(s.audioTracks[0], C.start); if (ac) { try { ac.name = C.name; } catch (e) {} if (S.kling_db) vol(ac, S.kling_db); } }
    }
    msg.push(nOK + "/" + S.clips.length + " plans");
    // 2. textes
    var nT = 0;
    if (TITRES) {
    for (var t = 0; t < S.texts.length; t++) {
      var X = S.texts[t], mg = mogrt(s, SPEC.mogrt_texte, X.start, X.end, 1, X.name);
      if (!mg) continue;
      setParam(mg, "Texte", X.text, X.name); setParam(mg, "Durée (s)", X.end - X.start, X.name);
      setParam(mg, "Délai entre lignes (s)", X.delay, X.name); setParam(mg, "Position", X.pos, X.name);
      nT++;
    }
    msg.push(nT + "/" + S.texts.length + " textes");
    }
    // 3. carton de fin + icône
    if (TITRES && S.end_card) {
      var E = S.end_card, mf = mogrt(s, SPEC.mogrt_fin, E.start, E.end, 2, "Carton de fin");
      if (mf) { setParam(mf, "Accroche", E.accroche, "Carton de fin"); setParam(mf, "Durée (s)", E.end - E.start, "Carton de fin"); }
      var ic = still(s.videoTracks[3], BP(E.icon), E.start, E.end);
      if (ic) {
        ic.name = "Icône Moussaillon";
        var mo = compNamed(ic, "Trajectoire");
        prop(mo, "Echelle").setValue(24.4, true); prop(mo, "Position").setValue([0.5, 300 / SPEC.H], true);
        var d = E.end - E.start, b0 = ic.inPoint.seconds;
        keys(prop(compNamed(ic, "Opacité"), "Opacité"), b0, [[0.05, 0], [0.4, 100], [d - 0.3, 100], [d - 0.02, 0]]);
      }
      msg.push("carton de fin " + (mf ? "posé" : "ABSENT") + ", icône " + (ic ? "posée" : "ABSENTE"));
    }
    // 4. voix, musique, bruitages
    var nV = 0;
    for (var vi = 0; vi < S.voice.length; vi++) { var V = S.voice[vi], vc = place(s.audioTracks[1], BP(V.file), 0, V.dur, V.start);
      if (vc) { try { vc.name = V.name; } catch (e) {} nV++; } else log("  ✗ " + V.name + " non posée"); }
    msg.push(nV + "/" + S.voice.length + " répliques");
    if (S.music) {
      var M = S.music, len = M.end - M.start, mc = place(s.audioTracks[2], BP(M.file), 0, len, M.start);
      if (mc) { var lv = prop(compNamed(mc, "Volume"), "Niveau"), b1 = mc.inPoint.seconds, g = gain(M.db);
        keys(lv, b1, [[0, gain(M.db - 20)], [0.4, g], [len - M.fade_out, g], [len - 0.04, 0.0001]]); try { mc.name = "Musique · " + base(M.file); } catch (e) {} }
      msg.push("musique " + (mc ? "posée" : "ABSENTE"));
    }
    var nS = 0;
    for (var si = 0; si < S.sfx.length; si++) { var X2 = S.sfx[si], sc2 = place(s.audioTracks[3], BP(X2.file), 0, X2.dur, X2.start);
      if (sc2) { vol(sc2, X2.db); try { sc2.name = X2.name; } catch (e) {} nS++; } else log("  ✗ " + X2.name + " non posé à " + X2.start); }
    msg.push(nS + "/" + S.sfx.length + " bruitages");
    for (var m = 0; m < S.markers.length; m++) {
      var Mk = S.markers[m], mk = s.markers.createMarker(Mk.a);
      mk.name = Mk.name; mk.comments = Mk.comments;
      try { mk.end = Mk.b; } catch (e) { try { mk.end = T(Mk.b); } catch (e2) {} }
    }
    log(S.name + " : " + msg.join(", ") + " ; fin " + Math.round(s.end / 254016000000 * 100) / 100 + " s");
  }
  proj.save(); log("enregistré");
} catch (e) { log("ERREUR " + e + " ligne " + e.line); }
log("OK fin");
