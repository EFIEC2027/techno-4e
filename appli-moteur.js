/* Studio « Appli » (4e) : créer une application de téléphone comme dans MIT App Inventor, et la tester sur un
 * téléphone simulé, sans vrai téléphone.
 *  - Modèle : une appli = des écrans ; chaque écran a des composants (visibles : Bouton, Label, ZoneDeTexte, Image ;
 *    non visibles : Son, TexteVersParole, Horloge, Accelerometre). Les noms de composants sont uniques dans l'appli.
 *  - Blocs (Blockly) : « quand Bouton1.Clic », « mettre Label1.Texte à », « Label1.Texte », sons, paroles, écrans…
 *  - Exécution : le programme est traduit en JavaScript qui appelle l'objet RT (simulateur).
 *  - Tests automatiques : scénarios (cliquer, taper, secouer, faire avancer l'horloge) puis vérifications.
 */
window.Appli = (function () {
  "use strict";

  /* ---------- Couleurs, images, sons ---------- */
  const COULEURS = { aucune: "transparent", blanc: "#ffffff", noir: "#000000", gris: "#9e9e9e", "gris clair": "#e0e0e0", rouge: "#e53935", orange: "#fb8c00",
    jaune: "#fdd835", vert: "#43a047", "vert clair": "#9ccc65", bleu: "#1e88e5", "bleu clair": "#81d4fa", "bleu foncé": "#1a237e", violet: "#8e24aa", rose: "#f06292", marron: "#795548" };
  const nomCouleur = v => { const k = Object.keys(COULEURS).find(n => COULEURS[n] === String(v).toLowerCase() || n === String(v).toLowerCase()); return k || v; };
  const hexCouleur = v => COULEURS[String(v).toLowerCase()] || String(v);

  const EMOJIS = { chat: "🐱", chien: "🐶", soleil: "☀️", pluie: "🌧️", neige: "❄️", pomme: "🍎", "fusée": "🚀", "cœur": "❤️", "étoile": "⭐", content: "😀", triste: "😢",
    "trophée": "🏆", cadeau: "🎁", pouce: "👍", fleur: "🌸", ballon: "⚽", musique: "🎵", maison: "🏠", voiture: "🚗", livre: "📘" };
  const IMAGES = Object.keys(EMOJIS).concat(["dé 1", "dé 2", "dé 3", "dé 4", "dé 5", "dé 6", "feu rouge", "feu orange", "feu vert"]);
  function imageSvg(nom) {
    let corps;
    const m = /^dé ([1-6])$/.exec(nom), f = /^feu (rouge|orange|vert)$/.exec(nom);
    if (m) {
      const P = { 1: [[50, 50]], 2: [[28, 28], [72, 72]], 3: [[25, 25], [50, 50], [75, 75]], 4: [[28, 28], [72, 28], [28, 72], [72, 72]], 5: [[26, 26], [74, 26], [50, 50], [26, 74], [74, 74]], 6: [[28, 24], [72, 24], [28, 50], [72, 50], [28, 76], [72, 76]] }[m[1]];
      corps = `<rect x="6" y="6" width="88" height="88" rx="16" fill="#fff" stroke="#333" stroke-width="4"/>` + P.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8" fill="#222"/>`).join("");
    } else if (f) {
      const c = { rouge: 0, orange: 1, vert: 2 }[f[1]], cols = ["#e53935", "#fb8c00", "#43a047"];
      corps = `<rect x="30" y="4" width="40" height="92" rx="10" fill="#333"/>` + [0, 1, 2].map(i => `<circle cx="50" cy="${20 + i * 30}" r="11" fill="${i === c ? cols[i] : "#555"}"/>`).join("");
    } else if (EMOJIS[nom]) corps = `<text x="50" y="72" font-size="64" text-anchor="middle">${EMOJIS[nom]}</text>`;
    else corps = `<rect x="4" y="4" width="92" height="92" rx="10" fill="#eee" stroke="#bbb"/><text x="50" y="56" font-size="12" text-anchor="middle" fill="#777">${String(nom).replace(/[<&]/g, "")}</text>`;
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${corps}</svg>`);
  }
  const SONS = { bip: [[880, .15, "square"]], ding: [[1320, .45, "sine"]], "succès": [[523, .12, "triangle"], [659, .12, "triangle"], [784, .25, "triangle"]],
    erreur: [[220, .18, "square"], [160, .3, "square"]], klaxon: [[392, .45, "sawtooth"]], sonnette: [[988, .15, "sine"], [784, .3, "sine"]], tambour: [[90, .2, "triangle"]] };
  let audio = null;
  /* Voix française : on choisit une voix fr dès qu'elles sont chargées (Chrome les charge après coup). */
  let voixFr = null;
  function choisirVoix() {
    try { const v = speechSynthesis.getVoices(); voixFr = v.find(x => /^fr(-|_)FR/i.test(x.lang) && /google|natural|online/i.test(x.name)) || v.find(x => /^fr(-|_)FR/i.test(x.lang)) || v.find(x => /^fr/i.test(x.lang)) || null; } catch {}
  }
  if (window.speechSynthesis) { choisirVoix(); try { speechSynthesis.onvoiceschanged = choisirVoix; } catch {} }
  function dire(texte) {
    if (!window.speechSynthesis) return false;
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(String(texte));
      u.lang = "fr-FR"; if (voixFr) u.voice = voixFr; u.rate = 1; u.pitch = 1.1;
      speechSynthesis.speak(u); speechSynthesis.resume();
      return true;
    } catch { return false; }
  }
  function jouerSon(nom) {
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === "suspended") audio.resume();
      let t = audio.currentTime;
      (SONS[nom] || SONS.bip).forEach(([f, d, forme]) => {
        const o = audio.createOscillator(), g = audio.createGain();
        o.type = forme; o.frequency.value = f; g.gain.setValueAtTime(.25, t); g.gain.exponentialRampToValueAtTime(.001, t + d);
        o.connect(g).connect(audio.destination); o.start(t); o.stop(t + d); t += d;
      });
    } catch {}
  }

  /* ---------- Types de composants ---------- */
  const T = (t, d, lecture) => ({ t, d, lecture: !!lecture });
  const TYPES = {
    Bouton: { icone: "🔘", nom: "Bouton", visible: true, aide: "Un bouton sur lequel on appuie.", evts: ["Clic"],
      props: { Texte: T("texte", "Texte du bouton"), CouleurFond: T("couleur", "bleu"), CouleurTexte: T("couleur", "blanc"), TailleTexte: T("nombre", 16), Visible: T("bool", true) } },
    Label: { icone: "🔤", nom: "Label", visible: true, aide: "Un texte affiché (étiquette).", evts: [],
      props: { Texte: T("texte", "Texte du label"), CouleurTexte: T("couleur", "noir"), CouleurFond: T("couleur", "aucune"), TailleTexte: T("nombre", 16), Gras: T("bool", false), Visible: T("bool", true) } },
    ZoneDeTexte: { icone: "⌨️", nom: "Zone de texte", visible: true, aide: "Une case où l'utilisateur écrit.", evts: [],
      props: { Texte: T("texte", ""), Indice: T("texte", "Écris ici"), Visible: T("bool", true) } },
    Image: { icone: "🖼️", nom: "Image", visible: true, aide: "Une image.", evts: [],
      props: { Image: T("image", "chat"), Largeur: T("nombre", 120), Visible: T("bool", true) } },
    Son: { icone: "🔊", nom: "Son", visible: false, aide: "Joue un son.", evts: [], methodes: ["Jouer"], props: { Source: T("son", "bip") } },
    TexteVersParole: { icone: "🗣️", nom: "Texte → parole", visible: false, aide: "Fait parler le téléphone.", evts: [], methodes: ["Parler"], props: {} },
    Horloge: { icone: "⏱️", nom: "Horloge", visible: false, aide: "Déclenche un événement à intervalle régulier (minuterie).", evts: ["Chronomètre"],
      props: { IntervalleMs: T("nombre", 1000), Actif: T("bool", true) } },
    Accelerometre: { icone: "📳", nom: "Accéléromètre", visible: false, aide: "Détecte quand on secoue ou incline le téléphone.", evts: ["Secousse"],
      props: { X: T("nombre", 0, true), Y: T("nombre", 0, true) } }
  };
  const ECRAN = { icone: "📱", evts: ["Initialisation"], props: { Titre: T("texte", "Écran"), CouleurFond: T("couleur", "blanc") } };
  const typeDe = c => c.type === "Ecran" ? ECRAN : TYPES[c.type];

  /* ---------- Modèle ---------- */
  function nouvelleAppli(nom) {
    return { nom: nom || "Mon appli", ecrans: [{ nom: "Ecran1", props: { Titre: nom || "Mon appli", CouleurFond: "blanc" }, composants: [] }], blocs: null };
  }
  const composants = app => app.ecrans.flatMap(e => e.composants.map(c => ({ ...c, ecran: e.nom })));
  const tous = app => app.ecrans.map(e => ({ nom: e.nom, type: "Ecran", props: e.props, ecran: e.nom })).concat(composants(app));
  const trouver = (app, nom) => tous(app).find(c => c.nom === nom);
  function nomLibre(app, base) { const pris = new Set(tous(app).map(c => c.nom)); let i = 1; while (pris.has(base + i)) i++; return base + i; }
  function ajouter(app, ecran, type) {
    const e = app.ecrans.find(x => x.nom === ecran) || app.ecrans[0];
    const props = {}; Object.entries(TYPES[type].props).forEach(([k, v]) => props[k] = v.d);
    const c = { nom: nomLibre(app, type), type, props };
    e.composants.push(c); return c;
  }
  function ajouterEcran(app) {
    const nom = nomLibre(app, "Ecran");
    app.ecrans.push({ nom, props: { Titre: nom, CouleurFond: "blanc" }, composants: [] }); return nom;
  }
  /** Appli abrégée → appli : { nom, ecrans: [{ nom, titre, fond, composants: [[type, nom, {props}]] }] } */
  function depuisAbregeAppli(a) {
    const app = { nom: a.nom || "Mon appli", ecrans: [], blocs: null };
    (a.ecrans || []).forEach(e => {
      const ec = { nom: e.nom, props: { Titre: e.titre != null ? e.titre : e.nom, CouleurFond: e.fond || "blanc" }, composants: [] };
      app.ecrans.push(ec);
      (e.composants || []).forEach(([type, nom, p]) => {
        const props = {}; Object.entries(TYPES[type].props).forEach(([k, v]) => props[k] = v.d);
        Object.assign(props, p || {}); ec.composants.push({ nom, type, props });
      });
    });
    return app;
  }

  /* ---------- Blocs ---------- */
  let appCourante = () => null;
  const AUCUN = [["(aucun)", "__aucun__"]];
  function optionsEvenements() {
    const app = appCourante(); if (!app) return AUCUN;
    const o = tous(app).flatMap(c => (typeDe(c).evts || []).map(ev => [`${c.nom}.${ev}`, `${c.nom}|${ev}`]));
    return o.length ? o : AUCUN;
  }
  function optionsProps(ecriture) {
    const app = appCourante(); if (!app) return AUCUN;
    const o = tous(app).flatMap(c => Object.entries(typeDe(c).props).filter(([, d]) => !(ecriture && d.lecture)).map(([p]) => [`${c.nom}.${p}`, `${c.nom}|${p}`]));
    return o.length ? o : AUCUN;
  }
  const optionsType = type => () => { const app = appCourante(); const o = app ? composants(app).filter(c => c.type === type).map(c => [c.nom, c.nom]) : []; return o.length ? o : AUCUN; };
  const optionsEcrans = () => { const app = appCourante(); return app ? app.ecrans.map(e => [e.nom, e.nom]) : AUCUN; };
  let blocsDefinis = false;
  function definirBlocs(Blockly) {
    if (blocsDefinis) return; blocsDefinis = true;
    const D = (nom, init) => { Blockly.Blocks[nom] = { init }; };
    D("ai_quand", function () { this.appendDummyInput().appendField("quand").appendField(new Blockly.FieldDropdown(optionsEvenements), "EVT");
      this.appendStatementInput("FAIRE").appendField("faire"); this.setColour("#c88a1a"); this.setTooltip("Ce qui se passe quand l'événement arrive."); });
    D("ai_mettre", function () { this.appendValueInput("VAL").appendField("mettre").appendField(new Blockly.FieldDropdown(() => optionsProps(true)), "PROP").appendField("à");
      this.setPreviousStatement(true); this.setNextStatement(true); this.setColour("#2e8b57"); this.setTooltip("Change une propriété d'un composant."); });
    D("ai_lire", function () { this.appendDummyInput().appendField(new Blockly.FieldDropdown(() => optionsProps(false)), "PROP");
      this.setOutput(true); this.setColour("#5fb37c"); this.setTooltip("La valeur d'une propriété d'un composant."); });
    D("ai_jouer", function () { this.appendDummyInput().appendField("appeler").appendField(new Blockly.FieldDropdown(optionsType("Son")), "C").appendField(".Jouer");
      this.setPreviousStatement(true); this.setNextStatement(true); this.setColour("#7b4fa0"); });
    D("ai_parler", function () { this.appendValueInput("VAL").appendField("appeler").appendField(new Blockly.FieldDropdown(optionsType("TexteVersParole")), "C").appendField(".Parler  message");
      this.setPreviousStatement(true); this.setNextStatement(true); this.setColour("#7b4fa0"); });
    D("ai_ecran", function () { this.appendDummyInput().appendField("ouvrir l'écran").appendField(new Blockly.FieldDropdown(optionsEcrans), "E");
      this.setPreviousStatement(true); this.setNextStatement(true); this.setColour("#7b4fa0"); });
    D("ai_couleur", function () { this.appendDummyInput().appendField("couleur").appendField(new Blockly.FieldDropdown(Object.keys(COULEURS).map(n => [n, n])), "COUL");
      this.setOutput(true); this.setColour("#808080"); });
    D("ai_image", function () { this.appendDummyInput().appendField("image").appendField(new Blockly.FieldDropdown(IMAGES.map(n => [n, n])), "IMG");
      this.setOutput(true); this.setColour("#808080"); });
    D("ai_son", function () { this.appendDummyInput().appendField("son").appendField(new Blockly.FieldDropdown(Object.keys(SONS).map(n => [n, n])), "SON");
      this.setOutput(true); this.setColour("#808080"); });
    const G = window.javascript.javascriptGenerator, Ord = window.javascript.Order, O = Ord.ATOMIC, F = Ord.FUNCTION_CALL;
    const val = (b, n) => G.valueToCode(b, n, Ord.NONE) || '""';
    const sep = (v) => v.split("|");
    G.forBlock.ai_quand = b => { const [c, ev] = sep(b.getFieldValue("EVT")); return `RT.quand(${JSON.stringify(c)}, ${JSON.stringify(ev)}, function () {\n${G.statementToCode(b, "FAIRE")}});\n`; };
    G.forBlock.ai_mettre = b => { const [c, p] = sep(b.getFieldValue("PROP")); return `RT.mettre(${JSON.stringify(c)}, ${JSON.stringify(p)}, ${val(b, "VAL")});\n`; };
    G.forBlock.ai_lire = b => { const [c, p] = sep(b.getFieldValue("PROP")); return [`RT.lire(${JSON.stringify(c)}, ${JSON.stringify(p)})`, F]; };
    G.forBlock.ai_jouer = b => `RT.jouer(${JSON.stringify(b.getFieldValue("C"))});\n`;
    G.forBlock.ai_parler = b => `RT.parler(${JSON.stringify(b.getFieldValue("C"))}, ${val(b, "VAL")});\n`;
    G.forBlock.ai_ecran = b => `RT.ouvrirEcran(${JSON.stringify(b.getFieldValue("E"))});\n`;
    G.forBlock.ai_couleur = b => [JSON.stringify(b.getFieldValue("COUL")), O];
    G.forBlock.ai_image = b => [JSON.stringify(b.getFieldValue("IMG")), O];
    G.forBlock.ai_son = b => [JSON.stringify(b.getFieldValue("SON")), O];
    G.INFINITE_LOOP_TRAP = "RT.boucle();\n";
  }
  const TOOLBOX = {
    kind: "categoryToolbox", contents: [
      { kind: "category", name: "Événements", colour: "#c88a1a", contents: [{ kind: "block", type: "ai_quand" }] },
      { kind: "category", name: "Composants", colour: "#2e8b57", contents: [{ kind: "block", type: "ai_mettre" }, { kind: "block", type: "ai_lire" },
        { kind: "block", type: "ai_jouer" }, { kind: "block", type: "ai_parler", inputs: { VAL: { shadow: { type: "text", fields: { TEXT: "Bonjour" } } } } }, { kind: "block", type: "ai_ecran" }] },
      { kind: "category", name: "Couleurs, images, sons", colour: "#808080", contents: [{ kind: "block", type: "ai_couleur" }, { kind: "block", type: "ai_image" }, { kind: "block", type: "ai_son" }] },
      { kind: "category", name: "Logique", colour: "#5b80a5", contents: [{ kind: "block", type: "controls_if" }, { kind: "block", type: "controls_if", extraState: { hasElse: true } },
        { kind: "block", type: "logic_compare" }, { kind: "block", type: "logic_operation" }, { kind: "block", type: "logic_negate" }, { kind: "block", type: "logic_boolean" }] },
      { kind: "category", name: "Maths", colour: "#5b67a5", contents: [{ kind: "block", type: "math_number" }, { kind: "block", type: "math_arithmetic" },
        { kind: "block", type: "math_random_int", inputs: { FROM: { shadow: { type: "math_number", fields: { NUM: 1 } } }, TO: { shadow: { type: "math_number", fields: { NUM: 6 } } } } },
        { kind: "block", type: "math_round" }] },
      { kind: "category", name: "Texte", colour: "#5ba58c", contents: [{ kind: "block", type: "text" }, { kind: "block", type: "text_join" }, { kind: "block", type: "text_length" }] },
      { kind: "category", name: "Variables", colour: "#a55b80", custom: "VARIABLE" },
      { kind: "category", name: "Boucles", colour: "#5ba55b", contents: [{ kind: "block", type: "controls_repeat_ext", inputs: { TIMES: { shadow: { type: "math_number", fields: { NUM: 3 } } } } }] }
    ]
  };

  /** Programme abrégé → JSON Blockly (pour les départs d'exercices et les corrigés).
   *  Instructions : ["quand","Bouton1","Clic",[…]] ["mettre","Label1.Texte",expr] ["jouer","Son1"] ["parler","Parole1",expr]
   *  ["ecran","Ecran2"] ["si",cond,[alors],[sinon]?] ["var","x",expr] ["ajouter","x",expr]
   *  Expressions : nombre, "texte", ["lire","C.P"], ["v","x"], ["op",a,"+",b], ["cmp",a,">",b], ["joindre",a,b,…],
   *  ["hasard",a,b], ["couleur","rouge"], ["image","chat"], ["son","ding"], ["vrai"], ["faux"], ["et",a,b], ["non",a] */
  function depuisAbrege(prog) {
    const vars = new Map(); const vid = n => { if (!vars.has(n)) vars.set(n, "v_" + n); return vars.get(n); };
    const OPS = { "+": "ADD", "-": "MINUS", "*": "MULTIPLY", "/": "DIVIDE" }, CMP = { "=": "EQ", "≠": "NEQ", "<": "LT", "≤": "LTE", ">": "GT", "≥": "GTE" };
    function expr(e) {
      if (typeof e === "number") return { block: { type: "math_number", fields: { NUM: e } } };
      if (typeof e === "string") return { block: { type: "text", fields: { TEXT: e } } };
      const [k, ...a] = e;
      const b = (type, fields, inputs, extra) => ({ block: Object.assign({ type }, fields ? { fields } : {}, inputs ? { inputs } : {}, extra || {}) });
      switch (k) {
        case "lire": return b("ai_lire", { PROP: a[0].replace(".", "|") });
        case "v": return b("variables_get", { VAR: { id: vid(a[0]) } });
        case "op": return b("math_arithmetic", { OP: OPS[a[1]] }, { A: expr(a[0]), B: expr(a[2]) });
        case "cmp": return b("logic_compare", { OP: CMP[a[1]] }, { A: expr(a[0]), B: expr(a[2]) });
        case "et": return b("logic_operation", { OP: "AND" }, { A: expr(a[0]), B: expr(a[1]) });
        case "non": return b("logic_negate", null, { BOOL: expr(a[0]) });
        case "joindre": { const inputs = {}; a.forEach((x, i) => inputs["ADD" + i] = expr(x)); return b("text_join", null, inputs, { extraState: { itemCount: a.length } }); }
        case "hasard": return b("math_random_int", null, { FROM: expr(a[0]), TO: expr(a[1]) });
        case "couleur": return b("ai_couleur", { COUL: a[0] });
        case "image": return b("ai_image", { IMG: a[0] });
        case "son": return b("ai_son", { SON: a[0] });
        case "vrai": return b("logic_boolean", { BOOL: "TRUE" });
        case "faux": return b("logic_boolean", { BOOL: "FALSE" });
      }
      throw new Error("expression inconnue " + k);
    }
    function instr(i) {
      const [k, ...a] = i;
      switch (k) {
        case "mettre": return { type: "ai_mettre", fields: { PROP: a[0].replace(".", "|") }, inputs: { VAL: expr(a[1]) } };
        case "jouer": return { type: "ai_jouer", fields: { C: a[0] } };
        case "parler": return { type: "ai_parler", fields: { C: a[0] }, inputs: { VAL: expr(a[1]) } };
        case "ecran": return { type: "ai_ecran", fields: { E: a[0] } };
        case "var": return { type: "variables_set", fields: { VAR: { id: vid(a[0]) } }, inputs: { VALUE: expr(a[1]) } };
        case "ajouter": return { type: "math_change", fields: { VAR: { id: vid(a[0]) } }, inputs: { DELTA: expr(a[1]) } };
        case "si": { const r = { type: "controls_if", inputs: { IF0: expr(a[0]), DO0: { block: suite(a[1]) } } }; if (a[2]) { r.extraState = { hasElse: true }; r.inputs.ELSE = { block: suite(a[2]) }; } return r; }
        case "repeter": return { type: "controls_repeat_ext", inputs: { TIMES: expr(a[0]), DO: { block: suite(a[1]) } } };
      }
      throw new Error("instruction inconnue " + k);
    }
    function suite(liste) {
      let premier = null, prec = null;
      (liste || []).forEach(i => { const b = instr(i); if (!premier) premier = b; else prec.next = { block: b }; prec = b; });
      return premier;
    }
    const blocks = []; let y = 20;
    prog.forEach(p => {
      if (p[0] === "quand") { const b = { type: "ai_quand", x: 20, y, fields: { EVT: p[1] + "|" + p[2] } }; const s = suite(p[3]); if (s) b.inputs = { FAIRE: { block: s } }; blocks.push(b); }
      else if (p[0] === "var") blocks.push({ type: "variables_set", x: 20, y, fields: { VAR: { id: vid(p[1]) } }, inputs: { VALUE: expr(p[2]) } });
      y += 140;
    });
    return { blocks: { languageVersion: 0, blocks }, variables: [...vars].map(([n, id]) => ({ name: n, id })) };
  }

  /** Traduit le plan de travail en JavaScript : seuls les blocs « quand … » (et les variables initialisées) comptent. */
  function compiler(Blockly, ws) {
    const G = window.javascript.javascriptGenerator;
    G.init(ws);
    const isoles = [];
    let corps = "";
    ws.getTopBlocks(true).forEach(b => {
      if (b.type === "ai_quand") corps += G.blockToCode(b);
      else if (b.type === "variables_set") { const c = G.blockToCode(b); corps = (typeof c === "string" ? c : "") + corps; }
      else isoles.push(b.type);
    });
    return { code: G.finish(corps), isoles };
  }

  /* ---------- Simulateur ---------- */
  const normal = v => String(v == null ? "" : v).trim().replace(/\s+/g, " ");
  const nombreOuTexte = v => (typeof v === "string" && /^\s*-?\d+([.,]\d+)?\s*$/.test(v)) ? Number(v.replace(",", ".")) : v;
  class Simulateur {
    constructor(app, o = {}) {
      this.app = JSON.parse(JSON.stringify(app)); this.o = o;
      this.etat = {}; tous(this.app).forEach(c => this.etat[c.nom] = { type: c.type, ecran: c.ecran, props: { ...c.props } });
      this.ecran = this.app.ecrans[0].nom; this.handlers = {}; this.paroles = []; this.sons = []; this.erreurs = []; this.minuteries = {};
      this.compte = 0; this.bulle = null;
    }
    charger(code) {
      const RT = this;
      const api = { quand: (c, ev, f) => { (this.handlers[c + "|" + ev] = this.handlers[c + "|" + ev] || []).push(f); },
        mettre: (c, p, v) => RT.mettre(c, p, v), lire: (c, p) => RT.lire(c, p), jouer: c => RT.jouer(c), parler: (c, t) => RT.parler(c, t),
        ouvrirEcran: e => RT.ouvrirEcran(e), boucle: () => { if (++RT.compte > 10000) throw new Error("Une boucle tourne trop longtemps."); } };
      try { new Function("RT", code)(api); } catch (e) { this.erreur(e); }
    }
    erreur(e) { const m = String(e && e.message || e); this.erreurs.push(m); if (this.o.surErreur) this.o.surErreur(m); }
    declencher(c, ev) {
      (this.handlers[c + "|" + ev] || []).forEach(f => { this.compte = 0; try { f(); } catch (e) { this.erreur(e); } });
      this.afficher();
    }
    demarrer() { this.afficher(); this.declencher(this.ecran, "Initialisation"); this.relancerHorloges(); }
    arreter() { Object.values(this.minuteries).forEach(clearInterval); this.minuteries = {}; }
    relancerHorloges() {
      if (!this.o.direct) return;
      Object.values(this.minuteries).forEach(clearInterval); this.minuteries = {};
      Object.entries(this.etat).filter(([, e]) => e.type === "Horloge" && e.ecran === this.ecran && e.props.Actif).forEach(([nom, e]) => {
        this.minuteries[nom] = setInterval(() => this.declencher(nom, "Chronomètre"), Math.max(100, Number(e.props.IntervalleMs) || 1000));
      });
    }
    verifierComposant(c, p) {
      const e = this.etat[c];
      if (!e) throw new Error(`Le composant ${c} n'existe pas.`);
      if (p && !(p in typeDe({ type: e.type }).props)) throw new Error(`${c} n'a pas de propriété ${p}.`);
      return e;
    }
    mettre(c, p, v) {
      const e = this.verifierComposant(c, p), d = typeDe({ type: e.type }).props[p];
      if (d.lecture) throw new Error(`${c}.${p} se lit seulement.`);
      if (d.t === "bool") v = v === true || v === "vrai" || v === "true";
      else if (d.t === "nombre") v = Number(v) || 0;
      else if (d.t === "couleur") v = nomCouleur(v);
      else v = v == null ? "" : (typeof v === "number" && !Number.isInteger(v) ? String(Math.round(v * 1000) / 1000) : String(v));
      e.props[p] = v;
      if (e.type === "Horloge") this.relancerHorloges();
      this.afficherPlusTard();
    }
    lire(c, p) { const e = this.verifierComposant(c, p); const v = e.props[p]; return p === "Texte" ? nombreOuTexte(v) : v; }
    jouer(c) { const e = this.verifierComposant(c); this.sons.push(e.props.Source); if (this.o.direct) jouerSon(e.props.Source); }
    parler(c, t) {
      this.verifierComposant(c); const txt = normal(t); this.paroles.push(txt);
      if (this.o.direct) {
        this.bulle = txt; this.afficherPlusTard(); clearTimeout(this.minBulle); this.minBulle = setTimeout(() => { this.bulle = null; this.afficher(); }, 2500);
        if (this.o.voix) dire(txt);
      }
    }
    ouvrirEcran(e) {
      if (!this.app.ecrans.some(x => x.nom === e)) throw new Error(`L'écran ${e} n'existe pas.`);
      this.ecran = e; this.afficherPlusTard(); this.relancerHorloges();
      Promise.resolve().then(() => this.declencher(e, "Initialisation"));
    }
    secouer() { Object.entries(this.etat).filter(([, e]) => e.type === "Accelerometre" && e.ecran === this.ecran).forEach(([n]) => this.declencher(n, "Secousse")); }
    incliner(x, y) { Object.values(this.etat).filter(e => e.type === "Accelerometre").forEach(e => { e.props.X = x; e.props.Y = y; }); }
    tic(nom, n = 1) { for (let i = 0; i < n; i++) { const e = this.etat[nom]; if (e && e.props.Actif && e.ecran === this.ecran) this.declencher(nom, "Chronomètre"); } }
    afficherPlusTard() { if (this.o.conteneur && !this.attente) { this.attente = true; Promise.resolve().then(() => { this.attente = false; this.afficher(); }); } }
    afficher() {
      const z = this.o.conteneur; if (!z) return;
      dessinerTelephone(z, this.app, this.ecran, nom => this.etat[nom].props, this.etat[this.ecran].props, {
        clic: nom => this.declencher(nom, "Clic"), saisie: (nom, v) => { this.etat[nom].props.Texte = v; }, bulle: this.bulle });
    }
  }

  /* ---------- Dessin du téléphone ---------- */
  function dessinerTelephone(z, app, ecran, propsDe, propsEcran, o = {}) {
    const ec = app.ecrans.find(e => e.nom === ecran) || app.ecrans[0];
    const actif = document.activeElement && z.contains(document.activeElement) ? document.activeElement.dataset.nom : null;
    z.innerHTML = "";
    const tel = document.createElement("div"); tel.className = "tel";
    tel.innerHTML = `<div class="tel-haut"><span>9:41</span><span>▂▄▆ 🔋</span></div><div class="tel-titre"></div><div class="tel-ecran"></div><div class="tel-bas"><span></span></div>`;
    tel.querySelector(".tel-titre").textContent = propsEcran.Titre;
    const zone = tel.querySelector(".tel-ecran"); zone.style.background = hexCouleur(propsEcran.CouleurFond);
    ec.composants.forEach(c => {
      if (!TYPES[c.type].visible) return;
      const p = propsDe(c.nom);
      if (!p.Visible && !o.design) return;
      let el;
      if (c.type === "Bouton") { el = document.createElement("button"); el.type = "button"; el.textContent = p.Texte; el.style.background = hexCouleur(p.CouleurFond); el.style.color = hexCouleur(p.CouleurTexte); el.style.fontSize = (Number(p.TailleTexte) || 16) + "px"; if (o.clic) el.onclick = () => o.clic(c.nom); }
      else if (c.type === "Label") { el = document.createElement("div"); el.className = "tel-label"; el.textContent = p.Texte; el.style.color = hexCouleur(p.CouleurTexte); el.style.background = hexCouleur(p.CouleurFond); el.style.fontSize = (Number(p.TailleTexte) || 16) + "px"; el.style.fontWeight = p.Gras ? "700" : "400"; }
      else if (c.type === "ZoneDeTexte") { el = document.createElement("input"); el.value = p.Texte; el.placeholder = p.Indice; if (o.saisie) el.oninput = () => o.saisie(c.nom, el.value); if (o.design) el.readOnly = true; }
      else if (c.type === "Image") { el = document.createElement("img"); el.src = imageSvg(p.Image); el.alt = p.Image; el.style.width = (Number(p.Largeur) || 120) + "px"; }
      el.classList.add("tel-comp"); el.dataset.nom = c.nom;
      if (o.design) { el.onclick = ev => { ev.preventDefault(); o.choisir && o.choisir(c.nom); }; if (o.selection === c.nom) el.classList.add("tel-sel"); if (!p.Visible) el.classList.add("tel-cache"); }
      zone.appendChild(el);
    });
    if (o.bulle) { const b = document.createElement("div"); b.className = "tel-bulle"; b.textContent = "🗣️ " + o.bulle; zone.appendChild(b); }
    if (o.design) zone.onclick = ev => { if (ev.target === zone) o.choisir && o.choisir(ec.nom); };
    z.appendChild(tel);
    if (actif) { const el = z.querySelector(`[data-nom="${actif}"]`); if (el && el.tagName === "INPUT") { el.focus(); el.setSelectionRange(el.value.length, el.value.length); } }
  }

  /* ---------- Tests automatiques ---------- */
  async function tester(Blockly, app, blocsJson, tests) {
    appCourante = () => app;
    const ws = new Blockly.Workspace();
    try { Blockly.serialization.workspaces.load(blocsJson || {}, ws); } catch (e) { return tests.map(t => ({ nom: t.nom, ok: false, m: "Programme illisible." })); }
    const { code } = compiler(Blockly, ws);
    ws.dispose();
    const res = [];
    for (const t of tests) {
      const sim = new Simulateur(app, {}); sim.charger(code); sim.demarrer();
      await Promise.resolve(); await Promise.resolve();
      let ok = true, m = "";
      for (const e of t.etapes) {
        const [k, ...a] = e;
        const echec = msg => { ok = false; m = msg; };
        if (k === "clic") { const st = sim.etat[a[0]]; if (!st) { echec(`Il manque le bouton ${a[0]}.`); break; } if (st.ecran !== sim.ecran || !st.props.Visible) { echec(`Le bouton ${a[0]} n'est pas affiché à l'écran.`); break; } sim.declencher(a[0], "Clic"); }
        else if (k === "taper") { if (!sim.etat[a[0]]) { echec(`Il manque ${a[0]}.`); break; } sim.etat[a[0]].props.Texte = String(a[1]); }
        else if (k === "secouer") sim.secouer();
        else if (k === "incliner") sim.incliner(a[0], a[1]);
        else if (k === "tic") sim.tic(a[0], a[1] || 1);
        else if (k === "voir") { const st = sim.etat[a[0]]; const v = st ? st.props[a[1]] : undefined; const att = a[2];
          const egal = typeof att === "boolean" ? v === att : (TYPES[st && st.type] && TYPES[st.type].props[a[1]] && TYPES[st.type].props[a[1]].t === "couleur") || a[1] === "CouleurFond" ? nomCouleur(v) === nomCouleur(att) : normal(v).toLowerCase() === normal(att).toLowerCase();
          if (!egal) { echec(a[3] || `${a[0]}.${a[1]} devrait valoir « ${typeof att === "boolean" ? (att ? "vrai" : "faux") : att} » ; il vaut « ${typeof v === "boolean" ? (v ? "vrai" : "faux") : normal(v)} ».`); break; } }
        else if (k === "voirDans") { const st = sim.etat[a[0]]; const v = Number(st && st.props[a[1]]); if (!(v >= a[2] && v <= a[3]) || !Number.isInteger(v)) { echec(a[4] || `${a[0]}.${a[1]} devrait être un nombre entre ${a[2]} et ${a[3]} ; il vaut « ${normal(st && st.props[a[1]])} ».`); break; } }
        else if (k === "ecran") { await Promise.resolve(); if (sim.ecran !== a[0]) { echec(a[1] || `L'écran affiché devrait être ${a[0]} (c'est ${sim.ecran}).`); break; } }
        else if (k === "parle") { const p = sim.paroles[sim.paroles.length - 1] || ""; if (!normal(p).toLowerCase().includes(normal(a[0]).toLowerCase())) { echec(a[1] || `Le téléphone devrait dire « ${a[0]} »${p ? ` ; il a dit « ${p} »` : " ; il n'a rien dit"}.`); break; } }
        else if (k === "son") { if (!sim.sons.includes(a[0])) { echec(a[1] || `Le son « ${a[0]} » devrait être joué.`); break; } sim.sons = []; }
        else if (k === "pasDeSon") { if (sim.sons.length) { echec(a[0] || "Aucun son ne devrait être joué."); break; } }
        else if (k === "composant") { const ok2 = composants(app).some(c => c.type === a[0] && (!a[1] || normal(c.props[a[1]]).toLowerCase() === normal(a[2]).toLowerCase())); if (!ok2) { echec(a[3] || `Il manque un composant ${TYPES[a[0]].nom}${a[1] ? ` avec ${a[1]} = « ${a[2]} »` : ""}.`); break; } }
        else if (k === "ecrans") { if (app.ecrans.length < a[0]) { echec(`Il faut au moins ${a[0]} écrans.`); break; } }
        await Promise.resolve(); await Promise.resolve();
      }
      if (ok && sim.erreurs.length) { ok = false; m = "Erreur pendant l'exécution : " + sim.erreurs[0]; }
      res.push({ nom: t.nom, ok, m });
    }
    return res;
  }

  /** Critères du projet, vérifiés en direct. */
  function criteres(Blockly, app, blocsJson) {
    const cs = composants(app);
    const blocs = []; (function parcourir(o) { if (!o || typeof o !== "object") return; if (o.type) blocs.push(o); Object.values(o).forEach(parcourir); })(blocsJson && blocsJson.blocks);
    const evts = blocs.filter(b => b.type === "ai_quand").length;
    return [
      ["Au moins 5 composants visibles (boutons, labels, zones de texte, images)", cs.filter(c => TYPES[c.type].visible).length >= 5],
      ["Au moins 2 écrans, et un bouton qui passe de l'un à l'autre", app.ecrans.length >= 2 && blocs.some(b => b.type === "ai_ecran")],
      ["Au moins 3 événements « quand … »", evts >= 3],
      ["Une variable", blocs.some(b => b.type === "variables_set" || b.type === "math_change")],
      ["Une condition « si … »", blocs.some(b => b.type === "controls_if")],
      ["Un son ou une parole", blocs.some(b => b.type === "ai_jouer" || b.type === "ai_parler")],
      ["Un capteur : l'accéléromètre (secousse) ou l'horloge", blocs.some(b => b.type === "ai_quand" && /\|(Secousse|Chronomètre)$/.test((b.fields || {}).EVT || ""))]
    ];
  }

  return { dire, TYPES, ECRAN, COULEURS, IMAGES, SONS, typeDe, hexCouleur, nomCouleur, imageSvg, jouerSon, nouvelleAppli, depuisAbregeAppli, composants, tous, trouver, ajouter, ajouterEcran, nomLibre,
    definirBlocs, TOOLBOX, depuisAbrege, compiler, Simulateur, dessinerTelephone, tester, criteres, fixerAppli: f => { appCourante = f; } };
})();
