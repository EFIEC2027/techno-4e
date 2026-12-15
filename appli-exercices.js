/* Studio « Appli » : exercices guidés, vérifiés automatiquement par des scénarios sur le téléphone simulé.
 * depart : l'appli de départ (abrégée, voir Appli.depuisAbregeAppli) et éventuellement des blocs (abrégés).
 * tests : des scénarios ; chaque étape agit (clic, taper, secouer, tic) ou vérifie (voir, voirDans, ecran, parle, son, composant). */
(function () {
  const E1 = (titre, composants, autres) => ({ ecrans: [{ nom: "Ecran1", titre, composants }].concat(autres || []) });
  window.PARCOURS_APPLI = [
  {
    id: "ap1", titre: "Premiers pas : boutons et labels", notion: "designer, événement Clic, propriétés",
    cours: "<p>Une appli se fait en deux parties, comme dans <strong>MIT App Inventor</strong> :</p><ul><li>le <strong>Designer</strong> 🎨 : on pose les composants sur l'écran (boutons, labels, images…) et on règle leurs propriétés (texte, couleur…) ;</li><li>les <strong>Blocs</strong> 🧩 : on programme ce qui se passe. Un programme commence toujours par un <strong>événement</strong> : <em>quand Bouton1.Clic</em>, puis <em>faire</em> quelque chose, par exemple <em>mettre Label1.Texte à « Bonjour »</em>.</li></ul><p>Le téléphone à droite est un <strong>simulateur</strong> : clique sur ses boutons pour tester ton appli.</p>",
    exercices: [
      { id: "ap1e1", titre: "Dire bonjour", enonce: "<p>Quand on appuie sur le bouton <strong>Bouton1</strong>, le label <strong>Label1</strong> doit afficher <code>Bonjour !</code></p>",
        depart: { app: E1("Bonjour", [["Bouton", "Bouton1", { Texte: "Dis bonjour" }], ["Label", "Label1", { Texte: "…" }]]) },
        tests: [{ nom: "Un appui sur le bouton", etapes: [["voir", "Label1", "Texte", "…", "Au départ, le label doit encore afficher « … » : le texte ne change qu'au clic."], ["clic", "Bouton1"], ["voir", "Label1", "Texte", "Bonjour !"]] }],
        indices: ["Blocs → Événements : « quand Bouton1.Clic ».", "Composants : « mettre Label1.Texte à », avec un bloc texte (catégorie Texte) qui contient Bonjour !"] },
      { id: "ap1e2", titre: "Changer de couleur", enonce: "<p>Quand on appuie sur <strong>Rouge</strong>, le fond de l'écran (<strong>Ecran1.CouleurFond</strong>) devient rouge. Quand on appuie sur <strong>Vert</strong>, il devient vert.</p>",
        depart: { app: E1("Couleurs", [["Bouton", "BoutonRouge", { Texte: "Rouge", CouleurFond: "rouge" }], ["Bouton", "BoutonVert", { Texte: "Vert", CouleurFond: "vert" }]]) },
        tests: [{ nom: "Rouge puis vert", etapes: [["clic", "BoutonRouge"], ["voir", "Ecran1", "CouleurFond", "rouge"], ["clic", "BoutonVert"], ["voir", "Ecran1", "CouleurFond", "vert"], ["clic", "BoutonRouge"], ["voir", "Ecran1", "CouleurFond", "rouge"]] }],
        indices: ["Deux événements : un pour chaque bouton.", "« mettre Ecran1.CouleurFond à » + le bloc « couleur rouge » (catégorie Couleurs, images, sons)."] },
      { id: "ap1e3", titre: "Oui ou non ?", enonce: "<p>Le label affiche la question. Quand on appuie sur <strong>Oui</strong>, il affiche <code>Tu as dit oui</code> ; sur <strong>Non</strong>, <code>Tu as dit non</code>.</p>",
        depart: { app: E1("Question", [["Label", "Label1", { Texte: "Tu aimes la techno ?" }], ["Bouton", "BoutonOui", { Texte: "Oui", CouleurFond: "vert" }], ["Bouton", "BoutonNon", { Texte: "Non", CouleurFond: "rouge" }]]) },
        tests: [{ nom: "Oui", etapes: [["clic", "BoutonOui"], ["voir", "Label1", "Texte", "Tu as dit oui"]] }, { nom: "Non", etapes: [["clic", "BoutonNon"], ["voir", "Label1", "Texte", "Tu as dit non"]] }],
        indices: ["Un « quand … Clic » pour BoutonOui, un autre pour BoutonNon."] },
      { id: "ap1e4", titre: "À toi le Designer", enonce: "<p>Cette fois l'écran est vide. Dans le <strong>Designer</strong>, ajoute :</p><ul><li>un <strong>Label</strong> dont le texte est <code>Mon appli</code> ;</li><li>un <strong>Bouton</strong> dont le texte est <code>Jouer</code>, sur fond <strong>orange</strong> ;</li><li>une <strong>Image</strong> de <strong>fusée</strong>.</li></ul><p>Puis programme : quand on appuie sur le bouton, le label affiche <code>C'est parti !</code></p>",
        depart: { app: E1("Mon appli", []) },
        tests: [{ nom: "Le designer", etapes: [["composant", "Label"], ["composant", "Bouton", "Texte", "Jouer"], ["composant", "Bouton", "CouleurFond", "orange", "Le bouton Jouer doit être sur fond orange."], ["composant", "Image", "Image", "fusée", "Il manque l'image de fusée (propriété Image)."]] },
                { nom: "Le programme", etapes: [["clic", "Bouton1"], ["voir", "Label1", "Texte", "C'est parti !"]] }],
        indices: ["Clique sur « + Bouton », « + Label », « + Image » ; garde les noms Bouton1, Label1, Image1.", "Règle les propriétés à droite du téléphone, puis va dans Blocs."] },
      { id: "ap1e5", titre: "Cacher et montrer", enonce: "<p>Le bouton <strong>Cacher</strong> cache l'image (<strong>Image1.Visible</strong> à <em>faux</em>) ; le bouton <strong>Montrer</strong> la fait réapparaître (<em>vrai</em>).</p>",
        depart: { app: E1("Coucou", [["Image", "Image1", { Image: "chat" }], ["Bouton", "BoutonCacher", { Texte: "Cacher" }], ["Bouton", "BoutonMontrer", { Texte: "Montrer" }]]) },
        tests: [{ nom: "Cacher puis montrer", etapes: [["voir", "Image1", "Visible", true], ["clic", "BoutonCacher"], ["voir", "Image1", "Visible", false], ["clic", "BoutonMontrer"], ["voir", "Image1", "Visible", true]] }],
        indices: ["« mettre Image1.Visible à » + le bloc « vrai / faux » (catégorie Logique)."] }
    ]
  },
  {
    id: "ap2", titre: "Texte, calculs et variables", notion: "zone de texte, joindre, calculer, variable, si",
    cours: "<p>La <strong>zone de texte</strong> sert à écrire : on lit ce que l'utilisateur a tapé avec <em>ZoneDeTexte1.Texte</em>.</p><ul><li><strong>joindre</strong> (Texte) colle des morceaux de texte : <em>joindre « Bonjour » et ZoneDeTexte1.Texte</em> ;</li><li>les blocs <strong>Maths</strong> calculent (+, −, ×, ÷) ;</li><li>une <strong>variable</strong> garde une valeur (un score, un compteur) : <em>initialiser</em> la variable à 0 en dehors des événements, puis <em>ajouter 1</em> dans un événement ;</li><li><strong>si … alors … sinon</strong> choisit selon une condition.</li></ul>",
    exercices: [
      { id: "ap2e1", titre: "Bonjour à toi", enonce: "<p>L'utilisateur écrit son prénom dans <strong>ZonePrenom</strong>. Quand il appuie sur <strong>Valider</strong>, le label affiche <code>Bonjour Lina</code> (avec le prénom tapé).</p>",
        depart: { app: E1("Salut", [["ZoneDeTexte", "ZonePrenom", { Indice: "Ton prénom" }], ["Bouton", "Valider", { Texte: "Valider" }], ["Label", "Label1", { Texte: "" }]]) },
        tests: [{ nom: "Lina", etapes: [["taper", "ZonePrenom", "Lina"], ["clic", "Valider"], ["voir", "Label1", "Texte", "Bonjour Lina"]] }, { nom: "Yanis", etapes: [["taper", "ZonePrenom", "Yanis"], ["clic", "Valider"], ["voir", "Label1", "Texte", "Bonjour Yanis"]] }],
        indices: ["« joindre » (catégorie Texte) avec deux morceaux : « Bonjour » (avec un espace à la fin) et ZonePrenom.Texte."] },
      { id: "ap2e2", titre: "Le double", enonce: "<p>L'utilisateur tape un nombre dans <strong>ZoneNombre</strong>. Le bouton <strong>Calculer</strong> affiche son double dans le label.</p>",
        depart: { app: E1("Le double", [["ZoneDeTexte", "ZoneNombre", { Indice: "Un nombre" }], ["Bouton", "Calculer", { Texte: "Calculer" }], ["Label", "Resultat", { Texte: "" }]]) },
        tests: [{ nom: "7", etapes: [["taper", "ZoneNombre", "7"], ["clic", "Calculer"], ["voir", "Resultat", "Texte", "14"]] }, { nom: "25", etapes: [["taper", "ZoneNombre", "25"], ["clic", "Calculer"], ["voir", "Resultat", "Texte", "50"]] }],
        indices: ["Maths : le bloc de calcul, avec ZoneNombre.Texte × 2."] },
      { id: "ap2e3", titre: "Le compteur de clics", enonce: "<p>Crée une variable <code>compteur</code> qui commence à 0. À chaque appui sur <strong>Plus</strong>, elle augmente de 1 et le label l'affiche.</p>",
        depart: { app: E1("Compteur", [["Label", "Label1", { Texte: "0", TailleTexte: 40 }], ["Bouton", "Plus", { Texte: "+1" }]]) },
        tests: [{ nom: "3 clics", etapes: [["clic", "Plus"], ["voir", "Label1", "Texte", "1"], ["clic", "Plus"], ["clic", "Plus"], ["voir", "Label1", "Texte", "3"]] }],
        indices: ["Variables : « initialiser compteur à 0 » (bloc « mettre compteur à », posé tout seul, en dehors des événements).", "Dans « quand Plus.Clic » : « ajouter 1 à compteur », puis « mettre Label1.Texte à compteur »."] },
      { id: "ap2e4", titre: "L'addition", enonce: "<p>Deux zones de texte <strong>ZoneA</strong> et <strong>ZoneB</strong>. Le bouton <strong>Egal</strong> affiche leur somme.</p>",
        depart: { app: E1("Addition", [["ZoneDeTexte", "ZoneA", { Indice: "Premier nombre" }], ["ZoneDeTexte", "ZoneB", { Indice: "Deuxième nombre" }], ["Bouton", "Egal", { Texte: "=" }], ["Label", "Resultat", { Texte: "" }]]) },
        tests: [{ nom: "3 + 4", etapes: [["taper", "ZoneA", "3"], ["taper", "ZoneB", "4"], ["clic", "Egal"], ["voir", "Resultat", "Texte", "7"]] }, { nom: "12 + 30", etapes: [["taper", "ZoneA", "12"], ["taper", "ZoneB", "30"], ["clic", "Egal"], ["voir", "Resultat", "Texte", "42"]] }],
        indices: ["Le bloc Maths + avec ZoneA.Texte et ZoneB.Texte."] },
      { id: "ap2e5", titre: "Bravo ou courage", enonce: "<p>L'utilisateur tape sa note. Le bouton <strong>Verifier</strong> affiche <code>Bravo !</code> si la note est <strong>plus grande que 10</strong>, sinon <code>Courage !</code></p>",
        depart: { app: E1("Ma note", [["ZoneDeTexte", "ZoneNote", { Indice: "Ta note" }], ["Bouton", "Verifier", { Texte: "Vérifier" }], ["Label", "Message", { Texte: "" }]]) },
        tests: [{ nom: "15", etapes: [["taper", "ZoneNote", "15"], ["clic", "Verifier"], ["voir", "Message", "Texte", "Bravo !"]] }, { nom: "8", etapes: [["taper", "ZoneNote", "8"], ["clic", "Verifier"], ["voir", "Message", "Texte", "Courage !"]] }, { nom: "10", etapes: [["taper", "ZoneNote", "10"], ["clic", "Verifier"], ["voir", "Message", "Texte", "Courage !", "Avec 10, ce n'est pas « plus grand que 10 » : Courage !"]] }],
        indices: ["Logique : « si … alors … sinon », avec le bloc de comparaison ZoneNote.Texte > 10."] }
    ]
  },
  {
    id: "ap3", titre: "Capteurs, sons, voix et écrans", notion: "accéléromètre, horloge, son, parole, plusieurs écrans",
    cours: "<p>Un vrai téléphone a des <strong>capteurs</strong>. Ici, ils sont simulés sous le téléphone :</p><ul><li><strong>Accéléromètre</strong> 📳 : le bouton « Secouer » déclenche <em>quand Accelerometre1.Secousse</em> ;</li><li><strong>Horloge</strong> ⏱️ : déclenche <em>quand Horloge1.Chronomètre</em> toutes les <em>IntervalleMs</em> millisecondes (1000 = 1 seconde) ;</li><li><strong>Son</strong> 🔊 : <em>appeler Son1.Jouer</em> ; <strong>Texte → parole</strong> 🗣️ : <em>appeler Parole1.Parler</em> fait parler le téléphone ;</li><li><strong>Plusieurs écrans</strong> : <em>ouvrir l'écran Ecran2</em>.</li></ul><p>Les composants non visibles (son, parole, horloge, accéléromètre) s'ajoutent aussi dans le Designer : ils apparaissent sous le téléphone.</p>",
    exercices: [
      { id: "ap3e1", titre: "Le dé à secouer", enonce: "<p>Quand on <strong>secoue</strong> le téléphone, le label affiche un nombre au hasard entre <strong>1 et 6</strong>.</p>",
        depart: { app: E1("Le dé", [["Label", "Label1", { Texte: "Secoue !", TailleTexte: 48 }], ["Accelerometre", "Accelerometre1", {}]]) },
        tests: [{ nom: "5 secousses", etapes: [["secouer"], ["voirDans", "Label1", "Texte", 1, 6], ["secouer"], ["voirDans", "Label1", "Texte", 1, 6], ["secouer"], ["voirDans", "Label1", "Texte", 1, 6], ["secouer"], ["voirDans", "Label1", "Texte", 1, 6], ["secouer"], ["voirDans", "Label1", "Texte", 1, 6]] }],
        indices: ["Événement « quand Accelerometre1.Secousse ».", "Maths : « entier aléatoire entre 1 et 6 »."] },
      { id: "ap3e2", titre: "Le chronomètre", enonce: "<p>Toutes les secondes, l'horloge <strong>Horloge1</strong> déclenche un événement. Fais afficher dans le label le nombre de secondes écoulées : 1, 2, 3…</p>",
        depart: { app: E1("Chrono", [["Label", "Label1", { Texte: "0", TailleTexte: 48 }], ["Horloge", "Horloge1", { IntervalleMs: 1000 }]]) },
        tests: [{ nom: "3 secondes", etapes: [["tic", "Horloge1"], ["voir", "Label1", "Texte", "1"], ["tic", "Horloge1", 2], ["voir", "Label1", "Texte", "3"]] }],
        indices: ["Une variable secondes à 0, puis dans « quand Horloge1.Chronomètre » : ajouter 1 et afficher."] },
      { id: "ap3e3", titre: "Le bouton qui sonne", enonce: "<p>Quand on appuie sur <strong>Sonnette</strong>, le son <strong>Son1</strong> (réglé sur <em>sonnette</em>) est joué et le label affiche <code>Ding dong !</code></p>",
        depart: { app: E1("Sonnette", [["Bouton", "Sonnette", { Texte: "🔔 Sonner" }], ["Label", "Label1", { Texte: "" }], ["Son", "Son1", { Source: "sonnette" }]]) },
        tests: [{ nom: "On sonne", etapes: [["pasDeSon", "Aucun son ne doit être joué avant le clic."], ["clic", "Sonnette"], ["son", "sonnette"], ["voir", "Label1", "Texte", "Ding dong !"]] }],
        indices: ["Composants : « appeler Son1.Jouer »."] },
      { id: "ap3e4", titre: "Le téléphone qui parle", enonce: "<p>L'utilisateur écrit une phrase dans <strong>ZonePhrase</strong>. Le bouton <strong>Parler</strong> fait dire cette phrase au téléphone (<strong>Parole1</strong>).</p>",
        depart: { app: E1("Perroquet", [["ZoneDeTexte", "ZonePhrase", { Indice: "Écris une phrase" }], ["Bouton", "Parler", { Texte: "🗣️ Parler" }], ["TexteVersParole", "Parole1", {}]]) },
        tests: [{ nom: "Une phrase", etapes: [["taper", "ZonePhrase", "Bonjour la classe"], ["clic", "Parler"], ["parle", "Bonjour la classe"]] }, { nom: "Une autre", etapes: [["taper", "ZonePhrase", "Vive la techno"], ["clic", "Parler"], ["parle", "Vive la techno"]] }],
        indices: ["« appeler Parole1.Parler message » avec ZonePhrase.Texte dans le trou."] },
      { id: "ap3e5", titre: "Deux écrans", enonce: "<p>Sur <strong>Ecran1</strong>, le bouton <strong>Suivant</strong> ouvre <strong>Ecran2</strong>. Sur Ecran2, le bouton <strong>Retour</strong> ramène à Ecran1.</p>",
        depart: { app: E1("Accueil", [["Label", "Label1", { Texte: "Bienvenue !" }], ["Bouton", "Suivant", { Texte: "Suivant →" }]], [{ nom: "Ecran2", titre: "Page 2", fond: "bleu clair", composants: [["Label", "Label2", { Texte: "Tu es sur la page 2" }], ["Bouton", "Retour", { Texte: "← Retour" }]] }]) },
        tests: [{ nom: "Aller-retour", etapes: [["ecran", "Ecran1"], ["clic", "Suivant"], ["ecran", "Ecran2"], ["clic", "Retour"], ["ecran", "Ecran1"]] }],
        indices: ["Composants : « ouvrir l'écran Ecran2 ».", "Pour voir Ecran2 dans le Designer, clique sur son onglet au-dessus du téléphone."] },
      { id: "ap3e6", titre: "Le feu tricolore", enonce: "<p>À chaque appui sur <strong>Changer</strong>, l'image passe au feu suivant : <em>feu vert</em> → <em>feu orange</em> → <em>feu rouge</em> → <em>feu vert</em>… Utilise une variable <code>etape</code>.</p>",
        depart: { app: E1("Feu", [["Image", "Feu", { Image: "feu vert" }], ["Bouton", "Changer", { Texte: "Changer" }]]) },
        tests: [{ nom: "Un tour complet", etapes: [["voir", "Feu", "Image", "feu vert"], ["clic", "Changer"], ["voir", "Feu", "Image", "feu orange"], ["clic", "Changer"], ["voir", "Feu", "Image", "feu rouge"], ["clic", "Changer"], ["voir", "Feu", "Image", "feu vert"], ["clic", "Changer"], ["voir", "Feu", "Image", "feu orange"]] }],
        indices: ["Variable etape : 0 = vert, 1 = orange, 2 = rouge.", "À chaque clic : ajouter 1 ; si etape > 2, remettre à 0 ; puis des « si » pour choisir l'image."] }
    ]
  }];
})();
