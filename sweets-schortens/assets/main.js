// Sweets Schortens – Demo: Menü, Einblenden, festes Foto wechselt mit dem Abschnitt, Bestellzettel schreibt die Instagram-Nachricht.
document.documentElement.classList.add("js");

const knopf = document.querySelector(".menue-knopf");
const nav = document.getElementById("nav");
knopf?.addEventListener("click", () => {
  const auf = knopf.getAttribute("aria-expanded") !== "true";
  knopf.setAttribute("aria-expanded", String(auf));
  nav.classList.toggle("offen", auf);
});

// Teile jedes Abschnitts steigen beim ersten Sichtkontakt auf
const sicht = new IntersectionObserver((eintraege) => {
  for (const e of eintraege) if (e.isIntersecting) { e.target.classList.add("sicht"); sicht.unobserve(e.target); }
}, { rootMargin: "0px 0px -8% 0px" });
document.querySelectorAll("[data-auf]").forEach((el) => sicht.observe(el));

// Festes Foto: zeigt das Bild des Abschnitts in der Bildschirmmitte
const bilder = [...document.querySelectorAll(".foto-halb img")];
const zeige = (name) => { if (name) bilder.forEach((b) => b.classList.toggle("an", b.dataset.name === name)); };
const mitte = new IntersectionObserver((eintraege) => {
  for (const e of eintraege) if (e.isIntersecting) zeige(e.target.dataset.bild);
}, { rootMargin: "-45% 0px -45% 0px" });
document.querySelectorAll("[data-bild]").forEach((el) => mitte.observe(el));
document.querySelectorAll("details[data-bild]").forEach((d) => d.addEventListener("toggle", () => d.open && zeige(d.dataset.bild)));

// Bestellzettel: schreibt eine normale Nachricht, kopiert sie und öffnet den Instagram-Chat (echter Link-Klick, damit sich auf dem Handy die App öffnet)
const zettel = document.getElementById("zettel");
if (zettel) {
  const felder = [...zettel.querySelectorAll("input[data-preis]")];
  const tag = zettel.querySelector("#z-tag");
  const name = zettel.querySelector("#z-name");
  const wunsch = zettel.querySelector("#z-wunsch");
  const summe = zettel.querySelector("#z-summe");
  const hinweis = zettel.querySelector("#z-hinweis");
  const senden = zettel.querySelector("#z-senden");
  const vorschau = document.getElementById("z-text");
  const nurKopieren = document.getElementById("z-kopieren");
  const euro = (n) => n.toLocaleString("de-DE", { style: "currency", currency: "EUR" });
  const frueh = new Date(); frueh.setDate(frueh.getDate() + 2);
  tag.min = frueh.toISOString().slice(0, 10);

  const posten = () => felder.filter((i) => +i.value > 0);
  const betrag = () => felder.reduce((s, i) => s + (+i.value || 0) * +i.dataset.preis, 0);
  const text = () => {
    const liste = posten().map((i) => `${+i.value} ${+i.value === 1 ? i.dataset.eins : i.dataset.mehr}`);
    const w = wunsch.value.trim();
    const t = ["Hallo ihr Lieben,"];
    if (liste.length) {
      t.push("ich würde gern bei euch bestellen:", ...liste, `Zusammen wären das ${euro(betrag())}.`);
      if (w) t.push(`Außerdem hätte ich noch einen Wunsch: ${w}`);
    } else {
      t.push(w ? `ich hätte einen Wunsch: ${w}` : "ich würde gern bei euch bestellen: …");
    }
    t.push(tag.value
      ? "Abholen würde ich gern am " + new Date(tag.value + "T12:00").toLocaleDateString("de-DE", { weekday: "long", day: "numeric", month: "long" }) + "."
      : "Wann könnte ich abholen?");
    t.push("", "Vielen Dank und liebe Grüße" + (name.value.trim() ? "\n" + name.value.trim() : ""));
    return t.join("\n");
  };
  const neu = () => { summe.value = euro(betrag()); vorschau.textContent = text(); };

  // Kopieren: execCommand antwortet sofort (zählt noch als Klick), die Zwischenablage-API läuft als zweiter Weg mit
  const kopiere = (t) => {
    const f = document.createElement("textarea");
    f.value = t; f.setAttribute("readonly", ""); f.style.cssText = "position:fixed;top:0;left:0;opacity:0";
    document.body.append(f); f.select(); f.setSelectionRange(0, t.length);
    let ok = false;
    try { ok = document.execCommand("copy"); } catch { ok = false; }
    f.remove();
    if (navigator.clipboard?.writeText) {
      return navigator.clipboard.writeText(t).then(() => true, () => ok);
    }
    return Promise.resolve(ok);
  };
  const melde = (satz, fehler = false) => { hinweis.textContent = satz; hinweis.classList.toggle("fehler", fehler); };

  zettel.addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-schritt]");
    if (!b) return;
    const feld = b.parentElement.querySelector("input");
    feld.value = Math.max(0, Math.min(99, (+feld.value || 0) + +b.dataset.schritt));
    const zeile = b.closest(".zeile");
    zeile.classList.remove("tipp"); void zeile.offsetWidth; zeile.classList.add("tipp");
    neu();
  });
  zettel.addEventListener("input", neu);
  zettel.addEventListener("submit", (ev) => ev.preventDefault());
  senden.addEventListener("click", (ev) => {
    if (!posten().length && !wunsch.value.trim()) {
      ev.preventDefault();
      melde("Wählt zuerst aus, was ihr möchtet, oder schreibt euren Wunsch.", true);
      return;
    }
    melde("Nachricht wird kopiert …");
    kopiere(text()).then((ok) => melde(ok
      ? "Kopiert. Im Instagram-Chat ins Textfeld tippen, einfügen und senden."
      : "Instagram ist offen. Kopiert die Nachricht aus der Vorschau und fügt sie im Chat ein.", !ok));
  });
  nurKopieren?.addEventListener("click", () => {
    kopiere(text()).then((ok) => { nurKopieren.textContent = ok ? "Kopiert" : "Bitte markieren"; setTimeout(() => (nurKopieren.textContent = "Kopieren"), 2400); });
  });
  neu();
}
