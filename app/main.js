const deals = Array.isArray(window.DEALS) ? window.DEALS : [];
const checkedAt = window.CHECKED || "28 Nov 2026, 05:30 WIB";

const els = {
  q: document.getElementById("q"),
  cat: document.getElementById("cat"),
  store: document.getElementById("store"),
  disc: document.getElementById("disc"),
  sort: document.getElementById("sort"),
  compare: document.getElementById("compare"),
  count: document.getElementById("count"),
  grid: document.getElementById("grid")
};

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
});

function discountPercent(deal) {
  if (!deal.was || deal.was <= 0) return 0;
  return Math.round((1 - deal.price / deal.was) * 100);
}

function dealSignal(percent) {
  if (percent >= 50) return { label: "Real deal — deep cut", className: "signal-real" };
  if (percent >= 30) return { label: "Strong price", className: "signal-strong" };
  if (percent >= 15) return { label: "Routine sale", className: "signal-routine" };
  return { label: "Thin cut", className: "signal-thin" };
}

function setSelectValue(select, value) {
  if (!select || value === null || value === undefined) return;
  const wanted = String(value);
  const exists = Array.from(select.options).some((option) => option.value === wanted);
  if (exists) select.value = wanted;
}

function readHashFilters() {
  const params = new URLSearchParams(window.location.hash.replace(/^#/, ""));
  if (params.has("q")) els.q.value = params.get("q") || "";
  setSelectValue(els.cat, params.get("cat"));
  setSelectValue(els.store, params.get("store"));
  setSelectValue(els.disc, params.get("disc"));
  setSelectValue(els.sort, params.get("sort"));
}

function matchesSearch(deal, query) {
  if (!query) return true;
  const haystack = [deal.product, deal.store, deal.category].join(" ").toLowerCase();
  return haystack.includes(query);
}

function filteredDeals() {
  const query = els.q.value.trim().toLowerCase();
  const category = els.cat.value;
  const store = els.store.value;
  const minDiscount = Number(els.disc.value || 0);

  const visible = deals.filter((deal) => {
    const percent = discountPercent(deal);
    return (
      matchesSearch(deal, query) &&
      (!category || deal.category === category) &&
      (!store || deal.store === store) &&
      percent >= minDiscount
    );
  });

  visible.sort((a, b) => {
    if (els.sort.value === "price-asc") return a.price - b.price;
    if (els.sort.value === "price-desc") return b.price - a.price;
    return discountPercent(b) - discountPercent(a) || a.price - b.price;
  });

  return visible;
}

function textEl(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  node.textContent = text;
  return node;
}

function renderCompare() {
  const airpods = deals.filter((deal) => deal.product === "AirPods Pro 3");
  els.compare.replaceChildren();
  if (airpods.length === 0) return;

  const card = document.createElement("div");
  card.className = "compare-card";
  card.appendChild(textEl("h2", "", "AirPods Pro 3 at three stores"));
  card.appendChild(textEl("p", "", "The same headline price showed up at Best Buy, Walmart, and Amazon, so this is a market-wide cut rather than one store clearing stock."));

  const prices = document.createElement("div");
  prices.className = "compare-prices";
  airpods.forEach((deal) => {
    const link = document.createElement("a");
    link.className = "compare-price";
    link.href = deal.url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.appendChild(textEl("span", "", deal.store));
    link.appendChild(textEl("strong", "", money.format(deal.price)));
    prices.appendChild(link);
  });

  card.appendChild(prices);
  els.compare.appendChild(card);
}

function renderCard(deal) {
  const percent = discountPercent(deal);
  const signal = dealSignal(percent);

  const card = document.createElement("article");
  card.className = "card";

  const top = document.createElement("div");
  top.className = "card-top";
  top.appendChild(textEl("span", "store", deal.store));
  top.appendChild(textEl("span", "category", deal.category));
  card.appendChild(top);

  card.appendChild(textEl("h2", "", deal.product));

  const priceRow = document.createElement("div");
  priceRow.className = "price-row";
  priceRow.appendChild(textEl("span", "price", money.format(deal.price)));
  priceRow.appendChild(textEl("span", "was", money.format(deal.was)));
  priceRow.appendChild(textEl("span", "discount", `${percent}% off`));
  card.appendChild(priceRow);

  card.appendChild(textEl("span", `badge ${signal.className}`, signal.label));
  card.appendChild(textEl("p", "note", deal.note));
  card.appendChild(textEl("p", "meta", `Checked ${checkedAt} · ${deal.source}`));

  const link = document.createElement("a");
  link.className = "store-link";
  link.href = deal.url;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.textContent = `View at ${deal.store}`;
  card.appendChild(link);

  return card;
}

function render() {
  const visible = filteredDeals();
  els.count.textContent = `Showing ${visible.length} of ${deals.length} deals`;
  els.grid.replaceChildren();

  if (visible.length === 0) {
    els.grid.appendChild(textEl("p", "empty", "No deals match those filters yet — try lowering the minimum discount or clearing the search."));
    return;
  }

  visible.forEach((deal) => els.grid.appendChild(renderCard(deal)));
}

[els.q, els.cat, els.store, els.disc, els.sort].forEach((control) => {
  control.addEventListener("input", render);
  control.addEventListener("change", render);
});

readHashFilters();
renderCompare();
render();
