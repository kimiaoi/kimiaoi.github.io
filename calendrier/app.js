(function () {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const params = new URLSearchParams(location.search);
  // ?test → toutes les portes ouvrables (préparation) · ?reset → oublie portes ouvertes et bons utilisés
  const MODE_TEST = params.has("test");
  const reduit = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const stock = {
    get(k, def) { try { const v = localStorage.getItem(k); return v === null ? def : JSON.parse(v); } catch { return def; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
    del(k) { try { localStorage.removeItem(k); } catch {} },
  };

  neige();

  // ═════════════ Mot de passe + déchiffrement ═════════════

  // "1/2/2000", "01-02-2000", "01022000" → "01022000" (identique à outils/chiffrer.mjs)
  function normaliser(s) {
    const parts = String(s).trim().split(/\D+/).filter(Boolean);
    if (parts.length === 3) return parts[0].padStart(2, "0") + parts[1].padStart(2, "0") + parts[2];
    return parts.join("");
  }

  async function dechiffrer(mdp) {
    const c = window.CALENDRIER_CHIFFRE;
    const b = (s) => Uint8Array.from(atob(s), (ch) => ch.charCodeAt(0));
    const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(normaliser(mdp)), "PBKDF2", false, ["deriveKey"]);
    const cle = await crypto.subtle.deriveKey(
      { name: "PBKDF2", salt: b(c.sel), iterations: c.iterations, hash: "SHA-256" },
      base, { name: "AES-GCM", length: 256 }, false, ["decrypt"]);
    const clair = await crypto.subtle.decrypt({ name: "AES-GCM", iv: b(c.iv) }, cle, b(c.donnees));
    return JSON.parse(new TextDecoder().decode(clair));
  }

  const CLE_MDP = "calendrier-mdp";

  async function essayer(mdp) {
    try { return await dechiffrer(mdp); } catch { return null; }
  }

  (async function deverrouiller() {
    if (!window.CALENDRIER_CHIFFRE || !window.crypto || !crypto.subtle) {
      $("verrou-erreur").textContent = "Contenu introuvable ou navigateur trop ancien.";
      return;
    }
    const memorise = stock.get(CLE_MDP, null);
    if (memorise) {
      const cfg = await essayer(memorise);
      if (cfg) return demarrer(cfg);
      stock.del(CLE_MDP);
    }
    $("verrou-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const mdp = $("mdp").value;
      $("verrou-erreur").textContent = "…";
      const cfg = await essayer(mdp);
      if (!cfg) {
        $("verrou-erreur").textContent = "Ce n'est pas la bonne date 😉";
        const carte = $("verrou-form");
        carte.classList.remove("secoue"); void carte.offsetWidth; carte.classList.add("secoue");
        return;
      }
      stock.set(CLE_MDP, mdp);
      demarrer(cfg);
    });
    $("mdp").focus();
  })();

  // ═════════════ Calendrier ═════════════

  function demarrer(cfg) {
    $("verrou").hidden = true;
    document.querySelector(".entete").hidden = false;
    $("grille").hidden = false;

    const CLE_OUVERTES = "calendrier-" + cfg.annee + "-ouvertes";
    const CLE_BONS = "calendrier-" + cfg.annee + "-bons";
    const CLE_GRATTES = "calendrier-" + cfg.annee + "-grattes";
    if (params.has("reset")) { stock.del(CLE_OUVERTES); stock.del(CLE_BONS); stock.del(CLE_GRATTES); }
    const ouvertes = new Set(stock.get(CLE_OUVERTES, []));
    const bonsUtilises = new Set(stock.get(CLE_BONS, []));
    const grattes = new Set(stock.get(CLE_GRATTES, []));

    // Dates
    const maintenant = () => new Date();
    const dateDuJour = (j) => new Date(cfg.annee, 11, j); // 11 = décembre
    const estDisponible = (j) => MODE_TEST || maintenant() >= dateDuJour(j);
    const joursRestants = (j) => Math.ceil((dateDuJour(j) - maintenant()) / 86400000);
    const estAujourdhui = (j) => {
      const n = maintenant();
      return n.getFullYear() === cfg.annee && n.getMonth() === 11 && n.getDate() === j;
    };

    // En-tête
    $("prenom").textContent = cfg.prenom;
    document.title = "Calendrier de l'Avent · " + cfg.prenom;
    const avantNoel = Math.ceil((new Date(cfg.annee, 11, 25) - maintenant()) / 86400000);
    $("compte").textContent =
      MODE_TEST ? "Mode test : toutes les portes sont ouvertes"
      : avantNoel > 1 ? `Encore ${avantNoel} dodos avant Noël`
      : avantNoel === 1 ? "C'est demain !"
      : "Joyeux Noël mon amour ♥";

    // Grille
    const ordre = cfg.ordre && cfg.ordre.length === 24 ? cfg.ordre : Array.from({ length: 24 }, (_, i) => i + 1);
    const grille = $("grille");
    ordre.forEach((j) => {
      const b = document.createElement("button");
      b.className = "porte";
      b.innerHTML = `<span class="dedans">♥</span><span class="battant"><span class="numero">${Number(j)}</span></span>`;
      b.setAttribute("aria-label", "Porte du " + j + " décembre");
      majPorte(b, j);
      b.addEventListener("click", () => cliquePorte(b, j));
      grille.appendChild(b);
    });
    $("credit").hidden = false;

    // Découpe l'image de fond sur les portes : même taille "cover" pour la grille
    // et pour chaque battant, décalée de la position de la porte → les morceaux s'alignent.
    const img = new Image();
    img.src = "assets/images/fond-calendrier.jpg";
    function aligner() {
      const W = grille.clientWidth, H = grille.clientHeight;
      const iw = img.naturalWidth || 1260, ih = img.naturalHeight || 931;
      const s = Math.max(W / iw, H / ih);
      grille.style.setProperty("--fond-w", iw * s + "px");
      grille.style.setProperty("--fond-h", ih * s + "px");
      grille.style.setProperty("--fond-x", (W - iw * s) / 2 + "px");
      grille.style.setProperty("--fond-y", (H - ih * s) / 2 + "px");
      grille.querySelectorAll(".porte").forEach((p) => {
        p.style.setProperty("--dx", p.offsetLeft + "px");
        p.style.setProperty("--dy", p.offsetTop + "px");
      });
    }
    img.onload = aligner;
    aligner();
    if (window.ResizeObserver) new ResizeObserver(aligner).observe(grille);
    else addEventListener("resize", aligner);

    function majPorte(b, j) {
      b.classList.toggle("verrouillee", !estDisponible(j));
      b.classList.toggle("ouverte", ouvertes.has(j));
      b.classList.toggle("aujourdhui", estAujourdhui(j));
    }

    function cliquePorte(b, j) {
      if (!estDisponible(j)) {
        b.classList.remove("secoue"); void b.offsetWidth; b.classList.add("secoue");
        const r = joursRestants(j);
        toast(r === 1 ? "Patience… c'est pour demain 😘" : `Patience mon cœur, encore ${r} jours 😘`);
        return;
      }
      ouvertes.add(j);
      stock.set(CLE_OUVERTES, [...ouvertes]);
      majPorte(b, j);
      ouvrir(j);
    }

    // ── Rendu des cases ──────────────────────
    const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    const para = (t) => (t ? `<p>${esc(t)}</p>` : "");
    const lecteur = (c) =>
      c.fichier ? `<audio controls preload="none" src="${esc(c.fichier)}"></audio>`
      : c.url ? `<a class="bouton" href="${esc(c.url)}" target="_blank" rel="noopener">${esc(c.bouton || "Écouter 🎧")}</a>`
      : `<p><em>(bientôt disponible)</em></p>`;

    // Chaque type : html(c, j) → chaîne ; brancher?(el, c, j) → après insertion ; effet? → effet perso
    const types = {
      message: {
        html: (c) => para(c.texte) + (c.liste ? `<ul class="liste">${c.liste.map((l, i) =>
          `<li style="animation-delay:${0.4 + i * 0.6}s">${esc(l)}</li>`).join("")}</ul>` : ""),
      },

      animation: {
        effet: (c) => c.effet,
        html: (c) => (c.effet === "coeur-battant" ? `<div class="gros-coeur">♥</div>` : "") + para(c.texte),
      },

      lien: {
        html: (c) => para(c.texte) + `<a class="bouton" href="${esc(c.url)}" target="_blank" rel="noopener">${esc(c.bouton || "Ouvrir")}</a>`,
      },

      video: {
        html: (c) => para(c.texte) + (c.youtube ? `
          <div class="video"><iframe src="https://www.youtube-nocookie.com/embed/${esc(c.youtube)}"
            allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen title="${esc(c.titre)}"></iframe></div>
          <a class="bouton-discret" href="https://www.youtube.com/watch?v=${esc(c.youtube)}" target="_blank" rel="noopener">La vidéo ne s'affiche pas ? Ouvrir sur YouTube</a>`
          : `<p><em>(bientôt disponible)</em></p>`),
      },

      audio: {
        html: (c) => (c.couverture ? `<img class="couverture" src="${esc(c.couverture)}" alt="">` : "") + para(c.texte) + lecteur(c),
      },

      histoire: {
        effet: () => "etoiles",
        html: (c) => `<div class="lune">🌙</div>` + para(c.texte) + lecteur(c),
      },

      bon: {
        html: (c, j) => `
          <div class="bon">
            <div class="bon-emoji">${esc(c.emoji || "🎟️")}</div>
            ${para(c.texte)}
            ${bonsUtilises.has(j) ? `<div class="bon-tampon">UTILISÉ</div>` : ""}
            ${grattes.has(j) ? "" : `<canvas class="grattage" data-grattage aria-label="Carte à gratter"></canvas>`}
          </div>
          ${bonsUtilises.has(j) ? "" : `<button class="bouton" data-utiliser style="border:0;cursor:pointer;font:inherit"${grattes.has(j) ? "" : " hidden"}>Utiliser ce bon</button>`}`,
        brancher: (el, c, j) => {
          const toile = el.querySelector("[data-grattage]");
          if (toile) carteAGratter(toile, () => {
            grattes.add(j);
            stock.set(CLE_GRATTES, [...grattes]);
            const u = el.querySelector("[data-utiliser]");
            if (u) u.hidden = false;
          });
          const btn = el.querySelector("[data-utiliser]");
          if (!btn) return;
          btn.addEventListener("click", () => {
            bonsUtilises.add(j);
            stock.set(CLE_BONS, [...bonsUtilises]);
            const t = document.createElement("div");
            t.className = "bon-tampon"; t.textContent = "UTILISÉ";
            el.querySelector(".bon").appendChild(t);
            btn.remove();
            lancerEffet("pluie-de-coeurs");
          });
        },
      },

      "compte-a-rebours": {
        html: (c) => para(c.texte) + `<div class="rebours" data-rebours></div>`,
        brancher: (el, c) => {
          const zone = el.querySelector("[data-rebours]");
          const cible = new Date(c.cible);
          const maj = () => {
            let s = Math.max(0, Math.floor((cible - maintenant()) / 1000));
            const unites = [["jours", 86400], ["heures", 3600], ["minutes", 60], ["secondes", 1]];
            zone.innerHTML = unites.map(([nom, d]) => { const v = Math.floor(s / d); s -= v * d; return `<div><strong>${v}</strong><span>${nom}</span></div>`; }).join("");
          };
          maj();
          minuteurModale = setInterval(maj, 1000);
        },
      },

      quiz: {
        html: (c) => para(c.texte) + `<div data-quiz></div>`,
        brancher: (el, c) => {
          const zone = el.querySelector("[data-quiz]");
          let i = 0, score = 0;
          const afficher = () => {
            if (i >= c.questions.length) {
              zone.innerHTML = `<p class="quiz-q">Score : ${score} / ${c.questions.length}</p><p>${score === c.questions.length ? "Tu me connais par cœur ♥" : "On a encore toute la vie pour réviser 😘"}</p>`;
              return;
            }
            const q = c.questions[i];
            zone.innerHTML = `
              <p class="quiz-q">${i + 1}. ${esc(q.q)}</p>
              <div class="quiz-choix">${q.choix.map((ch, k) => `<button data-k="${k}">${esc(ch)}</button>`).join("")}</div>
              <p class="quiz-retour"></p>`;
            zone.querySelectorAll("button").forEach((b) => b.addEventListener("click", () => {
              const k = Number(b.dataset.k);
              const juste = k === q.reponse;
              if (juste) score++;
              zone.querySelectorAll("button").forEach((x) => (x.disabled = true));
              b.classList.add(juste ? "bon-choix" : "mauvais-choix");
              zone.querySelector(`[data-k="${q.reponse}"]`).classList.add("bon-choix");
              zone.querySelector(".quiz-retour").textContent = (juste ? "Bien vu ! " : "Raté ! ") + (q.commentaire || "");
              i++;
              setTimeout(afficher, 2200);
            }));
          };
          afficher();
        },
      },

      photo: {
        html: (c) => (c.image ? `<img class="photo" src="${esc(c.image)}" alt="${esc(c.titre)}">` : "") + para(c.texte),
      },

      enigme: {
        html: (c) => para(c.texte) + `<div class="enigme">${esc(c.enigme)}</div>` +
          (c.indice ? `<button class="bouton-discret" data-indice>Un petit indice ?</button><p data-indice-texte hidden>${esc(c.indice)}</p>` : "") +
          (c.solution ? `<button class="bouton" data-solution style="border:0;cursor:pointer;font:inherit">Voir la réponse</button><div class="enigme" data-solution-texte hidden>${esc(c.solution)}</div>` : ""),
        brancher: (el) => {
          const b = el.querySelector("[data-indice]");
          if (b) b.addEventListener("click", () => { el.querySelector("[data-indice-texte]").hidden = false; b.remove(); });
          const s = el.querySelector("[data-solution]");
          if (s) s.addEventListener("click", () => { el.querySelector("[data-solution-texte]").hidden = false; s.remove(); lancerEffet("pluie-de-coeurs"); });
        },
      },

      chanson: {
        effet: () => "etoiles",
        html: (c) => para(c.texte) + lecteur(c) + `<div class="paroles">${esc(c.paroles)}</div>`,
      },

      // ── Cadenas à code (escape game) ──
      cadenas: {
        html: (c) => para(c.texte) + `
          <div class="cadenas">
            <div class="cadenas-icone" data-icone>🔒</div>
            <div class="molettes">${String(c.code).split("").map((_, k) => `
              <div class="molette" data-m="${k}">
                <button aria-label="Chiffre suivant" data-plus>▲</button>
                <span data-v>0</span>
                <button aria-label="Chiffre précédent" data-moins>▼</button>
              </div>`).join("")}
            </div>
          </div>
          <ol class="indices" data-indices></ol>
          <button class="bouton-discret" data-indice>Un indice ?</button>
          <div class="enigme" data-secret hidden>${esc(c.message)}</div>`,
        brancher: (el, c) => {
          const code = String(c.code), vals = code.split("").map(() => 0);
          const indices = c.indices || [];
          let n = 0, ouvert = false;
          const btnIndice = el.querySelector("[data-indice]");
          const montrerIndice = () => {
            if (n >= indices.length) return;
            const li = document.createElement("li"); li.textContent = indices[n++];
            el.querySelector("[data-indices]").appendChild(li);
            if (n >= indices.length) btnIndice.remove();
          };
          montrerIndice();
          if (btnIndice.isConnected) btnIndice.addEventListener("click", montrerIndice);
          el.querySelectorAll(".molette").forEach((m) => {
            const k = Number(m.dataset.m), v = m.querySelector("[data-v]");
            const tourner = (d) => {
              if (ouvert) return;
              vals[k] = (vals[k] + d + 10) % 10; v.textContent = vals[k];
              if (vals.join("") === code) {
                ouvert = true;
                el.querySelector("[data-icone]").textContent = "🔓";
                el.querySelector(".cadenas").classList.add("ouvert");
                el.querySelector("[data-secret]").hidden = false;
                if (btnIndice.isConnected) btnIndice.remove();
                lancerEffet("pluie-de-coeurs");
              }
            };
            m.querySelector("[data-plus]").addEventListener("click", () => tourner(1));
            m.querySelector("[data-moins]").addEventListener("click", () => tourner(-1));
          });
        },
      },

      // ── Mini-enquête : examiner les indices puis accuser ──
      enquete: {
        html: (c) => para(c.texte) + `
          <p class="quiz-q">🔎 Examine les lieux</p>
          <div class="quiz-choix">${c.indices.map((x, k) => `<button data-lieu="${k}">${esc(x.lieu)}</button>`).join("")}</div>
          <div class="carnet" data-carnet></div>
          <p class="quiz-q">☝️ Qui est coupable ?</p>
          <div class="suspects">${c.suspects.map((s, k) => `<button data-suspect="${k}"><span>${esc(s.emoji)}</span>${esc(s.nom)}</button>`).join("")}</div>
          <p class="quiz-retour" data-verdict></p>
          <div class="enigme" data-conclusion hidden>${esc(c.conclusion)}</div>`,
        brancher: (el, c) => {
          const carnet = el.querySelector("[data-carnet]");
          el.querySelectorAll("[data-lieu]").forEach((b) => b.addEventListener("click", () => {
            const x = c.indices[Number(b.dataset.lieu)];
            b.disabled = true;
            const p = document.createElement("p"); p.innerHTML = `<strong>${esc(x.lieu)} :</strong> ${esc(x.texte)}`;
            carnet.appendChild(p);
          }));
          const verdict = el.querySelector("[data-verdict]");
          el.querySelectorAll("[data-suspect]").forEach((b) => b.addEventListener("click", () => {
            const k = Number(b.dataset.suspect), s = c.suspects[k];
            if (k === c.coupable) {
              el.querySelectorAll("[data-suspect]").forEach((x) => (x.disabled = true));
              b.classList.add("bon-choix");
              verdict.textContent = "";
              el.querySelector("[data-conclusion]").hidden = false;
              lancerEffet("pluie-de-coeurs");
            } else {
              b.disabled = true; b.classList.add("mauvais-choix");
              verdict.textContent = s.innocent;
            }
          }));
        },
      },

      // ── Attrape Tala : cliquer le plus de fois possible en N secondes ──
      "attrape-tala": {
        html: (c) => para(c.texte) + `
          <div class="terrain" data-terrain>
            <button class="bouton" data-go style="border:0;cursor:pointer;font:inherit">C'est parti !</button>
          </div>
          <p class="quiz-q" data-score></p>`,
        brancher: (el, c) => {
          const terrain = el.querySelector("[data-terrain]"), aff = el.querySelector("[data-score]");
          const duree = c.duree || 20;
          el.querySelector("[data-go]").addEventListener("click", function go() {
            terrain.innerHTML = "";
            let score = 0, reste = duree;
            const chat = document.createElement("button");
            chat.className = "chat";
            chat.innerHTML = c.image ? `<img src="${esc(c.image)}" alt="Tala">` : "🐱";
            chat.setAttribute("aria-label", "Tala");
            terrain.appendChild(chat);
            const bouger = () => {
              chat.style.left = Math.random() * (terrain.clientWidth - 56) + "px";
              chat.style.top = Math.random() * (terrain.clientHeight - 56) + "px";
            };
            const maj = () => (aff.textContent = `⏱ ${reste} s · 🐾 ${score}`);
            chat.addEventListener("pointerdown", (e) => {
              e.preventDefault(); score++; maj(); bouger();
              chat.classList.remove("attrape"); void chat.offsetWidth; chat.classList.add("attrape");
            });
            bouger(); maj();
            const saut = setInterval(() => (terrain.isConnected && $("modale").open ? bouger() : clearInterval(saut)), 900);
            minuteurModale = setInterval(() => {
              reste--; maj();
              if (reste > 0) return;
              clearInterval(minuteurModale); clearInterval(saut);
              const palier = (c.paliers || []).filter((p) => score >= p.min).pop();
              terrain.innerHTML = `<div class="fin-jeu"><p class="quiz-q">${score} câlin${score > 1 ? "s" : ""} attrapé${score > 1 ? "s" : ""} !</p><p>${esc(palier ? palier.texte : "")}</p><button class="bouton-discret" data-go>Rejouer</button></div>`;
              terrain.querySelector("[data-go]").addEventListener("click", go);
              aff.textContent = "";
              lancerEffet("pluie-de-coeurs");
            }, 1000);
          });
        },
      },

      // ── Taquin 3×3 sur une photo ──
      taquin: {
        html: (c) => para(c.texte) + (c.image
          ? `<div class="taquin" data-taquin></div><div class="enigme" data-fin hidden>${esc(c.message)}</div>`
          : `<p><em>(photo bientôt disponible)</em></p>`),
        brancher: (el, c) => {
          const zone = el.querySelector("[data-taquin]");
          if (!zone) return;
          const N = c.taille || 3, vide = N * N - 1;
          let pos = [...Array(N * N).keys()]; // pos[case] = pièce
          // Mélange par coups valides → toujours soluble
          let v = vide, prec = -1;
          for (let i = 0; i < 150; i++) {
            const voisins = [v - N, v + N, v % N ? v - 1 : -1, (v + 1) % N ? v + 1 : -1].filter((x) => x >= 0 && x < N * N && x !== prec);
            const w = voisins[Math.floor(Math.random() * voisins.length)];
            [pos[v], pos[w]] = [pos[w], pos[v]]; prec = v; v = w;
          }
          const fini = () => pos.every((p, i) => p === i);
          const dessiner = () => {
            zone.innerHTML = pos.map((p, i) => p === vide && !fini()
              ? `<div class="piece vide"></div>`
              : `<button class="piece" data-i="${i}" style="background-image:url('${esc(c.image)}');background-size:${N * 100}% ${N * 100}%;background-position:${(p % N) * 100 / (N - 1)}% ${Math.floor(p / N) * 100 / (N - 1)}%"></button>`).join("");
            zone.style.gridTemplateColumns = `repeat(${N}, 1fr)`;
          };
          zone.addEventListener("click", (e) => {
            const b = e.target.closest("[data-i]");
            if (!b || fini()) return;
            const i = Number(b.dataset.i), e0 = pos.indexOf(vide);
            const adj = (Math.abs(i - e0) === N) || (Math.abs(i - e0) === 1 && Math.floor(i / N) === Math.floor(e0 / N));
            if (!adj) return;
            [pos[i], pos[e0]] = [pos[e0], pos[i]];
            dessiner();
            if (fini()) {
              zone.classList.add("resolu");
              el.querySelector("[data-fin]").hidden = false;
              lancerEffet("pluie-de-coeurs");
            }
          });
          dessiner();
        },
      },
    };
    types.jeu = types.lien;

    let minuteurModale = null;

    function ouvrir(j) {
      const c = cfg.jours[j] || { type: "message", titre: "Surprise", texte: "♥" };
      const t = types[c.type] || types.message;
      const el = $("modale-contenu");
      el.innerHTML = `<p class="jour-num">${j} décembre</p><h2>${esc(c.titre)}</h2>${t.html(c, j)}`;
      $("modale").showModal();
      if (t.brancher) t.brancher(el, c, j);
      reprendreLecture(el);
      // Pluie de cœurs à chaque ouverture, + l'effet propre à la case
      lancerEffet("pluie-de-coeurs");
      const effet = t.effet && t.effet(c);
      if (effet && effet !== "pluie-de-coeurs") lancerEffet(effet);
    }

    // Mémorise la position de lecture de chaque audio (histoires longues, livres audio)
    function reprendreLecture(el) {
      el.querySelectorAll("audio").forEach((a) => {
        const cle = "lecture:" + a.getAttribute("src");
        const pos = stock.get(cle, 0);
        if (pos > 5) {
          a.preload = "metadata";
          a.addEventListener("loadedmetadata", () => { if (pos < a.duration - 5) a.currentTime = pos; }, { once: true });
        }
        let dernier = 0;
        a.addEventListener("timeupdate", () => {
          if (Math.abs(a.currentTime - dernier) < 5) return;
          dernier = a.currentTime;
          stock.set(cle, a.ended ? 0 : Math.floor(a.currentTime));
        });
        a.addEventListener("ended", () => stock.set(cle, 0));
      });
    }

    function fermer() {
      const m = $("modale");
      clearInterval(minuteurModale);
      m.querySelectorAll("audio").forEach((a) => a.pause());
      m.querySelectorAll("iframe").forEach((f) => (f.src = "about:blank"));
      m.close();
    }
    $("fermer").addEventListener("click", fermer);
    $("modale").addEventListener("click", (e) => { if (e.target === e.currentTarget) fermer(); });
    $("modale").addEventListener("cancel", (e) => { e.preventDefault(); fermer(); });
  }

  // ═════════════ Carte à gratter ═════════════

  function carteAGratter(toile, revele) {
    const ctx = toile.getContext("2d");
    const r = toile.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
    toile.width = r.width * dpr; toile.height = r.height * dpr;
    ctx.scale(dpr, dpr);
    const g = ctx.createLinearGradient(0, 0, r.width, r.height);
    g.addColorStop(0, "#c9a24f"); g.addColorStop(.5, "#f3dc9c"); g.addColorStop(1, "#b88a35");
    ctx.fillStyle = g; ctx.fillRect(0, 0, r.width, r.height);
    ctx.fillStyle = "rgba(122,31,61,.85)"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.font = "600 20px Nunito, sans-serif";
    ctx.fillText("✨ Gratte-moi ✨", r.width / 2, r.height / 2);
    ctx.globalCompositeOperation = "destination-out";
    let appui = false, coups = 0, fini = false;
    const gratter = (e) => {
      if (!appui || fini) return;
      const b = toile.getBoundingClientRect();
      ctx.beginPath(); ctx.arc(e.clientX - b.left, e.clientY - b.top, 22, 0, Math.PI * 2); ctx.fill();
      if (++coups % 8 === 0) verifier();
    };
    const verifier = () => {
      const d = ctx.getImageData(0, 0, toile.width, toile.height).data;
      let vides = 0, total = 0;
      for (let i = 3; i < d.length; i += 4 * 16) { total++; if (d[i] === 0) vides++; }
      if (vides / total > .5) {
        fini = true;
        toile.classList.add("disparait");
        setTimeout(() => toile.remove(), 600);
        lancerEffet("etoiles");
        revele();
      }
    };
    toile.addEventListener("pointerdown", (e) => { appui = true; toile.setPointerCapture(e.pointerId); gratter(e); });
    toile.addEventListener("pointermove", gratter);
    toile.addEventListener("pointerup", () => { appui = false; verifier(); });
    toile.addEventListener("pointercancel", () => (appui = false));
  }

  // ═════════════ Effets ═════════════

  function lancerEffet(nom) {
    if (reduit) return;
    const zone = $("effets");
    const hasard = (a, b) => a + Math.random() * (b - a);

    if (nom === "pluie-de-coeurs" || nom === "coeur-battant") {
      const n = nom === "pluie-de-coeurs" ? 40 : 15;
      for (let i = 0; i < n; i++) {
        const p = document.createElement("span");
        p.className = "particule";
        p.textContent = ["♥", "❤", "💕", "💖"][i % 4];
        p.style.left = hasard(0, 100) + "vw";
        p.style.fontSize = hasard(16, 36) + "px";
        p.style.color = "#ff6b8b";
        p.style.animationDuration = hasard(3, 6) + "s";
        p.style.animationDelay = hasard(0, 1.5) + "s";
        p.addEventListener("animationend", () => p.remove());
        zone.appendChild(p);
      }
    }

    if (nom === "etoiles") {
      for (let i = 0; i < 40; i++) {
        const s = document.createElement("span");
        s.className = "etoile";
        s.textContent = "✦";
        s.style.left = hasard(0, 100) + "vw";
        s.style.top = hasard(0, 100) + "vh";
        s.style.fontSize = hasard(10, 28) + "px";
        s.style.animationDelay = hasard(0, 2) + "s";
        s.addEventListener("animationend", () => s.remove());
        zone.appendChild(s);
      }
    }
  }

  function neige() {
    if (reduit) return;
    const zone = document.querySelector(".neige");
    for (let i = 0; i < 40; i++) {
      const f = document.createElement("span");
      f.className = "flocon";
      f.textContent = "❄";
      f.style.left = Math.random() * 100 + "vw";
      f.style.fontSize = 6 + Math.random() * 12 + "px";
      f.style.animationDuration = 8 + Math.random() * 12 + "s";
      f.style.animationDelay = -Math.random() * 20 + "s";
      zone.appendChild(f);
    }
  }

  let minuteurToast;
  function toast(msg) {
    const t = $("toast");
    t.textContent = msg;
    t.classList.add("visible");
    clearTimeout(minuteurToast);
    minuteurToast = setTimeout(() => t.classList.remove("visible"), 2600);
  }
})();
