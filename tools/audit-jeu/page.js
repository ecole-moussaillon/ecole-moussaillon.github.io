// Harnais injecté dans la page du jeu (index.html servi en local) : window.__T.
// - contrôle des questions (invariants, recalcul des opérations, cohérence réponse / choix / explication) ;
// - robot joueur : joue de vraies escales par de vrais clics (événements DOM), avec une horloge simulée pour aller vite ;
// - contrôle d'atteinte : chaque bouton affiché doit recevoir le toucher en son centre (document.elementFromPoint).
(() => {
  const A = window.__arch; if (!A) throw new Error('window.__arch absent (page ouverte en mode installé ?)');
  const T = window.__T = { errs: [], flags: new Map(), ctx: '', stats: {} };
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const app = document.getElementById('app');
  const tmp = document.createElement('div');
  const txt = h => { tmp.innerHTML = String(h ?? '').replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<span class="frac"[^>]*><b>([^<]+)<\/b><b>([^<]+)<\/b><\/span>(<span class="sr">[^<]*<\/span>)?/g, ' $1/$2 '); return tmp.textContent.replace(/[\s  ]+/g, ' ').trim(); };
  const norm = s => txt(s).toLowerCase().replace(/[’']/g, '\'');
  T.txt = txt;
  const flag = (key, ex) => { const f = T.flags.get(key) || { n: 0, ex: [] }; f.n++; if (f.ex.length < 4 && !f.ex.includes(ex)) f.ex.push(ex); T.flags.set(key, f); };
  T.report = () => ({ errs: T.errs.slice(0, 60), nErrs: T.errs.length, flags: [...T.flags].map(([k, v]) => ({ k, n: v.n, ex: v.ex })).sort((a, b) => b.n - a.n), stats: T.stats });
  T.reset = () => { T.errs = []; T.flags = new Map(); T.stats = {}; };
  window.addEventListener('error', e => T.errs.push({ where: 'window.onerror', msg: String(e.message) + ' @' + e.lineno, ctx: T.ctx }));
  window.addEventListener('unhandledrejection', e => T.errs.push({ where: 'promesse', msg: String(e.reason && e.reason.stack || e.reason).slice(0, 300), ctx: T.ctx }));
  { const ce = console.error.bind(console); console.error = (...a) => { T.errs.push({ where: 'console.error', msg: a.map(x => x && x.stack ? x.stack : String(x)).join(' ').slice(0, 500), ctx: T.ctx }); ce(...a); }; }

  /* ---------- Horloge simulée ---------- */
  const realST = window.setTimeout.bind(window), realCT = window.clearTimeout.bind(window);
  let vt = 0, tid = 1e9; const Q = new Map();
  T.fake = on => { if (on) { window.setTimeout = (f, ms = 0, ...a) => { const id = ++tid; Q.set(id, { t: vt + (+ms || 0), f, a }); return id; }; window.clearTimeout = id => { if (!Q.delete(id)) realCT(id); }; }
    else { window.setTimeout = realST; window.clearTimeout = realCT; Q.clear(); } };
  T.flush = ms => { const end = vt + ms; for (let g = 0; g < 20000; g++) { let best = null, bid; for (const [id, e] of Q) if (e.t <= end && (!best || e.t < best.t)) { best = e; bid = id; } if (!best) break; Q.delete(bid); vt = Math.max(vt, best.t);
      try { typeof best.f === 'function' && best.f(...best.a); } catch (e) { T.errs.push({ where: 'minuterie', msg: String(e && e.stack || e).slice(0, 500), ctx: T.ctx }); } } vt = end; };
  T.pending = () => Q.size;

  /* ---------- Contrôle d'atteinte ---------- */
  // 'ok' : le centre du bouton reçoit le toucher ; 'defile' : hors de la zone visible mais dans un conteneur qui défile ;
  // 'coupe' : hors écran sans défilement possible ; 'couvert' : un autre élément prend le toucher.
  const scroller = el => { for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) { const cs = getComputedStyle(p); if (/(auto|scroll)/.test(cs.overflowY) && p.scrollHeight > p.clientHeight + 1) return p; } return null; };
  T.reach = el => {
    const r = el.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return { s: 'nul', d: `${r.width}×${r.height}` };
    const ar = app.getBoundingClientRect(), W = Math.min(innerWidth, ar.right), H = Math.min(innerHeight, ar.bottom), L = Math.max(0, ar.left), Tp = Math.max(0, ar.top);
    let box = { l: L, t: Tp, r: W, b: H };
    // zone visible = intersection avec tous les ancêtres qui coupent (overflow différent de visible)
    for (let p = el.parentElement; p && p !== document.documentElement; p = p.parentElement) { const cs = getComputedStyle(p); if (cs.overflowY !== 'visible' || cs.overflowX !== 'visible') { const pr = p.getBoundingClientRect(); box = { l: Math.max(box.l, pr.left), t: Math.max(box.t, pr.top), r: Math.min(box.r, pr.right), b: Math.min(box.b, pr.bottom) }; } }
    const cx = (r.left + r.right) / 2, cy = (r.top + r.bottom) / 2;
    const hidV = Math.max(0, box.t - r.top) + Math.max(0, r.bottom - box.b), hidH = Math.max(0, box.l - r.left) + Math.max(0, r.right - box.r);
    if (cx < box.l || cx > box.r || cy < box.t || cy > box.b) return { s: scroller(el) ? 'defile' : 'coupe', d: `centre (${Math.round(cx)},${Math.round(cy)}) hors de la zone visible ${Math.round(box.l)},${Math.round(box.t)}–${Math.round(box.r)},${Math.round(box.b)}` };
    const hit = document.elementFromPoint(cx, cy);
    if (!hit) return { s: 'coupe', d: 'aucun élément sous le centre' };
    if (el === hit || el.contains(hit)) return hidV > r.height * .34 || hidH > r.width * .34 ? { s: scroller(el) ? 'defile' : 'rogne', d: `rogné de ${Math.round(hidV)} px en hauteur, ${Math.round(hidH)} px en largeur` } : { s: 'ok' };
    const own = hit.closest('[data-a]'); if (own === el) return { s: 'ok' };
    return { s: 'couvert', d: `couvert par <${hit.tagName.toLowerCase()} class="${hit.getAttribute('class') || ''}"${hit.dataset && hit.dataset.a ? ` data-a="${hit.dataset.a}"` : ''}>` };
  };
  const live = el => !el.disabled && el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden';
  // Tous les boutons d'une zone : renvoie ceux qui ne sont pas atteignables
  T.scan = (root, where, allowScroll = true) => { const bad = [];
    $$('[data-a],button,#line,[role="button"]', root).filter(live).forEach(el => { const k = T.reach(el);
      const name = `${el.dataset.a || el.id || el.tagName.toLowerCase()}${el.dataset.k ? '=' + el.dataset.k : ''}${el.dataset.p ? '=' + el.dataset.p : ''}`;
      if (k.s !== 'ok' && !(allowScroll && k.s === 'defile')) bad.push(`${name} : ${k.s}${k.d ? ' (' + k.d + ')' : ''}`);
      if (k.s === 'defile') T.stats['defile:' + where + ':' + (el.dataset.a || el.tagName)] = (T.stats['defile:' + where + ':' + (el.dataset.a || el.tagName)] || 0) + 1; });
    return bad; };
  // Pseudo-éléments qui agrandissent la zone de toucher : leur hôte ne doit jamais être en position static
  // (sinon le ::after se cale sur un ancêtre et avale les touchers : c'était le bouton « J'ai compris » mort du build 24)
  T.pseudo = () => { const bad = []; $$('#app *').forEach(el => { ['::before', '::after'].forEach(ps => { const cs = getComputedStyle(el, ps);
      if (cs.content && cs.content !== 'none' && cs.position === 'absolute' && cs.pointerEvents !== 'none' && getComputedStyle(el).position === 'static' && live(el)) bad.push(`${el.tagName.toLowerCase()}.${(el.getAttribute('class') || '').replace(/\s+/g, '.')}${ps}`); }); });
    return [...new Set(bad)]; };

  /* ---------- Contrôle d'une question ---------- */
  const KINDS = ['keypad', 'mineRead', 'choices', 'lineRead', 'compare', 'read', 'words', 'mine', 'line', 'money', 'pizza', 'type'];
  const KBDCH = new Set([...'azertyuiopqsdfghjklmwxcvbn’-éèêàçùâîô ']);
  const BADTXT = /undefined|NaN|\[object|Infinity|\bnull\b|\$\{/;
  const num = s => { const t = String(s).replace(/[\s  ]/g, '').replace(',', '.'); return /^-?\d+(\.\d+)?$/.test(t) ? +t : null; };
  // Recalcul indépendant : « 7 × 8 = ? », « 36 ÷ 4 = … », « … + 5 = 12 », « 3 × … = 27 » (nombres entiers ou décimaux)
  function arith(pt, ansTxt) {
    let s = pt.replace(/[  ]/g, ' ').trim(); if (!/=/.test(s) || /[a-zA-Zà-ÿ€%]/.test(s.replace(/ou/g, 'ou'))) return null;
    if (!/^[\d\s,+×x÷:−\-()=?…._]+$/.test(s)) return null;
    const hole = /\?|…|_{2,}/; let filled;
    if (hole.test(s)) { if ((s.match(/\?|…|_{2,}/g) || []).length !== 1) return null; filled = s.replace(hole, ' ' + ansTxt + ' '); }
    else if (/=\s*$/.test(s)) filled = s + ' ' + ansTxt; else return null;
    const side = e => { let x = e.replace(/(\d)\s+(?=\d{3}(\D|$))/g, '$1').replace(/,/g, '.').replace(/[×x]/g, '*').replace(/[÷:]/g, '/').replace(/−/g, '-').trim(); if (!/^[\d\s.+*/\-()]+$/.test(x) || !x) return NaN; try { return Function('"use strict";return (' + x + ')')(); } catch (e) { return NaN; } };
    const parts = filled.split('='); if (parts.length !== 2) return null; const a = side(parts[0]), b = side(parts[1]);
    if (!Number.isFinite(a) || !Number.isFinite(b)) return null; return Math.abs(a - b) < 1e-9;
  }
  const minCoins = (target, denoms) => { const INF = 1e9, dp = new Array(target + 1).fill(INF); dp[0] = 0; for (let v = 1; v <= target; v++) for (const d of denoms) if (d <= v && dp[v - d] + 1 < dp[v]) dp[v] = dp[v - d] + 1; return dp[target]; };
  // tag : « classe/île/niveau/kind »
  T.checkQ = (q, tag, raw = true) => {
    const ex = `${txt(q.ask)} ‖ ${txt(q.prompt).slice(0, 140)}${q.text ? ' ‖ [' + (q.title || '') + ']' : ''} ‖ ${q.choices ? q.choices.map(c => txt(c.html) + (c.v === q.answer ? '✔' : '')).join(' / ') : 'rép. ' + JSON.stringify(q.answer ?? q.target)} ‖ affichée : ${txt(q.answerText)}`;
    const F = (what, more = '') => flag(`${tag} · ${what}`, ex + (more ? ' ‖ ' + more : ''));
    if (!KINDS.includes(q.kind)) return F('kind inconnu : ' + q.kind);
    for (const k of ['ask', 'explain', 'hint', 'log']) { if (typeof q[k] !== 'string' || !txt(q[k])) F(`${k} vide`); }
    if (q.answerText == null || !txt(q.answerText)) F('answerText vide');
    for (const k of ['ask', 'prompt', 'explain', 'hint', 'answerText', 'log', 'title', 'text', 'en']) if (q[k] != null && BADTXT.test(txt(q[k]))) F(`texte invalide dans ${k}`, txt(q[k]).slice(0, 200));
    for (const [k, v] of Object.entries(q)) if (typeof v === 'function') F(`propriété fonction « ${k} » (perdue à la sauvegarde d'une revanche)`);
    if (q.choices) {
      const C = q.choices, vals = C.map(c => c.v), vis = C.map(c => txt(c.html) || String(c.html));
      if (C.length < 2) F('moins de 2 choix'); if (C.length > 4) F('plus de 4 choix');
      if (new Set(vals.map(v => typeof v + ':' + v)).size !== vals.length) F('choix en double (même valeur)');
      if (new Set(vis).size !== vis.length) F('choix en double à l’affichage');
      if (C.some(c => !txt(c.html) && !/<(svg|img|span|i|b)[^>]*(style|class)=/.test(String(c.html)))) F('choix vide', JSON.stringify(C.map(c => c.html)));
      if (C.some(c => BADTXT.test(txt(c.html)) || (c.why && BADTXT.test(txt(c.why))))) F('texte invalide dans un choix');
      const hit = C.filter(c => c.v === q.answer).length; if (hit !== 1) F(`bonne réponse ${hit ? 'présente ' + hit + ' fois' : 'absente des choix'}`, `answer=${JSON.stringify(q.answer)} (${typeof q.answer}) choix=${JSON.stringify(vals)}`);
      // deux choix numériquement égaux mais écrits différemment (0,5 et 0,50 ; 1/2 et 2/4)
      const val = s => { const n = num(s); if (n != null) return n; const m = s.match(/^(\d+)\/(\d+)$/); return m ? m[1] / m[2] : null; };
      const nv = vis.map(v => val(v.toLowerCase())); for (let i = 0; i < nv.length; i++) for (let j = i + 1; j < nv.length; j++) if (nv[i] != null && nv[j] != null && Math.abs(nv[i] - nv[j]) < 1e-9) F('deux choix de même valeur numérique', `${vis[i]} = ${vis[j]}`);
      // la bonne réponse affichée sur la fiche d'erreur doit être celle du bon choix
      const good = C.find(c => c.v === q.answer); if (good && q.kind !== 'compare') { const a = norm(good.html), b = norm(q.answerText); if (a && b && /[a-z0-9à-ÿ]/.test(a) && a !== b && !b.includes(a) && !a.includes(b) && !q.cake) F('answerText ≠ libellé du bon choix', `bon choix « ${a} » / affichée « ${b} »`); }
      if (C.some(c => c.v !== q.answer && c.why && good && norm(c.why).includes('bonne réponse'))) 0;
    } else if (['choices', 'lineRead', 'compare', 'read'].includes(q.kind)) F('QCM sans choix');
    if (q.kind === 'keypad' || q.kind === 'mineRead') { if (!Number.isInteger(q.answer) || q.answer < 0) F('réponse au pavé non entière ou négative', String(q.answer)); else if (String(q.answer).length > (q.big ? 9 : 6)) F('réponse au pavé trop longue', String(q.answer));
      if (q.kind === 'keypad' && !/id="slot"/.test(String(q.prompt))) F('pavé sans case de réponse (#slot) dans l’énoncé'); }
    if (q.kind === 'mineRead') { const c = q.counts || [], v = c[0] * 1000 + c[1] * 100 + c[2] * 10 + c[3]; if (v !== q.answer) F('mineRead : blocs ≠ réponse', `${c} → ${v} ≠ ${q.answer}`); if (c.some((n, k) => n > 19 || (k < 4 - (q.cols || 4) && n))) F('mineRead : blocs hors limites', String(c)); }
    if (q.kind === 'mine') { if (!Number.isInteger(q.target) || q.target < 0 || q.target >= 10 ** (q.cols || 4) * 2) F('mine : cible impossible', String(q.target)); }
    if (q.kind === 'line') { if (!Number.isInteger(q.k) || q.k < 0 || q.k > 10) F('droite : graduation hors de la droite', String(q.k)); else if (norm(q.answerText) !== norm(A.labN(q, q.start + q.k * q.step)) && !norm(q.answerText).includes(norm(A.labN(q, q.start + q.k * q.step)))) F('droite : answerText ≠ graduation attendue', `${A.labN(q, q.start + q.k * q.step)}`); }
    if (q.kind === 'lineRead') { if (q.answer !== q.start + q.k * q.step) F('lecture de droite : réponse ≠ graduation fléchée', `${q.start}+${q.k}×${q.step}`); }
    if (q.kind === 'money') { if (!Number.isInteger(q.target) || q.target <= 0) F('monnaie : cible invalide', String(q.target)); else { const m = minCoins(q.target, q.denoms); if (m > 30) F('monnaie : impayable en 30 pièces', `cible ${q.target}, pièces ${q.denoms}, minimum ${m}`); else T.stats.maxCoins = Math.max(T.stats.maxCoins || 0, m); } }
    if (q.kind === 'pizza') { const need = q.n * q.parts / q.d; if (!Number.isInteger(need) || need < 1 || need > q.parts) F('pizza : nombre de parts impossible', `${q.n}/${q.d} de ${q.parts}`); if (q.parts > 9) T.stats.pizzaOver9 = (T.stats.pizzaOver9 || 0) + 1; }
    if (q.kind === 'words') { const ans = (q.ans || []).slice().sort((a, b) => a - b); if (!ans.length) F('mots : aucune bonne étiquette'); if (ans.some(k => !(k >= 0 && k < q.chips.length))) F('mots : indice hors des étiquettes'); if (q.answer !== ans.join(',')) F('mots : answer ≠ ans', `${q.answer} / ${ans}`);
      if (!q.multi && ans.length !== 1) F('mots : consigne à un seul mot mais plusieurs attendus (impossible à réussir)', `${ans.map(k => q.chips[k])}`); if (q.chips.some(c => !String(c).trim())) F('mots : étiquette vide'); if (ans.length === q.chips.length) F('mots : toutes les étiquettes sont justes'); }
    if (q.kind === 'compare') { const [[a, b], [c, d]] = q.fr, x = a / b, y = c / d, sym = Math.abs(x - y) < 1e-9 ? '=' : x < y ? '<' : '>'; if (q.answer !== sym) F('comparaison : signe faux', `${a}/${b} ${sym} ${c}/${d}, donné ${q.answer}`); }
    if (q.kind === 'read') { if (!q.text || !String(q.text).trim()) F('lecture : texte vide'); }
    if (q.kind === 'type') { if (typeof q.answer !== 'string' || !q.answer.trim()) F('à écrire : réponse vide'); else { const bad = [...q.answer.toLowerCase()].filter(ch => !KBDCH.has(ch) && ch !== '\''); if (bad.length) F('à écrire : lettres absentes du clavier', bad.join(' ')); if (q.answer.length > 24) F('à écrire : plus de 24 lettres'); } if (!/id="slot"/.test(String(q.prompt))) F('à écrire : pas de case (#slot) dans l’énoncé'); }
    if (q.typeable) { const Ty = q.typeable; if (typeof Ty.ans !== 'string' || !Ty.ans.trim()) F('typeable : réponse vide'); else { const bad = [...Ty.ans.toLowerCase()].filter(ch => !KBDCH.has(ch) && ch !== '\''); if (bad.length) F('typeable : lettres absentes du clavier', `« ${Ty.ans} » : ${bad.join(' ')}`); if (Ty.ans.length > 24) F('typeable : plus de 24 lettres', Ty.ans);
        if (!/id="slot"/.test(String(Ty.prompt || q.prompt))) F('typeable : pas de case (#slot) dans l’énoncé');
        const good = q.choices && q.choices.find(c => c.v === q.answer); if (good) { const g = norm(Ty.strip ? String(good.v).replace(Ty.strip, '') : good.v); if (g !== norm(Ty.ans) && !norm(good.html).includes(norm(Ty.ans))) F('typeable : réponse à écrire ≠ bon choix', `à écrire « ${Ty.ans} » / bon choix « ${txt(good.html)} »`); } } }
    if (q.listen && !q.en) F('écoute sans phrase anglaise');
    // Recalcul de l'opération affichée
    if (raw && (q.kind === 'keypad' || q.choices)) { const good = q.choices ? q.choices.find(c => c.v === q.answer) : null, at = q.choices ? (good ? txt(good.html) : null) : String(q.answer);
      if (at != null && num(at) != null) { const pt = txt(q.prompt); const r = arith(pt, at); if (r === false) F('OPÉRATION FAUSSE : la réponse ne vérifie pas le calcul affiché'); if (r != null) T.stats.arith = (T.stats.arith || 0) + 1;
        if (r === true && q.choices) q.choices.forEach(c => { if (c.v !== q.answer && num(txt(c.html)) != null && arith(pt, txt(c.html)) === true) F('un piège vérifie aussi le calcul affiché', txt(c.html)); }); } }
    // L'explication cite-t-elle la bonne réponse ? (indice de discordance question / explication : à relire, pas une preuve)
    { const a = norm(q.answerText), e = norm(q.explain); if (a && a.length >= 2 && e && !e.includes(a)) { const n = num(a); if (!(n != null && e.replace(/[\s ]/g, '').includes(String(a).replace(/[\s ]/g, '')))) T.stats['expl-sans-reponse:' + tag.split('/').slice(1, 2)] = (T.stats['expl-sans-reponse:' + tag.split('/').slice(1, 2)] || 0) + 1; } }
    T.stats.checked = (T.stats.checked || 0) + 1;
  };
  // Clé de ce que voit l'enfant (énoncé complet, figure comprise) : deux tirages identiques à l'écran doivent avoir la même bonne réponse
  T.seen = new Map();
  T.sameView = (q, tag) => { const key = [q.kind, q.ask, q.prompt, q.en || '', q.title || '', q.text || '', q.clock ? q.clock.h + ':' + q.clock.m : '', q.counts || '', q.fr ? JSON.stringify(q.fr) : '', q.kind === 'lineRead' ? [q.start, q.step, q.k] : '', q.price || '', q.chips ? q.chips.join('·') : '', q.cake || '', q.choices ? q.choices.map(c => String(c.html)).sort().join('¦') : ''].join('|');
    const ans = q.kind === 'mine' || q.kind === 'money' ? q.target : q.kind === 'line' ? q.k : q.kind === 'pizza' ? q.n * q.parts / q.d : q.choices ? norm((q.choices.find(c => c.v === q.answer) || {}).html) : q.answer;
    const p = T.seen.get(tag + key); if (p === undefined) T.seen.set(tag + key, ans); else if (p !== ans && String(p) !== String(ans)) flag(`${tag} · MÊME ÉNONCÉ, RÉPONSES DIFFÉRENTES`, `${txt(q.ask)} ‖ ${txt(q.prompt).slice(0, 160)} ‖ « ${p} » puis « ${ans} »`); };

  /* ---------- Tirage en volume (générateurs bruts) ---------- */
  T.volume = (grades, n) => { const out = { total: 0, exc: [], cells: 0 }; A.S.limit = 0;
    for (const g of grades) { A.setGrade(g); for (const i of A.ISLES) { if (i.soon) continue; for (let l = 1; l <= 5; l++) { out.cells++; const tag0 = `${g}/${i.id}/n${l}`; T.seen = new Map();
      for (let k = 0; k < n; k++) { let q; try { q = i.gen(l); } catch (e) { if (out.exc.length < 30) out.exc.push(`${tag0}: ${String(e && e.stack || e).slice(0, 300)}`); flag(`${tag0} · EXCEPTION du générateur`, String(e).slice(0, 200)); continue; }
        out.total++; try { T.checkQ(q, `${tag0}/${q && q.kind}`); T.sameView(q, tag0); } catch (e) { flag(`${tag0} · exception pendant le contrôle`, String(e && e.stack || e).slice(0, 300)); } } } } }
    T.seen = new Map(); return out; };

  /* ---------- Robot joueur ---------- */
  const fire = (el, type = 'click', o = {}) => el.dispatchEvent(new (type.startsWith('pointer') ? PointerEvent : MouseEvent)(type, Object.assign({ bubbles: true, cancelable: true, view: window }, o)));
  const qTag = () => { const R = A.R, q = R.q; return `${A.S.grade}/${(R.qi || R.i).id}/${R.i.v ? R.i.id : 'niv' + R.node + (R.rank ? ' rang' + R.rank : '')}/${q.kind}${q.rev ? ' (revanche)' : ''}${q.retry ? ' (seconde chance)' : ''}${q.recall ? ' (rappel)' : ''}`; };
  const qEx = () => { const q = A.R.q; return `${txt(q.ask)} ‖ ${txt(q.prompt).slice(0, 120)}`; };
  // Répond par de vrais clics ; renvoie false si l'interface ne permet pas de donner cette réponse
  T.give = ok => { const R = A.R, q = R.q, gb = $('#gb'); if (!gb) return 'pas de zone de réponse';
    const clk = sel => { const el = typeof sel === 'string' ? $(sel, gb) : sel; if (!el) return false; if (el.disabled) return false; fire(el); return true; };
    switch (q.kind) {
      case 'choices': case 'lineRead': case 'compare': case 'read': { const bs = $$('[data-a="choice"]', gb); if (bs.length !== q.choices.length) return `boutons (${bs.length}) ≠ choix (${q.choices.length})`; const k = q.choices.findIndex(c => (c.v === q.answer) === ok); if (k < 0) return 'aucun choix ' + (ok ? 'juste' : 'faux'); return clk(bs[k]) || 'bouton de choix inerte'; }
      case 'keypad': case 'mineRead': { const v = ok ? q.answer : q.answer + 1; for (const ch of String(v)) if (!clk(`[data-a="key"][data-k="${ch}"]`)) return 'touche ' + ch + ' absente'; if ((R.input || '') !== String(v)) return `saisie « ${R.input} » au lieu de « ${v} »`; return clk('[data-a="key"][data-k="ok"]') || 'touche de validation absente'; }
      case 'type': { const v = ok ? q.answer.toLowerCase() : 'zz'; for (const ch of v) { const b = $$('.kk[data-a="tk"]', gb).find(x => x.dataset.k === ch || (ch === '\'' && x.dataset.k === '’')); if (!b) return `lettre « ${ch} » absente du clavier`; fire(b); } const s = $('#slot'); if (!s) return 'case de réponse (#slot) absente'; return clk('.kbd [data-a="validate"]') || 'bouton Valider inerte'; }
      case 'mine': { const v = ok ? q.target : q.target + 1, d = [Math.floor(v / 1000), Math.floor(v % 1000 / 100), Math.floor(v % 100 / 10), v % 10], c0 = 4 - (q.cols || 4); if (d.slice(0, c0).some(Boolean)) return 'cible trop grande pour les colonnes affichées';
        for (let k = c0; k < 4; k++) { if (!clk(`[data-a="digpick"][data-k="${k}"]`)) return 'case de colonne absente'; const b = $(`#gb [data-a="digset"][data-d="${d[k]}"]`); if (!b) return 'choix de chiffre absent'; fire(b); } return clk('[data-a="validate"]') || 'bouton Valider inerte'; }
      case 'line': { const svg = $('#line'); if (!svg) return 'droite absente'; const k = ok ? q.k : (q.k + 3) % 11, r = svg.getBoundingClientRect(); fire(svg, 'pointerup', { clientX: r.left + (30 + k * 28) / 340 * r.width, clientY: r.top + r.height / 2 }); if (R.pick !== k) return `graduation lue ${R.pick} au lieu de ${k}`; return clk('[data-a="validate"]') || 'bouton Valider inerte'; }
      case 'money': { let rest = ok ? q.target : q.target + Math.min(...q.denoms); const ds = q.denoms.slice().sort((a, b) => b - a); const INF = 1e9, dp = new Array(rest + 1).fill(INF), from = new Array(rest + 1).fill(0); dp[0] = 0; for (let v = 1; v <= rest; v++) for (const dd of ds) if (dd <= v && dp[v - dd] + 1 < dp[v]) { dp[v] = dp[v - dd] + 1; from[v] = dd; }
        if (dp[rest] >= INF) return 'somme impayable'; let n = 0; while (rest > 0) { if (!clk(`[data-a="pay"][data-c="${from[rest]}"]`)) return 'pièce absente'; rest -= from[rest]; if (++n > 30) return 'plus de 30 pièces'; } return clk('[data-a="validate"]') || 'bouton Payer inerte'; }
      case 'pizza': { const need = q.n * q.parts / q.d, n = ok ? need : need < q.parts ? need + 1 : need - 1; if (n < 1) return 'aucune réponse fausse possible'; if ($$('.slice[data-a="slice"]').length !== q.parts) return 'parts absentes'; for (let k = 0; k < n; k++) fire($$('.slice[data-a="slice"]')[k]); return clk('[data-a="validate"]') || 'bouton Servir inerte'; }
      case 'words': { const good = q.ans, want = ok ? good : [range0(q.chips.length).find(k => !good.includes(k))]; if (want[0] === undefined) return 'aucune étiquette fausse'; for (const k of want) { const b = $(`.qcard [data-a="wchip"][data-i="${k}"]`); if (!b) return 'étiquette absente'; fire(b); } return clk('[data-a="validate"]') || 'bouton Valider inerte'; }
    } return 'kind non géré : ' + q.kind; };
  const range0 = n => Array.from({ length: n }, (_, k) => k);

  // Contrôle de l'écran de question tel qu'il est affiché
  T.checkScreen = () => { const R = A.R, q = R.q, tag = qTag(), gb = $('#gb'); const F = (w, m) => flag(`ÉCRAN ${T.vp} · ${w}`, `${tag} ‖ ${qEx()}${m ? ' ‖ ' + m : ''}`);
    if (!gb) return F('zone de réponse absente'); if (BADTXT.test(gb.textContent)) F('texte invalide affiché', gb.textContent.match(/.{0,40}(undefined|NaN|\[object|Infinity|null|\$\{).{0,40}/)[0]);
    if (!txt($('.qcard .ask', gb) && $('.qcard .ask', gb).innerHTML)) F('consigne vide');
    if ((q.kind === 'keypad' || q.kind === 'type') && $$('#slot').length !== 1) F(`case de réponse #slot : ${$$('#slot').length} au lieu de 1`);
    if (q.choices && $$('[data-a="choice"]', gb).length !== q.choices.length) F('nombre de boutons ≠ nombre de choix');
    if (R.locked) F('question affichée déjà verrouillée');
    const bad = T.scan($('.screen.game') || app, 'jeu'); bad.forEach(b => F('bouton inatteignable — ' + b.split(' : ')[1].split(' (')[0], b));
    // la consigne et l'énoncé doivent être visibles (ou atteignables en faisant défiler)
    const qc = $('.qcard', gb); if (qc) { const r = qc.getBoundingClientRect(), ar = app.getBoundingClientRect(); if (r.top < ar.top - 2 && !scroller(qc)) F('énoncé coupé en haut', `${Math.round(ar.top - r.top)} px`); }
    try { T.checkQ(q, 'JEU ' + tag, false); } catch (e) { F('exception pendant le contrôle', String(e)); }
    T.stats.screens = (T.stats.screens || 0) + 1; };
  T.checkSheet = () => { const sh = $('.sheet-err'), tag = qTag(); const F = (w, m) => flag(`FICHE D'ERREUR ${T.vp} · ${w}`, `${tag} ‖ ${qEx()}${m ? ' ‖ ' + m : ''}`);
    if (!sh) { F('FICHE ABSENTE après une mauvaise réponse (jeu figé)'); return false; }
    if (BADTXT.test(sh.textContent)) F('texte invalide', sh.textContent.match(/.{0,50}(undefined|NaN|\[object|Infinity|null|\$\{).{0,50}/)[0]);
    const good = $('.good span', sh); if (!good || !good.textContent.trim()) F('bonne réponse vide');
    const why = $('.why', sh); if (!why || !why.textContent.trim()) F('explication vide');
    const nx = $('[data-a="next"]', sh); if (!nx) { F('bouton « J’ai compris » absent'); return false; }
    const k = T.reach(nx); if (k.s !== 'ok') F(`« J’ai compris » ${k.s === 'defile' ? 'hors de vue (il faut faire défiler la fiche)' : 'INATTEIGNABLE : ' + k.s}`, k.d);
    $$('[data-a]', sh).forEach(el => { if (el !== nx) { const kk = T.reach(el); if (kk.s !== 'ok' && kk.s !== 'defile') F(`bouton ${el.dataset.a} inatteignable : ${kk.s}`, kk.d); } });
    const card = $('.errcard', sh); if (card && card.scrollHeight > card.clientHeight + 1) T.stats['fiche-defile:' + T.vp] = (T.stats['fiche-defile:' + T.vp] || 0) + 1;
    T.stats.sheets = (T.stats.sheets || 0) + 1; return true; };

  // Joue une escale entière. pWrong : part de mauvaises réponses au premier essai.
  T.playEscale = (id, node, o = {}) => { const pW = o.pWrong ?? .5; T.ctx = `${A.S.grade}/${id}/niv${node}`;
    try { A.startEscale(id, node, false); } catch (e) { flag('EXCEPTION au départ de l’escale', `${T.ctx} : ${String(e && e.stack || e).slice(0, 300)}`); return 'exception'; }
    T.flush(60); if (!A.R) { flag('escale non démarrée', T.ctx); return 'pas démarrée'; }
    let guard = 0;
    while (A.R && !A.R.done && guard++ < 40) { const R = A.R, q = R.q; T.ctx = qTag() + ' ‖ ' + qEx();
      $$('.coach').forEach(x => x.remove());
      if (o.check !== false) T.checkScreen();
      const ok = q.retry ? true : Math.random() >= pW;
      const res = T.give(ok); if (res !== true) { flag(`ROBOT ${T.vp} · réponse impossible à donner : ${res}`, T.ctx); A.answer(ok, '—'); }
      if (!R.locked) { flag(`ROBOT ${T.vp} · la réponse n’a pas été prise en compte`, T.ctx); A.answer(ok, '—'); }
      const last = R.res[R.res.length - 1]; if (res === true && last !== ok) flag('VÉRIFICATION · le jeu a jugé la réponse à l’envers', `${T.ctx} ‖ attendu ${ok}, jugé ${last}`);
      if (!last) { T.flush(800); const has = T.checkSheet(); if (o.shot) return 'fiche';
        // Leçon « Pi t'explique » ouverte depuis la fiche d'erreur : on doit pouvoir la dérouler jusqu'au bout par ses propres boutons
        if (o.lesson && $('.sheet-err [data-a="lesson"]')) { const lid = (A.R.qi || A.R.i).id; fire($('.sheet-err [data-a="lesson"]')); T.flush(50);
          if (!$('.modal.lesson')) flag('LEÇON · ne s’ouvre pas', T.ctx); else { let g2 = 0, stuck = false;
            while ($('.modal.lesson') && g2++ < 14) { const nb = $('.modal.lesson [data-a="lnext"]'); if (!nb) { stuck = true; break; }
              const k = T.reach(nb); if (k.s !== 'ok') { flag(`LEÇON ${T.vp} · bouton « Suite » inatteignable (${k.s} ${k.d || ''}) : leçon sans issue`, `${A.S.grade}/${lid}`); stuck = true; break; }
              fire(nb); T.flush(50); }
            if ($('.modal.lesson')) { if (!stuck) flag('LEÇON · ne se referme pas après la dernière étape', `${A.S.grade}/${lid}`); $$('.modal.lesson').forEach(x => x.parentNode.removeChild(x)); } else T.stats.lecons = (T.stats.lecons || 0) + 1; } }
        if (has) { const nx = $('.sheet-err [data-a="next"]'); if (o.dbl) { fire(nx); fire(nx); } else fire(nx); T.flush(30); } else { A.R && (A.R.locked = false); }
        if ($('.sheet-err')) flag('FICHE D’ERREUR · reste affichée après « J’ai compris »', T.ctx); }
      else T.flush(2600);
      if (A.R && !A.R.done && (A.R.q === q || A.R.locked)) { flag(`BLOCAGE ${T.vp} · le jeu n’avance plus après la réponse`, `${T.ctx} ‖ ${last ? 'bonne' : 'mauvaise'} réponse, minuteries en attente : ${T.pending()}`); return 'bloqué'; } }
    if (!A.R) return 'quitté'; if (!A.R.done) { flag('BLOCAGE · escale sans fin', T.ctx); return 'sans fin'; }
    T.flush(1500); const res = $('.screen.result'); if (!res) { flag(`BLOCAGE ${T.vp} · écran de résultat absent en fin d’escale`, T.ctx); return 'pas de résultat'; }
    T.ctx = `${A.S.grade}/${id}/niv${node} résultat`;
    const chest = $('#chest[data-a="openchest"]'); if (chest) { const k = T.reach(chest); if (k.s !== 'ok') flag(`RÉSULTAT ${T.vp} · coffre inatteignable : ${k.s}`, `${T.ctx} ‖ ${k.d}`); fire(chest); T.flush(1400); if ($('#rewards').hidden) flag(`RÉSULTAT ${T.vp} · le butin ne s’affiche pas après le coffre`, T.ctx); }
    if (BADTXT.test(res.textContent)) flag('RÉSULTAT · texte invalide', `${T.ctx} ‖ ${res.textContent.match(/.{0,50}(undefined|NaN|\[object|Infinity|null|\$\{).{0,50}/)[0]}`);
    T.scan(res, 'resultat').filter(b => !/^openchest/.test(b)).forEach(b => flag(`RÉSULTAT ${T.vp} · bouton inatteignable — ${b.split(' : ')[1].split(' (')[0]}`, `${T.ctx} ‖ ${b}`));
    if (!$$('.btns [data-a]', res).length) flag('RÉSULTAT · aucun bouton pour continuer', T.ctx);
    T.stats.escales = (T.stats.escales || 0) + 1; return 'fini'; };

  // Tournée complète d'une classe : chaque île, chaque niveau de la route (1 à 10), aux rangs demandés, puis escale mélangée et test
  T.tour = (g, o = {}) => { A.S.limit = 0; A.S.intro = true; ['type', 'keypad', 'choices', 'mine', 'line', 'money', 'pizza', 'words', 'read'].forEach(k => { A.S.tuto[k] = 1; }); A.setGrade(g);
    A.S.crew = ['perroquet', 'crabe', 'calmar', 'tortue', 'phoque', 'grenouille', 'croco', 'poisson', 'requin', 'pieuvre'];
    const isles = A.ISLES.filter(i => !i.soon && (!o.isles || o.isles.includes(i.id))); const P = () => A.S.g[g];
    for (const r of (o.ranks || [0, 1, 2])) for (const i of isles) for (const node of (o.nodes || [1, 2, 3, 4, 5, 6, 7, 8, 9, 10])) {
      const s = A.IS(i.id); s.rank = r; s.node = Math.max(s.node, node);
      // les questions ratées reviennent en revanche dès l'escale suivante, après un aller-retour par la sauvegarde (comme au rechargement)
      if (P() && P().rev) { P().rev = JSON.parse(JSON.stringify(P().rev)); P().rev.forEach(x => { x.due = '2000-01-01'; }); }
      T.playEscale(i.id, node, o); }
    if (!o.isles) { for (let k = 0; k < (o.mix || 12); k++) { A.ISLES.forEach(i => { if (!i.soon) { A.S.g[g].wins[i.sea] = 99; } }); T.playEscale('mix', 1, o); } for (let k = 0; k < (o.tests || 4); k++) T.playEscale('test', 1, o); }
    try { $$('.sheet-err,.modal').forEach(x => x.remove()); A.R && (A.R.done = true); } catch (e) {} return T.stats; };
})();
