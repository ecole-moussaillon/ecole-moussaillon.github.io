// Exporte les séquences « Script … » et la bande-annonce du projet Moussaillon_pub par Media Encoder, en MP4 H.264
// (préréglage Match Source - High bitrate de Premiere 2027). Globales LOG_PATH, PROJ_PATH, OUT_DIR.
// Le projet est visé par son chemin, jamais « le projet actif » (Pierre peut travailler dans Premiere).
var LOG = new File(LOG_PATH);
function log(s) { LOG.encoding = "UTF-8"; LOG.open("a"); LOG.writeln(s); LOG.close(); }
try {
  var n = function (x) { return String(x).split(String.fromCharCode(92)).join("/").toLowerCase(); }, P = null;
  for (var i = 0; i < app.projects.numProjects; i++) if (n(app.projects[i].path) == n(PROJ_PATH)) P = app.projects[i];
  if (!P) throw "projet non ouvert : " + PROJ_PATH;
  var preset = new File("C:/Program Files/Adobe/Adobe Premiere Pro 2027/MediaIO/systempresets/4E49434B_48323634/01 - Match Source - High bitrate.epr");
  if (!preset.exists) throw "préréglage introuvable : " + preset.fsName;
  app.encoder.launchEncoder();
  var names = { "Script A": "Moussaillon_A_le-bon-ecran", "Script B": "Moussaillon_B_le-programme", "Script C": "Moussaillon_C_zero-piege",
                "Script D": "Moussaillon_D_vous-gardez-la-barre", "01 Bande-annonce": "Moussaillon_bande-annonce-IA" };
  var k = 0;
  for (var s = 0; s < P.sequences.numSequences; s++) {
    var q = P.sequences[s], file = null;
    for (var key in names) if (q.name.indexOf(key) == 0) file = names[key];
    if (!file) continue;
    var out = new File(OUT_DIR + "/" + file + ".mp4").fsName;
    var id = app.encoder.encodeSequence(q, out, preset.fsName, 0, 1);
    log("file : " + q.name + " -> " + out + " (tâche " + id + ")"); k++;
  }
  app.encoder.startBatch();
  log(k + " exports lancés");
} catch (e) { log("ERREUR " + e + " ligne " + e.line); }
log("OK fin");
