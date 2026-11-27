import { deals, CHECKED } from "./data.js";

const money = (n) => "$" + n.toLocaleString("en-US", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
const pct = (d) => Math.round((1 - d.price / d.was) * 100);
const saving = (d) => d.was - d.price;

function signalFor(d) {
  const p = pct(d);
  if (p >= 50) return { cls: "real", label: "● Real deal — deep cut", why: `${p}% off the usual price` };
  if (p >= 30) return { cls: "strong", label: "● Strong price", why: `${p}% off, well below usual` };
  if (p >= 15) return { cls: "routine", label: "● Routine sale", why: `${p}% off — a normal promo depth` };
  return { cls: "thin", label: "● Thin cut — check first", why: `only ${p}% off the usual price` };
}
const score = (d) => pct(d) * 2 + Math.min(40, saving(d) / 25);

const q = document.getElementById("q");
const cat = document.getElementById("cat");
const store = document.getElementById("store");
const disc = document.getElementById("disc");
const sort = document.getElementById("sort");
const grid = document.getElementById("grid");
const count = document.getElementById("count");
const empty = document.getElementById("empty");

function fillSelect(el, values, allLabel) {
  el.innerHTML = `<option value="">${allLabel}</option>` + values.map((v) => `<option>${v}</option>`).join("");
}
fillSelect(cat, [...new Set(deals.map((d) => d.category))].sort(), "All categories");
fillSelect(store, [...new Set(deals.map((d) => d.store))].sort(), "All stores");

function renderStats() {
  const best = Math.max(...deals.map(pct));
  const stores = new Set(deals.map((d) => d.store)).size;
  document.getElementById("stats").innerHTML =
    `<div class="stat"><b>${deals.length}</b><span>checked deals</span></div>` +
    `<div class="stat"><b>${stores}</b><span>stores</span></div>` +
    `<div class="stat"><b>${best}%</b><span>deepest cut</span></div>`;
}

function renderCompare() {
  const group = deals.filter((d) => d.product === "Apple AirPods Pro 3");
  const rows = group.map((d) => `${d.store} ${money(d.price)}`).join(" · ");
  document.getElementById("compare").innerHTML =
    `<div class="box"><h2>Same product, three stores: AirPods Pro 3</h2>` +
    `<p>${rows} — every store sits at the same $149 low (usual $249), so buy wherever shipping suits you. Checked ${CHECKED}.</p></div>`;
}

function card(d) {
  const s = signalFor(d);
  return `<article class="card">
    <div class="row"><span class="store">${d.store}</span><span class="cat">${d.category}</span></div>
    <h3>${d.product}</h3>
    <div class="prices"><span class="price">${money(d.price)}</span><span class="was">${money(d.was)}</span><span class="off">${pct(d)}% off</span></div>
    <div class="signal ${s.cls}">${s.label}</div>
    <div class="meta">${s.why}. ${d.note}.<br>Checked ${CHECKED} · ${d.source}</div>
    <a class="btn" href="${d.url}" target="_blank" rel="noopener">View at ${d.store}</a>
  </article>`;
}

function apply() {
  const term = q.value.trim().toLowerCase();
  let list = deals.filter((d) =>
    (!term || (d.product + " " + d.store + " " + d.category).toLowerCase().includes(term)) &&
    (!cat.value || d.category === cat.value) &&
    (!store.value || d.store === store.value) &&
    pct(d) >= Number(disc.value));
  const by = { score: (a, b) => score(b) - score(a), discount: (a, b) => pct(b) - pct(a), saving: (a, b) => saving(b) - saving(a), price: (a, b) => a.price - b.price };
  list = list.sort(by[sort.value]);
  grid.innerHTML = list.map(card).join("");
  count.textContent = `Showing ${list.length} of ${deals.length} checked deals`;
  empty.hidden = list.length > 0;
}

function fromHash() {
  const h = new URLSearchParams(location.hash.slice(1));
  if (h.get("cat")) cat.value = h.get("cat");
  if (h.get("store")) store.value = h.get("store");
  if (h.get("disc")) disc.value = h.get("disc");
  if (h.get("q")) q.value = h.get("q");
  if (h.get("sort")) sort.value = h.get("sort");
}

for (const el of [q, cat, store, disc, sort]) el.addEventListener("input", apply);
renderStats();
renderCompare();
fromHash();
apply();
