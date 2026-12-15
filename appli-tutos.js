/* Appli Studio — tutoriels rigolos, pas à pas, vérifiés automatiquement. PAS NOTÉ.
   Chaque étape a un test ok(T) : T donne accès à l'appli de l'élève (voir appli.html, objet T). */
(function () {
  "use strict";
  const ev = t => `<span class="bk bk-ev">${t}</span>`, act = t => `<span class="bk bk-act">${t}</span>`, jeu = t => `<span class="bk bk-jeu">${t}</span>`,
    txt = t => `<span class="bk bk-txt">${t}</span>`, mat = t => `<span class="bk bk-mat">${t}</span>`, vr = t => `<span class="bk bk-var">${t}</span>`,
    comp = t => `<span class="bk bk-comp">${t}</span>`, prop = t => `<span class="bk bk-prop">${t}</span>`;
  const DESIGN = "design", BLOCS = "blocs";

  window.TUTOS_APPLI = [
    { id: "chat", emoji: "🐱", titre: "Le chat qui miaule", couleur: "#ffe9df", duree: "10 min",
      resume: "Un chat qu'on caresse, qui miaule, qui parle… et qui râle quand on le secoue !",
      etapes: [
        { ou: DESIGN, titre: "Une image", robi: "Pour commencer, il nous faut un chat !",
          texte: `Dans le <strong>Designer</strong>, clique sur ${comp("🖼️ Image")} dans la palette de gauche. Une image apparaît sur le téléphone.`,
          ok: T => !!T.comp("Image") },
        { ou: DESIGN, titre: "Un chat", robi: "Choisis le chat dans la liste des images.",
          texte: `Clique sur ${comp("Image1")} puis, à droite, dans ${prop("Image")}, choisis <strong>chat</strong>. Mets sa ${prop("Largeur")} à <strong>200</strong> pour qu'il soit bien gros.`,
          ok: T => T.p("Image", "Image") === "chat" && Number(T.p("Image", "Largeur")) >= 150 || (T.p("Image", "Image") === "chat" ? "Bien ! Il reste à mettre la Largeur à 200." : false) },
        { ou: DESIGN, titre: "Un bouton", robi: "Ajoute un bouton pour caresser le chat.",
          texte: `Ajoute un ${comp("🔘 Bouton")}. Dans son ${prop("Texte")}, écris <strong>Caresse-moi</strong>.`,
          ok: T => T.comp("Bouton") && T.norm(T.p("Bouton", "Texte")).includes("caresse") },
        { ou: BLOCS, titre: "Miaou !", robi: "Maintenant, on programme ! Quand on clique, le chat miaule.",
          texte: `Va dans <strong>Blocs et test</strong>. Dans ${ev("Événements")}, prends ${ev("quand Bouton1.Clic")}. Dans ${jeu("🎮 Jeux et lutins")}, prends ${jeu("jouer le son 🔊")} et choisis <strong>miaou</strong>. Emboîte-le dans le « quand ».<br>Puis clique sur le bouton du téléphone pour tester !`,
          ok: T => { const b = T.comp("Bouton"); return b && T.essayer([["clic", b.nom]]).sons.includes("miaou"); } },
        { ou: BLOCS, titre: "Le chat parle", robi: "Et si le chat parlait ? Ajoute une voix au téléphone.",
          texte: `Dans le <strong>Designer</strong>, ajoute ${comp("🗣️ Texte → parole")}. Reviens aux blocs : sous le miaou, ajoute ${act("appeler TexteVersParole1.Parler")} (catégorie ${act("Composants")}) avec le texte <strong>Ronron, merci !</strong>`,
          ok: T => { const b = T.comp("Bouton"); return b && T.dit(T.essayer([["clic", b.nom]]), "ronron"); } },
        { ou: BLOCS, titre: "Le chat râle", robi: "Dernière étape : le chat n'aime pas qu'on le secoue !",
          texte: `Ajoute un ${comp("📳 Accéléromètre")} dans le Designer. Dans les blocs, prends ${ev("quand Accelerometre1.Secousse")} : fais dire <strong>J'ai le tournis !</strong> et change l'image en <strong>tournis</strong> avec ${act("mettre Image1.Image à")} ${txt("image tournis")}.<br>Teste avec le bouton <strong>📳 Secouer</strong> (ou la touche Espace).`,
          ok: T => { if (!T.comp("Accelerometre")) return false; const s = T.essayer([["secouer"]]); return T.dit(s, "tournis") && s.etat[T.comp("Image").nom].props.Image === "tournis" || (T.dit(s, "tournis") ? "Le chat parle ! Il reste à changer son image en « tournis »." : false); } }
      ] },

    { id: "perroquet", emoji: "🦜", titre: "Le perroquet moqueur", couleur: "#dcf6f2", duree: "10 min",
      resume: "Tu écris une phrase, le perroquet la répète… à sa façon !",
      etapes: [
        { ou: DESIGN, titre: "Le perroquet", robi: "Il nous faut un perroquet et une case pour écrire.",
          texte: `Ajoute une ${comp("🖼️ Image")} et choisis l'image <strong>perroquet</strong>. Puis ajoute une ${comp("⌨️ Zone de texte")}.`,
          ok: T => T.p("Image", "Image") === "perroquet" && !!T.comp("ZoneDeTexte") },
        { ou: DESIGN, titre: "Bouton et voix", robi: "Ajoute un bouton et la voix du téléphone.",
          texte: `Ajoute un ${comp("🔘 Bouton")} avec le texte <strong>Répète !</strong>, puis un ${comp("🗣️ Texte → parole")}.`,
          ok: T => T.comp("Bouton") && T.norm(T.p("Bouton", "Texte")).includes("repete") && !!T.comp("TexteVersParole") },
        { ou: BLOCS, titre: "Il répète", robi: "Le perroquet doit dire ce qui est écrit dans la case.",
          texte: `Prends ${ev("quand Bouton1.Clic")}, mets dedans ${act("appeler TexteVersParole1.Parler")}, et branche dans le trou ${act("ZoneDeTexte1.Texte")} (catégorie ${act("Composants")}, bloc « lire »).<br>Teste : écris <em>Bonjour</em> dans la case du téléphone, puis clique.`,
          ok: T => { const b = T.comp("Bouton"), z = T.comp("ZoneDeTexte"); return b && z && T.dit(T.essayer([["taper", z.nom, "pizza au chocolat"], ["clic", b.nom]]), "pizza au chocolat"); } },
        { ou: BLOCS, titre: "Il se moque", robi: "Un perroquet moqueur ajoute toujours quelque chose !",
          texte: `Remplace ce qu'il dit par ${txt("créer un texte avec")} (catégorie ${txt("Texte")}) : <strong>Coco dit :</strong> + ${act("ZoneDeTexte1.Texte")} + <strong>… n'importe quoi !</strong><br><small>Pour avoir 3 trous, clique sur la roue ⚙️ du bloc et glisse un élément en plus.</small>`,
          ok: T => { const b = T.comp("Bouton"), z = T.comp("ZoneDeTexte"); if (!b || !z) return false; const s = T.essayer([["taper", z.nom, "les maths"], ["clic", b.nom]]); return T.dit(s, "coco dit") && T.dit(s, "les maths") && T.dit(s, "importe quoi"); } },
        { ou: BLOCS, titre: "Il l'écrit aussi", robi: "On affiche aussi la phrase dans une bulle.",
          texte: `Ajoute un ${comp("🔤 Label")} dans le Designer. Dans le même « quand Bouton1.Clic », ajoute ${act("mettre Label1.Texte à")} ${act("ZoneDeTexte1.Texte")}, et joue le son <strong>rire</strong> 🤣.`,
          ok: T => { const b = T.comp("Bouton"), z = T.comp("ZoneDeTexte"), l = T.comp("Label"); if (!b || !z || !l) return false; const s = T.essayer([["taper", z.nom, "salut"], ["clic", b.nom]]); return T.norm(s.etat[l.nom].props.Texte).includes("salut") && (s.sons.includes("rire") || "Le texte s'affiche ! Il manque le son « rire »."); } }
      ] },

    { id: "de", emoji: "🎲", titre: "Le dé magique", couleur: "#fff3cc", duree: "12 min",
      resume: "Un dé qu'on lance en cliquant… ou en secouant le téléphone !",
      etapes: [
        { ou: DESIGN, titre: "Le dé", robi: "On commence par dessiner un dé.",
          texte: `Ajoute une ${comp("🖼️ Image")} : choisis <strong>dé 1</strong>. Ajoute un ${comp("🔘 Bouton")} avec le texte <strong>Lancer</strong>.`,
          ok: T => /^dé [1-6]$/.test(T.p("Image", "Image") || "") && T.norm(T.p("Bouton", "Texte")).includes("lancer") },
        { ou: BLOCS, titre: "Un dé truqué", robi: "D'abord, un dé truqué : il fait toujours six !",
          texte: `Prends ${ev("quand Bouton1.Clic")} et mets dedans ${act("mettre Image1.Image à")} ${txt("image dé 6")}. Teste : le dé fait toujours 6… pas très juste !`,
          ok: T => { const b = T.comp("Bouton"), i = T.comp("Image"); return b && i && T.essayer([["clic", b.nom]]).etat[i.nom].props.Image === "dé 6"; } },
        { ou: BLOCS, titre: "Le hasard", robi: "Maintenant, le vrai hasard !",
          texte: `Remplace ${txt("image dé 6")} par ${txt("créer un texte avec")} <strong>"dé "</strong> (avec un espace !) + ${mat("entier aléatoire entre 1 et 6")} (catégorie ${mat("Maths")}). Clique plusieurs fois : le dé change !`,
          ok: T => { const b = T.comp("Bouton"), i = T.comp("Image"); if (!b || !i) return false; const vus = new Set(); for (let k = 0; k < 30; k++) { const s = T.essayer([["clic", b.nom]]); vus.add(s.etat[i.nom].props.Image); } return [...vus].every(v => /^dé [1-6]$/.test(v)) && vus.size >= 4 || ([...vus].some(v => !/^dé [1-6]$/.test(v)) ? "L'image doit s'appeler « dé 1 » à « dé 6 » : as-tu mis l'espace après « dé » ?" : false); } },
        { ou: BLOCS, titre: "Ça roule !", robi: "Un dé, ça fait du bruit et ça parle !",
          texte: `Toujours au clic : joue le son <strong>boing</strong>, puis fais parler le téléphone (ajoute ${comp("🗣️ Texte → parole")}) : <strong>C'est parti !</strong>`,
          ok: T => { const b = T.comp("Bouton"); if (!b) return false; const s = T.essayer([["clic", b.nom]]); return s.sons.includes("boing") && T.dit(s, "parti"); } },
        { ou: BLOCS, titre: "Secoue pour lancer", robi: "Comme un vrai dé : on secoue le téléphone !",
          texte: `Ajoute un ${comp("📳 Accéléromètre")}. Avec ${ev("quand Accelerometre1.Secousse")}, fais la même chose qu'au clic (astuce : clic droit sur un bloc → <em>Dupliquer</em>). Teste avec <strong>Espace</strong> !`,
          ok: T => { const i = T.comp("Image"); if (!T.comp("Accelerometre") || !i) return false; const vus = new Set(); for (let k = 0; k < 20; k++) vus.add(T.essayer([["secouer"]]).etat[i.nom].props.Image); return vus.size >= 3; } }
      ] },

    { id: "balle", emoji: "🎈", titre: "La balle folle", couleur: "#e3f0ff", duree: "12 min",
      resume: "Une balle qui rebondit partout, fait « boing »… et accélère quand on la touche !",
      etapes: [
        { ou: DESIGN, titre: "Le terrain et la balle", robi: "Pour un jeu, il faut une toile et un lutin.",
          texte: `Ajoute un ${comp("👾 Lutin")} : une ${comp("🎨 Toile")} est ajoutée toute seule. Choisis l'image <strong>balle rouge</strong> pour le lutin, et une couleur de fond pour la toile.`,
          ok: T => !!T.comp("Toile") && /^balle/.test(T.p("Lutin", "Image") || "") },
        { ou: BLOCS, titre: "Elle bouge", robi: "On donne de la vitesse à la balle dès le démarrage.",
          texte: `Prends ${ev("quand Ecran1.Initialisation")}. Mets dedans ${act("mettre Lutin1.Vitesse à")} <strong>8</strong> et ${act("mettre Lutin1.Direction à")} <strong>45</strong>. La balle part en diagonale !`,
          ok: T => { const l = T.comp("Lutin"); if (!l) return false; const s = T.essayer([["avancer", 3]]); return Number(s.etat[l.nom].props.Vitesse) > 0 && (s.etat[l.nom].props.X !== l.props.X || s.etat[l.nom].props.Y !== l.props.Y); } },
        { ou: BLOCS, titre: "Boing !", robi: "Elle reste collée au bord… apprends-lui à rebondir !",
          texte: `Prends ${ev("quand Lutin1.BordAtteint")}. Mets dedans ${jeu("faire rebondir Lutin1")} et ${jeu("jouer le son boing")}.`,
          ok: T => { const l = T.comp("Lutin"); if (!l) return false; const s = T.essayer([["avancer", 200]]), x = s.etat[l.nom].props.X, y = s.etat[l.nom].props.Y; s.avancer(5); const bouge = s.etat[l.nom].props.X !== x || s.etat[l.nom].props.Y !== y; return bouge && s.sons.includes("boing") || (bouge ? "Elle rebondit ! Il manque le son « boing »." : false); } },
        { ou: BLOCS, titre: "Touche-la !", robi: "Quand on touche la balle, elle change de couleur et accélère !",
          texte: `Prends ${ev("quand Lutin1.Toucher")}. Mets dedans ${act("mettre Lutin1.Image à")} ${txt("image balle bleue")}, et ${act("mettre Lutin1.Vitesse à")} ${mat("Lutin1.Vitesse + 3")}. Clique sur la balle pour tester !`,
          ok: T => { const l = T.comp("Lutin"); if (!l) return false; const s = T.essayer([["avancer", 2], ["toucherLutin", l.nom]]); const v1 = Number(s.etat[l.nom].props.Vitesse); return s.etat[l.nom].props.Image !== T.p("Lutin", "Image") && v1 >= 10 || (s.etat[l.nom].props.Image !== T.p("Lutin", "Image") ? "La couleur change ! Il reste à augmenter la vitesse de 3." : false); } },
        { ou: BLOCS, titre: "Joue en grand", robi: "Bravo ! Lance le grand écran et essaie de toucher la balle.",
          texte: `Bonus : quand on touche la balle, fais <strong>vibrer</strong> le téléphone et affiche une notification <strong>Touché !</strong> (catégorie ${jeu("🎮 Jeux")}). Puis clique sur <strong>🎮 Grand écran</strong> pour jouer.`,
          ok: T => { const l = T.comp("Lutin"); if (!l) return false; const s = T.essayer([["toucherLutin", l.nom]]); return (s.vibrations || 0) > 0 && s.notifs.some(n => T.norm(n).includes("touche")); } }
      ] },

    { id: "taupe", emoji: "🐹", titre: "Tape la taupe", couleur: "#efe7ff", duree: "15 min",
      resume: "Le vrai jeu de la fête foraine : la taupe saute partout, tape-la pour marquer des points !",
      etapes: [
        { ou: DESIGN, titre: "La taupe", robi: "Prépare le jardin et la taupe.",
          texte: `Ajoute un ${comp("👾 Lutin")} avec l'image <strong>taupe</strong> et une ${prop("Taille")} de <strong>60</strong>. Mets la toile en <strong>vert</strong>. Ajoute un ${comp("🔤 Label")} qui affiche <strong>Score : 0</strong>.`,
          ok: T => T.p("Lutin", "Image") === "taupe" && Number(T.p("Lutin", "Taille")) >= 50 && !!T.comp("Label") },
        { ou: DESIGN, titre: "Une horloge", robi: "La taupe va bouger toute seule grâce à une horloge.",
          texte: `Ajoute une ${comp("⏱️ Horloge")}. Mets son ${prop("IntervalleMs")} à <strong>900</strong> : elle « sonne » toutes les 0,9 secondes.`,
          ok: T => T.comp("Horloge") && Number(T.p("Horloge", "IntervalleMs")) >= 300 && Number(T.p("Horloge", "IntervalleMs")) <= 1500 },
        { ou: BLOCS, titre: "La taupe saute", robi: "À chaque tic de l'horloge, la taupe va ailleurs.",
          texte: `Prends ${ev("quand Horloge1.Chronomètre")} et mets dedans ${jeu("déplacer Lutin1 vers x")} ${mat("entier aléatoire entre 0 et 180")} ${jeu("y")} ${mat("entier aléatoire entre 0 et 220")}.`,
          ok: T => { const h = T.comp("Horloge"), l = T.comp("Lutin"); if (!h || !l) return false; const pos = new Set(); for (let k = 0; k < 6; k++) { const s = T.essayer([["tic", h.nom]]); pos.add(s.etat[l.nom].props.X + "," + s.etat[l.nom].props.Y); } return pos.size >= 3; } },
        { ou: BLOCS, titre: "Marquer des points", robi: "Il faut compter les points avec une variable.",
          texte: `Dans ${vr("Variables")}, clique sur <em>Créer une variable…</em> et appelle-la <strong>score</strong>. Pose ${vr("définir score à 0")} tout seul, en dehors des « quand ». Puis avec ${ev("quand Lutin1.Toucher")} : ${vr("incrémenter score de 1")}, puis ${act("mettre Label1.Texte à")} ${txt("créer un texte avec")} <strong>"Score : "</strong> + ${vr("score")}.`,
          ok: T => { const l = T.comp("Lutin"), lb = T.comp("Label"); if (!l || !lb) return false; const s = T.essayer([["toucherLutin", l.nom], ["toucherLutin", l.nom]]); return T.norm(s.etat[lb.nom].props.Texte).includes("2"); } },
        { ou: BLOCS, titre: "Pièce et fuite", robi: "Quand on la touche, ça fait un bruit de pièce et elle s'enfuit !",
          texte: `Toujours dans ${ev("quand Lutin1.Toucher")} : joue le son <strong>pièce</strong>, fais <strong>vibrer</strong> le téléphone et déplace la taupe au hasard (comme avec l'horloge).`,
          ok: T => { const l = T.comp("Lutin"); if (!l) return false; const s = T.essayer([["toucherLutin", l.nom]]); return s.sons.includes("pièce") && (s.vibrations || 0) > 0; } },
        { ou: BLOCS, titre: "Plus dur !", robi: "Dernier défi : la taupe accélère à chaque point !",
          texte: `Dans ${ev("quand Lutin1.Toucher")}, ajoute ${act("mettre Horloge1.IntervalleMs à")} ${mat("Horloge1.IntervalleMs − 50")}. Puis joue en <strong>🎮 Grand écran</strong> : quel est ton record ?`,
          ok: T => { const l = T.comp("Lutin"), h = T.comp("Horloge"); if (!l || !h) return false; const s = T.essayer([["toucherLutin", l.nom], ["toucherLutin", l.nom]]); return Number(s.etat[h.nom].props.IntervalleMs) < Number(h.props.IntervalleMs); } }
      ] },

    { id: "bruits", emoji: "🤡", titre: "La boîte à bruits", couleur: "#ffe3ec", duree: "10 min",
      resume: "Une table de mixage rigolote : pouet, boing, ouaf… et un clown qui réagit !",
      etapes: [
        { ou: DESIGN, titre: "Le clown", robi: "Ajoute un clown et trois boutons.",
          texte: `Ajoute une ${comp("🖼️ Image")} <strong>clown</strong>, puis <strong>3 boutons</strong> : <strong>Pouet</strong>, <strong>Boing</strong> et <strong>Ouaf</strong>. Donne-leur des couleurs différentes avec ${prop("CouleurFond")}.`,
          ok: T => T.p("Image", "Image") === "clown" && T.comps("Bouton").length >= 3 },
        { ou: BLOCS, titre: "Trois bruits", robi: "Chaque bouton fait son bruit.",
          texte: `Pour chaque bouton, un ${ev("quand BoutonN.Clic")} avec ${jeu("jouer le son")} : <strong>pouet</strong>, <strong>boing</strong> et <strong>ouaf</strong>.`,
          ok: T => { const bs = T.comps("Bouton"); if (bs.length < 3) return false; const sons = new Set(bs.map(b => T.essayer([["clic", b.nom]]).sons[0]).filter(Boolean)); return ["pouet", "boing", "ouaf"].every(x => sons.has(x)) || (sons.size ? `Il manque : ${["pouet", "boing", "ouaf"].filter(x => !sons.has(x)).join(", ")}.` : false); } },
        { ou: BLOCS, titre: "Le clown réagit", robi: "Le clown change de tête à chaque bruit !",
          texte: `Sous le son <strong>pouet</strong>, ajoute ${act("mettre Image1.Image à")} ${txt("image fou rire")}. Sous <strong>boing</strong> : <strong>étonné</strong>. Sous <strong>ouaf</strong> : <strong>chien</strong>.`,
          ok: T => { const bs = T.comps("Bouton"), i = T.comp("Image"); if (!i) return false; const imgs = new Set(bs.map(b => T.essayer([["clic", b.nom]]).etat[i.nom].props.Image)); return imgs.size >= 3; } },
        { ou: BLOCS, titre: "Il raconte une blague", robi: "Et si le clown racontait une blague quand on secoue ?",
          texte: `Ajoute ${comp("🗣️ Texte → parole")} et ${comp("📳 Accéléromètre")}. Avec ${ev("quand Accelerometre1.Secousse")}, fais dire une blague, par exemple : <em>Pourquoi les poissons détestent l'ordinateur ? Parce qu'ils ont peur du net !</em> Puis joue le son <strong>rire</strong>.`,
          ok: T => { if (!T.comp("Accelerometre")) return false; const s = T.essayer([["secouer"]]); return s.paroles.length > 0 && s.sons.includes("rire"); } }
      ] }
  ];
})();
