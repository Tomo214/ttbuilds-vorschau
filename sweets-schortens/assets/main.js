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

// Bestellzettel
const zettel = document.getElementById("zettel");
if (zettel) {
  const felder = [...zettel.querySelectorAll("input[data-preis]")];
  const tag = zettel.querySelector("#z-tag");
  const name = zettel.querySelector("#z-name");
  const wunsch = zettel.querySelector("#z-wunsch");
  const summe = zettel.querySelector("#z-summe");
  const hinweis = zettel.querySelector("#z-hinweis");
  const ig = zettel.querySelector("#z-ig");
  const vorschau = document.getElementById("z-text");
  const euro = (n) => n.toLocaleString("de-DE", { style: "currency", currency: "EUR" });
  const frueh = new Date(); frueh.setDate(frueh.getDate() + 2);
  tag.min = frueh.toISOString().slice(0, 10);

  const posten = () => felder.filter((i) => +i.value > 0);
  const text = () => {
    const zeilen = posten().map((i) => `– ${i.value} × ${i.dataset.name}`);
    let t = "Hallo Sweets Schortens! Ich möchte gern bestellen:\n" + (zeilen.join("\n") || (wunsch.value.trim() ? "" : "…"));
    if (wunsch.value.trim()) t += (zeilen.length ? "\n" : "") + "Mein Wunsch: " + wunsch.value.trim();
    if (tag.value) t += "\nAbholung: " + new Date(tag.value + "T12:00").toLocaleDateString("de-DE", { weekday: "long", day: "numeric", month: "long" });
    if (name.value.trim()) t += "\nName: " + name.value.trim();
    return t + "\nDanke!";
  };
  const neu = () => {
    summe.value = euro(felder.reduce((s, i) => s + (+i.value || 0) * +i.dataset.preis, 0));
    vorschau.textContent = text();
  };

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
  zettel.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    if (!posten().length && !wunsch.value.trim()) { hinweis.textContent = "Wählt zuerst aus, was ihr möchtet, oder schreibt euren Wunsch."; return; }
    try {
      await navigator.clipboard.writeText(text());
      hinweis.textContent = "Nachricht kopiert. Jetzt Instagram öffnen, einfügen und senden.";
    } catch {
      hinweis.textContent = "Kopieren ging nicht. Markiert den Text unter dem Zettel und kopiert ihn.";
    }
    ig.hidden = false;
    ig.focus();
  });
  neu();
}
