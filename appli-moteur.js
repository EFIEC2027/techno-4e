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
    "trophée": "🏆", cadeau: "🎁", pouce: "👍", fleur: "🌸", ballon: "⚽", musique: "🎵", maison: "🏠", voiture: "🚗", livre: "📘",
    panier: "🧺", taupe: "🐹", "fantôme": "👻", alien: "👾", "astéroïde": "🪨", "pièce": "🪙", poisson: "🐟", requin: "🦈", abeille: "🐝", fraise: "🍓", bombe: "💣", dragon: "🐉", licorne: "🦄", explosion: "💥", "trou": "🕳️", lapin: "🐰", "météorite": "☄️", "diamant": "💎", perroquet: "🦜", dinosaure: "🦖", singe: "🐵", banane: "🍌", pizza: "🍕", "clown": "🤡", "fou rire": "🤣", "lunettes": "😎", "étonné": "😮", "endormi": "😴", "tournis": "😵‍💫", "baleine": "🐳", "grenouille": "🐸" };
  const IMAGES = Object.keys(EMOJIS).concat(["dé 1", "dé 2", "dé 3", "dé 4", "dé 5", "dé 6", "feu rouge", "feu orange", "feu vert", "balle rouge", "balle bleue", "balle verte", "balle jaune", "raquette", "brique"]);
  function imageSvg(nom) {
    let corps;
    const m = /^dé ([1-6])$/.exec(nom), f = /^feu (rouge|orange|vert)$/.exec(nom), bl = /^balle (rouge|bleue|verte|jaune)$/.exec(nom);
    if (bl) { const c = { rouge: "#e53935", bleue: "#1e88e5", verte: "#43a047", jaune: "#fdd835" }[bl[1]]; corps = `<defs><radialGradient id="g" cx="35%" cy="35%"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="${c}"/><stop offset="1" stop-color="#222"/></radialGradient></defs><circle cx="50" cy="50" r="46" fill="url(#g)"/>`; }
    else if (nom === "raquette") corps = `<rect x="2" y="38" width="96" height="24" rx="12" fill="#6c3fd1" stroke="#fff" stroke-width="4"/>`;
    else if (nom === "brique") corps = `<rect x="2" y="25" width="96" height="50" rx="6" fill="#d9542b" stroke="#7a2b12" stroke-width="4"/><path d="M2 50h96M50 25v25M26 50v25M74 50v25" stroke="#7a2b12" stroke-width="3"/>`;
    else if (m) {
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
    erreur: [[220, .18, "square"], [160, .3, "square"]], klaxon: [[392, .45, "sawtooth"]], sonnette: [[988, .15, "sine"], [784, .3, "sine"]], tambour: [[90, .2, "triangle"]],
    "pièce": [[988, .07, "square"], [1319, .22, "square"]], saut: [[392, .07, "square"], [523, .07, "square"], [784, .12, "square"]], laser: [[1400, .06, "sawtooth"], [900, .06, "sawtooth"], [500, .1, "sawtooth"]],
    explosion: [[110, .12, "sawtooth"], [70, .35, "sawtooth"]], victoire: [[523, .1, "triangle"], [659, .1, "triangle"], [784, .1, "triangle"], [1047, .4, "triangle"]], "perdu": [[392, .18, "triangle"], [330, .18, "triangle"], [262, .45, "triangle"]],
    miaou: [[700, .1, "sine"], [950, .16, "sine"], [820, .12, "sine"], [600, .3, "sine"]], ouaf: [[330, .09, "sawtooth"], [260, .16, "sawtooth"]], pouet: [[98, .12, "sawtooth"], [82, .14, "sawtooth"], [92, .1, "sawtooth"], [70, .32, "sawtooth"]],
    boing: [[180, .06, "sine"], [420, .06, "sine"], [260, .06, "sine"], [520, .22, "sine"]], coucou: [[784, .22, "sine"], [622, .4, "sine"]], "rire": [[600, .08, "square"], [450, .08, "square"], [600, .08, "square"], [450, .08, "square"], [600, .08, "square"], [450, .2, "square"]] };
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
      const u = new SpeechSynthesisUtterance(String(texte));
      u.lang = "fr-FR"; if (voixFr) u.voice = voixFr; u.rate = 1; u.pitch = 1.1;
      const parler = () => { speechSynthesis.speak(u); speechSynthesis.resume(); };
      // Chrome avale parfois une phrase lancée juste après cancel() : on attend un peu dans ce cas.
      if (speechSynthesis.speaking || speechSynthesis.pending) { speechSynthesis.cancel(); setTimeout(parler, 80); } else parler();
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
    Toile: { icone: "🎨", nom: "Toile (zone de jeu)", visible: true, aide: "La zone de jeu où bougent les lutins. Elle fait 240 de large ; X va vers la droite, Y vers le bas.", evts: ["Toucher", "Glisser"],
      params: { Toucher: ["x", "y"], Glisser: ["x", "y"] }, props: { CouleurFond: T("couleur", "bleu foncé"), Hauteur: T("nombre", 300), Visible: T("bool", true) } },
    Lutin: { icone: "👾", nom: "Lutin (personnage)", visible: false, surToile: true, aide: "Un personnage ou un objet qui se déplace sur la toile. Vitesse : pas par instant ; Direction en degrés (0 = droite, 90 = haut, 180 = gauche, 270 = bas).",
      evts: ["Toucher", "Collision", "BordAtteint"], params: { Toucher: ["x", "y"], Collision: ["autre"], BordAtteint: ["bord"] },
      props: { Image: T("image", "balle rouge"), X: T("nombre", 100), Y: T("nombre", 100), Taille: T("nombre", 40), Vitesse: T("nombre", 0), Direction: T("nombre", 0), Visible: T("bool", true) } },
    Accelerometre: { icone: "📳", nom: "Accéléromètre", visible: false, aide: "Détecte quand on secoue ou incline le téléphone. Sur l'ordinateur : flèches du clavier = incliner, Espace = secouer.", evts: ["Secousse", "Changement"], params: { Changement: ["x", "y"] },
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
    const o = tous(app).flatMap(c => { const t = typeDe(c); return (t.evts || []).map(ev => [`${c.nom}.${ev}` + (t.params && t.params[ev] ? ` (${t.params[ev].join(", ")})` : ""), `${c.nom}|${ev}`]); });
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
    D("ai_param", function () { this.appendDummyInput().appendField("valeur de l'événement").appendField(new Blockly.FieldDropdown([["x", "x"], ["y", "y"], ["autre (lutin touché)", "autre"], ["bord", "bord"]]), "P");
      this.setOutput(true); this.setColour("#c88a1a"); this.setTooltip("x, y : où on a touché ou l'inclinaison ; autre : le lutin cogné (Collision) ; bord : haut, bas, gauche ou droite (BordAtteint)."); });
    D("ai_rebondir", function () { this.appendDummyInput().appendField("faire rebondir").appendField(new Blockly.FieldDropdown(optionsType("Lutin")), "C");
      this.setPreviousStatement(true); this.setNextStatement(true); this.setColour("#d0507a"); this.setTooltip("Le lutin repart dans l'autre sens, comme une balle sur le bord."); });
    D("ai_deplacer", function () { this.appendValueInput("X").appendField("déplacer").appendField(new Blockly.FieldDropdown(optionsType("Lutin")), "C").appendField("vers x"); this.appendValueInput("Y").appendField("y"); this.setInputsInline(true);
      this.setPreviousStatement(true); this.setNextStatement(true); this.setColour("#d0507a"); });
    D("ai_notifier", function () { this.appendValueInput("VAL").appendField("afficher la notification");
      this.setPreviousStatement(true); this.setNextStatement(true); this.setColour("#7b4fa0"); });
    D("ai_vibrer", function () { this.appendDummyInput().appendField("faire vibrer le téléphone 📳");
      this.setPreviousStatement(true); this.setNextStatement(true); this.setColour("#7b4fa0"); });
    D("ai_sonner", function () { this.appendDummyInput().appendField("jouer le son 🔊").appendField(new Blockly.FieldDropdown(Object.keys(SONS).map(n => [n, n])), "SON");
      this.setPreviousStatement(true); this.setNextStatement(true); this.setColour("#7b4fa0"); });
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
    G.forBlock.ai_param = b => [`RT.param(${JSON.stringify(b.getFieldValue("P"))})`, F];
    G.forBlock.ai_rebondir = b => `RT.rebondir(${JSON.stringify(b.getFieldValue("C"))});\n`;
    G.forBlock.ai_deplacer = b => `RT.deplacer(${JSON.stringify(b.getFieldValue("C"))}, ${G.valueToCode(b, "X", Ord.NONE) || 0}, ${G.valueToCode(b, "Y", Ord.NONE) || 0});\n`;
    G.forBlock.ai_notifier = b => `RT.notifier(${val(b, "VAL")});\n`;
    G.forBlock.ai_vibrer = () => `RT.vibrer();\n`;
    G.forBlock.ai_sonner = b => `RT.sonner(${JSON.stringify(b.getFieldValue("SON"))});\n`;
    G.INFINITE_LOOP_TRAP = "RT.boucle();\n";
  }
  const TOOLBOX = {
    kind: "categoryToolbox", contents: [
      { kind: "category", name: "Événements", colour: "#c88a1a", contents: [{ kind: "block", type: "ai_quand" }] },
      { kind: "category", name: "Composants", colour: "#2e8b57", contents: [{ kind: "block", type: "ai_mettre" }, { kind: "block", type: "ai_lire" },
        { kind: "block", type: "ai_jouer" }, { kind: "block", type: "ai_parler", inputs: { VAL: { shadow: { type: "text", fields: { TEXT: "Bonjour" } } } } }, { kind: "block", type: "ai_ecran" }] },
      { kind: "category", name: "🎮 Jeux et lutins", colour: "#d0507a", contents: [{ kind: "block", type: "ai_param" },
        { kind: "block", type: "ai_deplacer", inputs: { X: { shadow: { type: "math_number", fields: { NUM: 100 } } }, Y: { shadow: { type: "math_number", fields: { NUM: 100 } } } } },
        { kind: "block", type: "ai_rebondir" }, { kind: "block", type: "ai_sonner" }, { kind: "block", type: "ai_notifier", inputs: { VAL: { shadow: { type: "text", fields: { TEXT: "Bravo !" } } } } }, { kind: "block", type: "ai_vibrer" }] },
      { kind: "category", name: "Couleurs, images, sons", colour: "#808080", contents: [{ kind: "block", type: "ai_couleur" }, { kind: "block", type: "ai_image" }, { kind: "block", type: "ai_son" }] },
      { kind: "category", name: "Logique", colour: "#5b80a5", contents: [{ kind: "block", type: "controls_if" }, { kind: "block", type: "controls_if", extraState: { hasElse: true } },
        { kind: "block", type: "logic_compare" }, { kind: "block", type: "logic_operation" }, { kind: "block", type: "logic_negate" }, { kind: "block", type: "logic_boolean" }] },
      { kind: "category", name: "Maths", colour: "#5b67a5", contents: [{ kind: "block", type: "math_number" }, { kind: "block", type: "math_arithmetic" },
        { kind: "block", type: "math_random_int", inputs: { FROM: { shadow: { type: "math_number", fields: { NUM: 1 } } }, TO: { shadow: { type: "math_number", fields: { NUM: 6 } } } } },
        { kind: "block", type: "math_round" }, { kind: "block", type: "math_modulo" }, { kind: "block", type: "math_single", fields: { OP: "ABS" } }] },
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
        case "param": return b("ai_param", { P: a[0] });
        case "mod": return b("math_modulo", null, { DIVIDEND: expr(a[0]), DIVISOR: expr(a[1]) });
        case "abs": return b("math_single", { OP: "ABS" }, { NUM: expr(a[0]) });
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
        case "rebondir": return { type: "ai_rebondir", fields: { C: a[0] } };
        case "deplacer": return { type: "ai_deplacer", fields: { C: a[0] }, inputs: { X: expr(a[1]), Y: expr(a[2]) } };
        case "notifier": return { type: "ai_notifier", inputs: { VAL: expr(a[0]) } };
        case "vibrer": return { type: "ai_vibrer" };
        case "sonner": return { type: "ai_sonner", fields: { SON: a[0] } };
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
  const LARGEUR_TOILE = 240;
  class Simulateur {
    constructor(app, o = {}) {
      this.app = JSON.parse(JSON.stringify(app)); this.o = o;
      this.etat = {}; tous(this.app).forEach(c => this.etat[c.nom] = { type: c.type, ecran: c.ecran, props: { ...c.props } });
      this.ecran = this.app.ecrans[0].nom; this.handlers = {}; this.paroles = []; this.sons = []; this.erreurs = []; this.minuteries = {};
      this.compte = 0; this.bulle = null; this.notif = null; this.params = {}; this.contacts = new Set(); this.notifs = [];
    }
    charger(code) {
      const RT = this;
      const api = { quand: (c, ev, f) => { (this.handlers[c + "|" + ev] = this.handlers[c + "|" + ev] || []).push(f); },
        mettre: (c, p, v) => RT.mettre(c, p, v), lire: (c, p) => RT.lire(c, p), jouer: c => RT.jouer(c), parler: (c, t) => RT.parler(c, t),
        ouvrirEcran: e => RT.ouvrirEcran(e), param: n => RT.param(n), rebondir: c => RT.rebondir(c), deplacer: (c, x, y) => RT.deplacer(c, x, y),
        notifier: t => RT.notifier(t), vibrer: () => RT.vibrer(), sonner: s => RT.sonner(s),
        boucle: () => { if (++RT.compte > 10000) throw new Error("Une boucle tourne trop longtemps."); } };
      try { new Function("RT", code)(api); } catch (e) { this.erreur(e); }
    }
    erreur(e) { const m = String(e && e.message || e); if (this.erreurs.includes(m)) return; this.erreurs.push(m); if (this.o.surErreur) this.o.surErreur(m); }
    declencher(c, ev, params) {
      const h = this.handlers[c + "|" + ev]; if (!h) return;
      const avant = this.params; this.params = params || {};
      h.forEach(f => { this.compte = 0; try { f(); } catch (e) { this.erreur(e); } });
      this.params = avant;
      this.afficherPlusTard();
    }
    param(n) {
      if (!(n in this.params)) throw new Error(`« valeur de l'événement ${n} » n'existe que dans un événement qui la donne (${n === "autre" ? "Collision" : n === "bord" ? "BordAtteint" : "Toucher, Glisser ou Changement"}).`);
      return this.params[n];
    }
    demarrer() { this.afficher(); this.declencher(this.ecran, "Initialisation"); this.relancerHorloges(); }
    arreter() { Object.values(this.minuteries).forEach(clearInterval); this.minuteries = {}; clearInterval(this.jeu); this.jeu = null; }
    relancerHorloges() {
      if (!this.o.direct) return;
      Object.values(this.minuteries).forEach(clearInterval); this.minuteries = {};
      Object.entries(this.etat).filter(([, e]) => e.type === "Horloge" && e.ecran === this.ecran && e.props.Actif).forEach(([nom, e]) => {
        this.minuteries[nom] = setInterval(() => this.declencher(nom, "Chronomètre"), Math.max(50, Number(e.props.IntervalleMs) || 1000));
      });
      clearInterval(this.jeu); this.jeu = null;
      if (Object.values(this.etat).some(e => e.type === "Lutin" && e.ecran === this.ecran)) this.jeu = setInterval(() => this.avancer(1), 50);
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
      else if (d.t === "nombre") { const n = Number(v); if (v !== "" && isNaN(n)) throw new Error(`${c}.${p} attend un nombre, pas « ${v} ».`); v = n || 0; }
      else if (d.t === "couleur") { v = nomCouleur(v); if (!(String(v).toLowerCase() in COULEURS) && !/^#[0-9a-f]{6}$/i.test(v)) throw new Error(`« ${v} » n'est pas une couleur : utilise le bloc « couleur ».`); }
      else v = v == null ? "" : (typeof v === "number" && !Number.isInteger(v) ? String(Math.round(v * 1000) / 1000) : String(v));
      e.props[p] = v;
      if (e.type === "Horloge") this.relancerHorloges();
      this.afficherPlusTard();
    }
    lire(c, p) { const e = this.verifierComposant(c, p); const v = e.props[p]; return p === "Texte" ? nombreOuTexte(v) : v; }
    jouer(c) { const e = this.verifierComposant(c); this.sonner(e.props.Source); }
    sonner(nom) { this.sons.push(nom); if (this.o.direct) jouerSon(nom); }
    parler(c, t) {
      this.verifierComposant(c); const txt = normal(t); this.paroles.push(txt);
      if (this.o.direct) {
        this.bulle = txt; this.afficherPlusTard(); clearTimeout(this.minBulle); this.minBulle = setTimeout(() => { this.bulle = null; this.afficher(); }, 2500);
        if (this.o.voix) dire(txt);
      }
    }
    notifier(t) {
      const txt = normal(t); this.notifs.push(txt);
      if (this.o.direct) { this.notif = txt; this.afficherPlusTard(); clearTimeout(this.minNotif); this.minNotif = setTimeout(() => { this.notif = null; this.afficher(); }, 2000); }
    }
    vibrer() {
      this.vibrations = (this.vibrations || 0) + 1;
      if (!this.o.direct) return;
      try { navigator.vibrate && navigator.vibrate(200); } catch {}
      const t = this.o.conteneur; if (t) { t.classList.remove("vibre"); void t.offsetWidth; t.classList.add("vibre"); }
    }
    ouvrirEcran(e) {
      if (!this.app.ecrans.some(x => x.nom === e)) throw new Error(`L'écran ${e} n'existe pas.`);
      this.ecran = e; this.contacts.clear(); this.afficherPlusTard(); this.relancerHorloges();
      Promise.resolve().then(() => this.declencher(e, "Initialisation"));
    }
    secouer() { Object.entries(this.etat).filter(([, e]) => e.type === "Accelerometre" && e.ecran === this.ecran).forEach(([n]) => this.declencher(n, "Secousse")); }
    incliner(x, y) {
      Object.entries(this.etat).filter(([, e]) => e.type === "Accelerometre").forEach(([n, e]) => {
        if (e.props.X === x && e.props.Y === y) return;
        e.props.X = x; e.props.Y = y;
        if (e.ecran === this.ecran) this.declencher(n, "Changement", { x, y });
      });
    }
    tic(nom, n = 1) { for (let i = 0; i < n; i++) { const e = this.etat[nom]; if (e && e.props.Actif && e.ecran === this.ecran) this.declencher(nom, "Chronomètre"); } }
    /* ----- Jeux : toile et lutins ----- */
    toile() { return Object.entries(this.etat).find(([, e]) => e.type === "Toile" && e.ecran === this.ecran) || null; }
    lutins() { return Object.entries(this.etat).filter(([, e]) => e.type === "Lutin" && e.ecran === this.ecran); }
    rebondir(c) {
      const e = this.verifierComposant(c), b = this.params.bord || e.dernierBord;
      if (!Number(e.props.Vitesse)) this.erreur(`${c} ne bouge pas (sa Vitesse vaut 0), donc on ne le voit pas rebondir. Donne-lui d'abord une Vitesse (par exemple « mettre ${c}.Vitesse à 5 ») et une Direction.`);
      let d = Number(e.props.Direction) || 0;
      if (b === "haut" || b === "bas") d = -d; else if (b === "gauche" || b === "droite") d = 180 - d; else d = d + 180;
      e.props.Direction = ((d % 360) + 360) % 360;
      this.afficherPlusTard();
    }
    deplacer(c, x, y) { const e = this.verifierComposant(c); e.props.X = Number(x) || 0; e.props.Y = Number(y) || 0; this.afficherPlusTard(); }
    avancer(n = 1) {
      const t = this.toile(); if (!t) return;
      const H = Number(t[1].props.Hauteur) || 300;
      for (let k = 0; k < n; k++) {
        for (const [nom, e] of this.lutins()) {
          const v = Number(e.props.Vitesse) || 0; if (!v) continue;
          const a = (Number(e.props.Direction) || 0) * Math.PI / 180, T = Number(e.props.Taille) || 40;
          e.props.X = Math.round(((Number(e.props.X) || 0) + v * Math.cos(a)) * 100) / 100;
          e.props.Y = Math.round(((Number(e.props.Y) || 0) - v * Math.sin(a)) * 100) / 100;
          let bord = null;
          if (e.props.X < 0) { e.props.X = 0; bord = "gauche"; } else if (e.props.X > LARGEUR_TOILE - T) { e.props.X = LARGEUR_TOILE - T; bord = "droite"; }
          if (e.props.Y < 0) { e.props.Y = 0; bord = "haut"; } else if (e.props.Y > H - T) { e.props.Y = H - T; bord = "bas"; }
          if (bord) { e.dernierBord = bord; this.declencher(nom, "BordAtteint", { bord }); }
        }
        const ls = this.lutins().filter(([, e]) => e.props.Visible);
        const maintenant = new Set();
        for (let i = 0; i < ls.length; i++) for (let j = i + 1; j < ls.length; j++) {
          const [na, a] = ls[i], [nb, b] = ls[j], ta = Number(a.props.Taille) || 40, tb = Number(b.props.Taille) || 40;
          const m = .15;  // marge : il faut vraiment se toucher
          if (a.props.X + ta * (1 - m) > b.props.X + tb * m && b.props.X + tb * (1 - m) > a.props.X + ta * m && a.props.Y + ta * (1 - m) > b.props.Y + tb * m && b.props.Y + tb * (1 - m) > a.props.Y + ta * m) {
            const cle = na + "|" + nb; maintenant.add(cle);
            if (!this.contacts.has(cle)) { this.declencher(na, "Collision", { autre: nb }); this.declencher(nb, "Collision", { autre: na }); }
          }
        }
        this.contacts = maintenant;
      }
      this.majLutins();
    }
    majLutins() {
      const z = this.o.conteneur; if (!z) return;
      if (this.attente) return;
      for (const [nom, e] of this.lutins()) {
        const im = z.querySelector('[data-lutin="' + (window.CSS && CSS.escape ? CSS.escape(nom) : nom) + '"]');
        if (!im) { if (e.props.Visible) { this.afficherPlusTard(); return; } continue; }
        if (!e.props.Visible || im.alt !== nom || im.dataset.image !== String(e.props.Image)) { this.afficherPlusTard(); return; }
        const T = Number(e.props.Taille) || 40;
        im.style.left = (Number(e.props.X) || 0) + "px"; im.style.top = (Number(e.props.Y) || 0) + "px"; im.style.width = im.style.height = T + "px";
      }
    }
    toucher(x, y) {
      const t = this.toile(); if (!t) return;
      const touches = this.lutins().filter(([, e]) => e.props.Visible && x >= e.props.X && x <= e.props.X + (Number(e.props.Taille) || 40) && y >= e.props.Y && y <= e.props.Y + (Number(e.props.Taille) || 40));
      touches.forEach(([n]) => this.declencher(n, "Toucher", { x, y }));
      this.declencher(t[0], "Toucher", { x, y });
    }
    glisser(x, y) { const t = this.toile(); if (t) this.declencher(t[0], "Glisser", { x, y }); }
    afficherPlusTard() { if (this.o.conteneur && !this.attente) { this.attente = true; requestAnimationFrame(() => { this.attente = false; this.afficher(); }); } }
    afficher() {
      const z = this.o.conteneur; if (!z) return;
      dessinerTelephone(z, this.app, this.ecran, nom => this.etat[nom].props, this.etat[this.ecran].props, {
        clic: nom => this.declencher(nom, "Clic"), saisie: (nom, v) => { this.etat[nom].props.Texte = v; }, bulle: this.bulle, notif: this.notif,
        toucher: (x, y) => this.toucher(x, y), glisser: (x, y) => this.glisser(x, y) });
    }
  }

  /* ---------- Dessin du téléphone ---------- */
  function dessinerTelephone(z, app, ecran, propsDe, propsEcran, o = {}) {
    const ec = app.ecrans.find(e => e.nom === ecran) || app.ecrans[0];
    const actif = document.activeElement && z.contains(document.activeElement) ? document.activeElement.dataset.nom : null;
    const ancien = z.querySelector(".tel"), echelle = ancien ? [ancien.style.transform, ancien.style.marginBottom] : null;
    z.innerHTML = "";
    const tel = document.createElement("div"); tel.className = "tel";
    if (echelle) { tel.style.transform = echelle[0]; tel.style.marginBottom = echelle[1]; }
    tel.innerHTML = `<div class="tel-haut"><span>9:41</span><span>▂▄▆ 🔋</span></div><div class="tel-titre"></div><div class="tel-ecran"></div><div class="tel-bas"><span></span></div>`;
    tel.querySelector(".tel-titre").textContent = propsEcran.Titre;
    const zone = tel.querySelector(".tel-ecran"); zone.style.background = hexCouleur(propsEcran.CouleurFond);
    ec.composants.forEach(c => {
      if (!TYPES[c.type].visible) return;
      const p = propsDe(c.nom);
      if (!p.Visible && !o.design) return;
      let el;
      if (c.type === "Bouton") { el = document.createElement("button"); el.type = "button"; el.textContent = p.Texte; el.style.background = hexCouleur(p.CouleurFond); el.style.color = hexCouleur(p.CouleurTexte); el.style.fontSize = (Number(p.TailleTexte) || 16) + "px"; if (o.clic) el.onclick = ev => { if (ev.detail === 0) o.clic(c.nom); }; }
      else if (c.type === "Label") { el = document.createElement("div"); el.className = "tel-label"; el.textContent = p.Texte; el.style.color = hexCouleur(p.CouleurTexte); el.style.background = hexCouleur(p.CouleurFond); el.style.fontSize = (Number(p.TailleTexte) || 16) + "px"; el.style.fontWeight = p.Gras ? "700" : "400"; }
      else if (c.type === "ZoneDeTexte") { el = document.createElement("input"); el.value = p.Texte; el.placeholder = p.Indice; if (o.saisie) el.oninput = () => o.saisie(c.nom, el.value); if (o.design) el.readOnly = true; }
      else if (c.type === "Image") { el = document.createElement("img"); el.src = imageSvg(p.Image); el.alt = p.Image; el.style.width = (Number(p.Largeur) || 120) + "px"; }
      else if (c.type === "Toile") {
        el = document.createElement("div"); el.className = "tel-toile"; el.style.background = hexCouleur(p.CouleurFond); el.style.height = (Number(p.Hauteur) || 300) + "px"; el.style.width = LARGEUR_TOILE + "px";
        ec.composants.filter(x => x.type === "Lutin").forEach(l => {
          const q = propsDe(l.nom); if (!q.Visible && !o.design) return;
          const im = document.createElement("img"); im.className = "tel-lutin" + (o.design && o.selection === l.nom ? " tel-sel" : "") + (!q.Visible ? " tel-cache" : "");
          im.src = imageSvg(q.Image); im.alt = l.nom; im.draggable = false; im.dataset.lutin = l.nom; im.dataset.image = String(q.Image);
          const T = Number(q.Taille) || 40; im.style.cssText = `left:${Number(q.X) || 0}px;top:${Number(q.Y) || 0}px;width:${T}px;height:${T}px`;
          el.appendChild(im);
        });
        const coord = ev => { const t = z.querySelector(".tel-toile"); const r = t.getBoundingClientRect(); const k = LARGEUR_TOILE / r.width; return [Math.round((ev.clientX - r.left) * k), Math.round((ev.clientY - r.top) * k)]; };
        el.onpointerdown = ev => {
          ev.preventDefault();
          const [x, y] = coord(ev);
          if (o.design) { const nomL = ev.target.dataset && ev.target.dataset.lutin; if (nomL) { o.choisir && o.choisir(nomL); z._glisse = { lutin: nomL, dx: x - (Number(propsDe(nomL).X) || 0), dy: y - (Number(propsDe(nomL).Y) || 0) }; } else { o.choisir && o.choisir(c.nom); } return; }
          z._glisse = { toile: true }; o.toucher && o.toucher(x, y);
        };
        if (!z._ecoute) {
          z._ecoute = true;
          z.addEventListener("pointermove", ev => { const g = z._glisse; if (!g || !z.querySelector(".tel-toile")) return; const [x, y] = coord(ev); if (g.lutin && z._placer) z._placer(g.lutin, x - g.dx, y - g.dy); else if (g.toile && z._glisserCb) z._glisserCb(x, y); });
          window.addEventListener("pointerup", () => { z._glisse = null; });
        }
        z._placer = o.placer; z._glisserCb = o.glisser;
      }
      el.classList.add("tel-comp"); el.dataset.nom = c.nom;
      if (o.design) { if (c.type !== "Toile") el.onclick = ev => { ev.preventDefault(); o.choisir && o.choisir(c.nom); }; if (o.selection === c.nom) el.classList.add("tel-sel"); if (!p.Visible) el.classList.add("tel-cache"); }
      zone.appendChild(el);
    });
    z._clic = o.clic;
    if (!z._ecouteClic) {
      // Le téléphone est redessiné souvent (jeux, horloges) : on suit l'appui sur le conteneur, qui ne change pas.
      z._ecouteClic = true;
      const nomBouton = ev => { const b = ev.target && ev.target.closest && ev.target.closest("button.tel-comp"); return b ? b.dataset.nom : null; };
      z.addEventListener("pointerdown", ev => { z._appui = nomBouton(ev); });
      z.addEventListener("pointerup", ev => { const n = nomBouton(ev), a = z._appui; z._appui = null; if (a && n === a && z._clic) z._clic(a); });
    }
    if (o.bulle) { const b = document.createElement("div"); b.className = "tel-bulle"; b.textContent = "🗣️ " + o.bulle; zone.appendChild(b); }
    if (o.notif) { const b = document.createElement("div"); b.className = "tel-notif"; b.textContent = o.notif; zone.appendChild(b); }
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
        else if (k === "avancer") sim.avancer(a[0] || 1);
        else if (k === "toucher") sim.toucher(a[0], a[1]);
        else if (k === "glisser") sim.glisser(a[0], a[1]);
        else if (k === "toucherLutin") { const st = sim.etat[a[0]]; if (!st) { echec(`Il manque le lutin ${a[0]}.`); break; } const T = Number(st.props.Taille) || 40; sim.toucher(Number(st.props.X) + T / 2, Number(st.props.Y) + T / 2); }
        else if (k === "voirEntre") { const st = sim.etat[a[0]]; const v = Number(st && st.props[a[1]]); if (!(v >= a[2] && v <= a[3])) { echec(a[4] || `${a[0]}.${a[1]} devrait être entre ${a[2]} et ${a[3]} ; il vaut ${normal(st && st.props[a[1]])}.`); break; } }
        else if (k === "notif") { const p = sim.notifs[sim.notifs.length - 1] || ""; if (!normal(p).toLowerCase().includes(normal(a[0]).toLowerCase())) { echec(a[1] || `Une notification « ${a[0]} » devrait s'afficher.`); break; } }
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
      ["Un son ou une parole", blocs.some(b => b.type === "ai_jouer" || b.type === "ai_parler" || b.type === "ai_sonner")],
      ["Un capteur : accéléromètre, horloge, toucher ou collision", blocs.some(b => b.type === "ai_quand" && /\|(Secousse|Changement|Chronomètre|Toucher|Glisser|Collision|BordAtteint)$/.test((b.fields || {}).EVT || ""))]
    ];
  }

  return { dire, TYPES, ECRAN, COULEURS, IMAGES, SONS, typeDe, hexCouleur, nomCouleur, imageSvg, jouerSon, nouvelleAppli, depuisAbregeAppli, composants, tous, trouver, ajouter, ajouterEcran, nomLibre,
    definirBlocs, TOOLBOX, depuisAbrege, compiler, Simulateur, dessinerTelephone, tester, criteres, fixerAppli: f => { appCourante = f; } };
})();
