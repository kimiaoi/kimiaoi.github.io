/* ==============================================================
   L'AFFAIRE DU 10 JUIN — script commun
   ============================================================== */

/* -----------------------------------------------------------
   1) DATE DU MARIAGE — À MODIFIER ICI UNE FOIS POUR TOUTES
   Format : "AAAA-MM-JJTHH:MM:00"
   Cette valeur alimente le compte à rebours sur la page d'accueil.
   ----------------------------------------------------------- */
const WEDDING_DATE = "2027-06-10T14:00:00"; // TODO: confirmer l'année et l'heure exactes

/* -----------------------------------------------------------
   Menu mobile
   ----------------------------------------------------------- */
document.addEventListener("DOMContentLoaded", () => {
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
        el.innerHTML = '<p class="fineprint">Le grand jour est arrivé — l\'affaire touche à sa conclusion.</p>';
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
