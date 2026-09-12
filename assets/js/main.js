/* ==============================================================
   MARIAGE VINCENT & AMANDINE — script commun
   ============================================================== */

/* -----------------------------------------------------------
   1) DATE DE LA CÉRÉMONIE LAÏQUE — À MODIFIER ICI UNE FOIS POUR TOUTES
   Format : "AAAA-MM-JJTHH:MM:00"
   Cette valeur alimente le compte à rebours sur la page d'accueil.
   ----------------------------------------------------------- */
const WEDDING_DATE = "2028-06-10T10:45:00";

/* -----------------------------------------------------------
   2) LIEN DU QUESTIONNAIRE RSVP — À COLLER ICI UNE FOIS CRÉÉ
   Alimente tous les boutons marqués [data-rsvp-link] sur le site.
   ----------------------------------------------------------- */
const RSVP_URL = "https://docs.google.com/forms/d/e/1FAIpQLSdQtP85WsW5ECkyVMbj9T70noPZaijcQKH73MiGnFZr_AVCPQ/viewform";

/* -----------------------------------------------------------
   Menu mobile
   ----------------------------------------------------------- */
document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll("[data-rsvp-link]").forEach((el) => {
    el.href = RSVP_URL;
  });

  const toggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector("nav.case-tabs");
  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  /* -----------------------------------------------------------
     Compte à rebours (uniquement si un élément #countdown existe)
     ----------------------------------------------------------- */
  const el = document.getElementById("countdown");
  if (el) {
    const target = new Date(WEDDING_DATE).getTime();
    const dEl = el.querySelector('[data-u="d"]');
    const hEl = el.querySelector('[data-u="h"]');
    const mEl = el.querySelector('[data-u="m"]');
    const sEl = el.querySelector('[data-u="s"]');

    const tick = () => {
      const now = Date.now();
      const diff = target - now;
      if (diff <= 0) {
        el.innerHTML = '<p class="fineprint">Le grand jour est arrivé !</p>';
        clearInterval(timer);
        return;
      }
      const d = Math.floor(diff / 86400000);
      const h = Math.floor((diff % 86400000) / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      if (dEl) dEl.textContent = d;
      if (hEl) hEl.textContent = String(h).padStart(2, "0");
      if (mEl) mEl.textContent = String(m).padStart(2, "0");
      if (sEl) sEl.textContent = String(s).padStart(2, "0");
    };
    tick();
    var timer = setInterval(tick, 1000);
  }

  /* -----------------------------------------------------------
     Zoom des photos au clic (lightbox léger, sans dépendance)
     ----------------------------------------------------------- */
  const zoomableImgs = document.querySelectorAll(".photo-frame img");
  if (zoomableImgs.length) {
    const overlay = document.createElement("div");
    overlay.className = "lightbox-overlay";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-label", "Photo agrandie");
    overlay.innerHTML = '<button type="button" class="lightbox-close" aria-label="Fermer la photo">✕</button><img alt="">';
    document.body.appendChild(overlay);
    const overlayImg = overlay.querySelector("img");
    const closeBtn = overlay.querySelector(".lightbox-close");
    let lastFocused = null;

    const closeLightbox = () => {
      overlay.classList.remove("open");
      overlayImg.src = "";
      if (lastFocused) lastFocused.focus();
    };
    const openLightbox = (img) => {
      lastFocused = img;
      overlayImg.src = img.currentSrc || img.src;
      overlayImg.alt = img.alt || "";
      overlay.classList.add("open");
      closeBtn.focus();
    };

    zoomableImgs.forEach((img) => {
      img.tabIndex = 0;
      img.setAttribute("role", "button");
      img.setAttribute("aria-label", "Agrandir : " + (img.alt ? img.alt : "photo"));
      img.addEventListener("click", () => openLightbox(img));
      img.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openLightbox(img);
        }
      });
    });

    closeBtn.addEventListener("click", closeLightbox);
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) closeLightbox();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && overlay.classList.contains("open")) closeLightbox();
    });
  }

  /* -----------------------------------------------------------
     Apparition progressive au défilement
     ----------------------------------------------------------- */
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealEls.length) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );
    revealEls.forEach((elm) => io.observe(elm));
  } else {
    revealEls.forEach((elm) => elm.classList.add("in"));
  }
});
