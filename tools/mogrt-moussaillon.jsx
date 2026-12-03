// Modèles d'Objets graphiques essentiels (MOGRT) des vidéos Moussaillon, en 1080 × 1920, 24 i/s.
// Lancé par After Effects (AfterFX -noui -r) depuis tools/premiere-pub.py --mogrt. Globale OUT_DIR (dossier de sortie).
//  - « Moussaillon Texte » : le texte à l'écran, sur une étiquette sombre ; lignes révélées une à une si
//    « Délai entre lignes (s) » > 0 ; position, taille, couleurs et durée réglables dans Premiere.
//  - « Moussaillon Fin » : le carton de fin (titre, sous-titre, accroche, prix, store), révélé en cascade.
// Polices : Pirata One et Cinzel (installées sur le poste ; les polices du jeu ne sont qu'en woff2).
var LP = OUT_DIR + "/mogrt.log";
function log(s) { var f = new File(LP); f.encoding = "UTF-8"; f.open("a"); f.writeln(s); f.close(); }
var FPS = 24, DUR = 60, W = 1080, H = 1920;
var CREAM = [1, 0.953, 0.839], GOLD = [0.961, 0.769, 0.318], WOOD = [0.165, 0.086, 0.047], INK = [0.11, 0.06, 0.03];
var R = 'var R = thisComp.layer("Réglages"); function S(n){ return R.effect(n)(1); }\n';

function ctrl(comp) { var c = comp.layers.addNull(); c.name = "Réglages"; c.enabled = false; c.guideLayer = true; return c; }
// exposé dans les Objets graphiques essentiels dès sa création : une référence d'effet devient invalide quand on en
// ajoute un autre sur le même calque (After Effects 2027 sans interface plante au lieu de lever une erreur)
function fx(c, type, name, v) { var e = c.property("ADBE Effect Parade").addProperty(type); e.name = name; e.property(1).setValue(v);
  e.property(1).addToMotionGraphicsTemplateAs(c.containingComp, name); return null; }
function expose(comp, e, label) { log("  expose " + e.name); var ok = e.property(1).addToMotionGraphicsTemplateAs(comp, label || e.name); log("    " + ok); }
function text(comp, name, str, font, size, col, label) {
  var L = comp.layers.addText(str); L.name = name;
  var sp = L.property("Source Text"), td = sp.value;
  td.font = font; td.fontSize = size; td.applyFill = true; td.fillColor = col; td.applyStroke = false;
  td.justification = ParagraphJustification.CENTER_JUSTIFY; td.leading = Math.round(size * 1.18);
  sp.setValue(td);
  var got = L.property("Source Text").value.font; if (got != font) log("  ! police " + font + " remplacée par " + got);
  L.property("Anchor Point").expression = 'var r = sourceRectAtTime(time, false); [r.left + r.width / 2, r.top + r.height / 2]';
  if (label) sp.addToMotionGraphicsTemplateAs(comp, label);
  return L;
}
function shadow(L, op) {
  var d = L.property("ADBE Effect Parade").addProperty("ADBE Drop Shadow");
  d.property("ADBE Drop Shadow-0002").setValue(op || 160); d.property("ADBE Drop Shadow-0004").setValue(6); d.property("ADBE Drop Shadow-0005").setValue(14);
}
function newComp(name) {
  for (var i = app.project.numItems; i >= 1; i--) if (app.project.item(i).name == name) app.project.item(i).remove();
  var c = app.project.items.addComp(name, W, H, 1, DUR, FPS); c.motionGraphicsTemplateName = name; return c;
}
function exportComp(comp) {
  log(comp.name + " : " + comp.numLayers + " calques");
  try { comp.openInEssentialGraphics(); } catch (e) { log("  EGP : " + e); }
  var ok = comp.exportAsMotionGraphicsTemplate(true, new Folder(OUT_DIR).fsName);
  log("  export " + ok);
}
// Plaque arrondie autour d'un calque texte : solide plein cadre + masque calculé (les calques de forme font
// planter After Effects 2027 en mode sans interface). pad = marge (px), rad = rayon des coins, col = expression ou couleur.
function plate(comp, name, textName, padX, padY, rad, col, opExpr) {
  var s = comp.layers.addSolid([1, 1, 1], name, W, H, 1, DUR);
  var fe = s.property("ADBE Effect Parade").addProperty("ADBE Fill");
  if (typeof col == "string") fe.property("ADBE Fill-0002").expression = col; else fe.property("ADBE Fill-0002").setValue(col);
  var mk = s.property("ADBE Mask Parade").addProperty("ADBE Mask Atom");
  mk.property("ADBE Mask Shape").expression = 'var t = thisComp.layer("' + textName + '"); var r = t.sourceRectAtTime(time, false);' +
    ' var k = t.transform.scale[0] / 100, p = t.transform.position, w = (r.width + ' + padX + ') * k / 2, h = (r.height + ' + padY + ') * k / 2;' +
    ' var R = Math.min(' + rad + ' * k, h), c = 0.5523 * R, x0 = p[0] - w, x1 = p[0] + w, y0 = p[1] - h, y1 = p[1] + h;' +
    ' createPath([[x0 + R, y0], [x1 - R, y0], [x1, y0 + R], [x1, y1 - R], [x1 - R, y1], [x0 + R, y1], [x0, y1 - R], [x0, y0 + R]],' +
    ' [[-c, 0], [0, 0], [0, -c], [0, 0], [c, 0], [0, 0], [0, c], [0, 0]], [[0, 0], [c, 0], [0, 0], [0, c], [0, 0], [-c, 0], [0, 0], [0, -c]], true)';
  s.property("Opacity").expression = opExpr;
  s.moveAfter(comp.layer(textName));
  return s;
}
// entrée : fondu + petite montée ; sortie sur la durée réglée
function inOut(L, delay) {
  L.property("Opacity").expression = R + 'var D = S("Durée (s)"), d = ' + delay + '; ease(time, d, d + 0.25, 0, 100) * ease(time, D - 0.25, D, 1, 0)';
}

try {
  app.beginSuppressDialogs();
  app.newProject();
  app.project.save(new File(OUT_DIR + "/moussaillon_modeles.aep"));   // AE exige un projet enregistré avant l'export MOGRT
  log("projet AE enregistré");

  // ---------------- Moussaillon Texte
  var c = newComp("Moussaillon Texte"), r = ctrl(c);
  var eD = fx(r, "ADBE Slider Control", "Durée (s)", 4), eL = fx(r, "ADBE Slider Control", "Délai entre lignes (s)", 0);
  var eT = fx(r, "ADBE Slider Control", "Taille (%)", 100), eP = fx(r, "ADBE Point Control", "Position", [540, 360]);
  var eC = fx(r, "ADBE Color Control", "Couleur du texte", CREAM), eB = fx(r, "ADBE Color Control", "Couleur du fond", WOOD);
  var eO = fx(r, "ADBE Slider Control", "Opacité du fond (%)", 82);
  log("réglages posés");
  var T = text(c, "Texte", "Un écran actif,\rpas passif", "Cinzel-Bold", 68, CREAM, "Texte");
  T.property("Position").expression = R + 'S("Position")';
  T.property("Scale").expression = R + 'var s = S("Taille (%)"), D = S("Délai entre lignes (s)"); var k = ease(time, 0, 0.3, 0.9, 1); [s * k, s * k]';
  inOut(T, 0);
  var an = T.property("ADBE Text Properties").property("ADBE Text Animators").addProperty("ADBE Text Animator"); an.name = "Ligne à ligne";
  an.property("ADBE Text Animator Properties").addProperty("ADBE Text Opacity").setValue(0);
  an.property("ADBE Text Animator Properties").addProperty("ADBE Text Position 3D").setValue([0, 24, 0]);
  var fc = an.property("ADBE Text Animator Properties").addProperty("ADBE Text Fill Color"); fc.setValue(CREAM);
  var sel = an.property("ADBE Text Selectors").addProperty("ADBE Text Expressible Selector");
  sel.property("ADBE Text Range Type2").setValue(4);                                   // par ligne
  sel.property("ADBE Text Expressible Amount").expression = R + 'var d = S("Délai entre lignes (s)") * (textIndex - 1); var k = clamp((time - d) / 0.25, 0, 1); k = 1 - Math.pow(1 - k, 3); 100 * (1 - k)';
  // la couleur du texte passe par un 2e animateur (100 % sur tout le texte)
  var an2 = T.property("ADBE Text Properties").property("ADBE Text Animators").addProperty("ADBE Text Animator"); an2.name = "Couleur";
  an2.property("ADBE Text Animator Properties").addProperty("ADBE Text Fill Color").expression = R + 'S("Couleur du texte")';
  an2.property("ADBE Text Selectors").addProperty("ADBE Text Selector");
  shadow(T, 120); log("texte posé");
  var opE = R + 'var D = S("Durée (s)"); S("Opacité du fond (%)") * ease(time, 0, 0.2, 0, 1) * ease(time, D - 0.25, D, 1, 0)';
  plate(c, "Étiquette", "Texte", 84, 52, 26, R + 'S("Couleur du fond")', opE);
  plate(c, "Liseré", "Texte", 92, 60, 30, GOLD, opE);
  log("étiquette posée");
  exportComp(c);

  // ---------------- Moussaillon Fin
  var f = newComp("Moussaillon Fin"), r2 = ctrl(f);
  var fD = fx(r2, "ADBE Slider Control", "Durée (s)", 5), fV = fx(r2, "ADBE Slider Control", "Voile en haut (%)", 55);
  var fY = fx(r2, "ADBE Slider Control", "Décalage vertical (px)", 0);
  var V = f.layers.addSolid([0, 0, 0], "Voile", W, H, 1, DUR);           // voile noir en haut, fondu vers le bas (masque adouci)
  var mk = V.property("ADBE Mask Parade").addProperty("ADBE Mask Atom"), sh = new Shape();
  sh.vertices = [[-200, -400], [W + 200, -400], [W + 200, 900], [-200, 900]]; sh.closed = true;
  mk.property("ADBE Mask Shape").setValue(sh); mk.property("ADBE Mask Feather").setValue([600, 600]);
  V.property("Opacity").expression = R + 'var D = S("Durée (s)"); S("Voile en haut (%)") * ease(time, 0, 0.5, 0, 1) * ease(time, D - 0.3, D, 1, 0)';
  var rows = [["Titre", "Moussaillon", "PirataOne-Regular", 168, GOLD, 560, 0.15],
              ["Sous-titre", "L'école pirate", "Cinzel-Bold", 62, CREAM, 680, 0.4],
              ["Accroche", "Sans pub · sans abonnement", "Cinzel-Bold", 44, CREAM, 790, 0.65],
              ["Prix", "4,99 €, une seule fois", "Cinzel-Black", 54, INK, 905, 0.9],
              ["Store", "Sur l'App Store", "Cinzel-Bold", 42, CREAM, 1010, 1.15]];
  for (var k = 0; k < rows.length; k++) {
    var q = rows[k], L = text(f, q[0], q[1], q[2], q[3], q[4], q[0]);
    L.property("Position").expression = R + '[540, ' + q[5] + ' + S("Décalage vertical (px)") + ease(time, ' + q[6] + ', ' + q[6] + ' + 0.3, 26, 0)]';
    inOut(L, q[6]);
    if (q[0] != "Prix") shadow(L, q[0] == "Titre" ? 200 : 150);
  }
  plate(f, "Pastille du prix", "Prix", 70, 40, 40, GOLD, 'thisComp.layer("Prix").transform.opacity');
  log("carton de fin posé");
  exportComp(f);
  app.project.save();
} catch (e) { log("ERREUR " + e + " ligne " + e.line); }
log("OK fin");
try { app.endSuppressDialogs(false); } catch (e) {}   // pas de app.quit() : l export MOGRT se termine en tâche de fond
