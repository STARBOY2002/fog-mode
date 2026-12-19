const routeSearch = document.querySelector("#route-search");
const routeRegion = document.querySelector("#route-region");
const routeList = document.querySelector("#route-list");
const favoriteFilter = document.querySelector("#favorites-filter");
const moreRoutes = document.querySelector("#more-routes");
const stationSearch = document.querySelector("#station-search");
const stationList = document.querySelector("#station-list");
const moreStations = document.querySelector("#more-stations");
const stationInput = document.querySelector("#transfer-station");
const routeContext = document.querySelector("#route-context");
let routeLimit = 6, stationLimit = 12, favoritesOnly = false;
let favoriteRoutes = new Set();
try {
  const saved = JSON.parse(localStorage.getItem("fog-mode-favorite-routes") || "[]");
  if (Array.isArray(saved)) favoriteRoutes = new Set(saved.filter(Number.isInteger));
} catch (_) { /* Storage is optional. */ }

function makeElement(tag, text, className) {
  const element = document.createElement(tag);
  if (text !== undefined) element.textContent = text;
  if (className) element.className = className;
  return element;
}
function stationLabel(code) { return railStations[code][0] + " (" + code + ")"; }
function chooseStation(code, corridor) {
  stationInput.value = stationLabel(code);
  form.elements.arrivalTime.value = "";
  form.elements.departureTime.value = "";
  form.elements.alternativeTime.value = "";
  resultPanel.hidden = true;
  comparison.hidden = true;
  errorBox.hidden = true;
  routeContext.textContent = (corridor ? corridor + " · " : "") + "Planning at " + stationLabel(code) + ". Enter the scheduled times from your ticket.";
  routeContext.hidden = false;
  document.querySelector("#connection-planner").scrollIntoView({behavior:"smooth", block:"start"});
  form.elements.arrivalTime.focus({preventScroll:true});
}
stationInput.addEventListener("input", () => { routeContext.hidden = true; });

for (const [code, [name, state]] of Object.entries(railStations)) {
  const option = makeElement("option");
  option.value = stationLabel(code);
  option.label = state;
  document.querySelector("#station-options").append(option);
}

function renderRoutes() {
  const query = routeSearch.value.trim().toLowerCase();
  const region = routeRegion.value;
  const matches = railCorridors.map(([name, area, path], id) => ({name, area, codes:path.split(" "), id}))
    .filter(r => (!region || r.area === region) && (!favoritesOnly || favoriteRoutes.has(r.id)) &&
      (!query || [r.name, translateText(r.name), r.area, translateText(r.area),
        ...r.codes.map(c => stationLabel(c) + " " + translateText(stationLabel(c)) + " " + railStations[c][1] + " " + translateText(railStations[c][1]))]
        .join(" ").toLowerCase().includes(query)));
  routeList.replaceChildren();
  for (const route of matches.slice(0, routeLimit)) {
    const card = makeElement("article", undefined, "route-card");
    const top = makeElement("div", undefined, "route-card-top");
    top.append(makeElement("span", route.area, "route-region"));
    const star = makeElement("button", favoriteRoutes.has(route.id) ? "★" : "☆", "route-star");
    star.type = "button";
    star.setAttribute("aria-label", (favoriteRoutes.has(route.id) ? "Remove saved route " : "Save route ") + route.name);
    star.setAttribute("aria-pressed", String(favoriteRoutes.has(route.id)));
    star.addEventListener("click", () => {
      if (favoriteRoutes.has(route.id)) favoriteRoutes.delete(route.id); else favoriteRoutes.add(route.id);
      try { localStorage.setItem("fog-mode-favorite-routes", JSON.stringify([...favoriteRoutes])); } catch (_) {}
      renderRoutes();
    });
    top.append(star);
    const photoCode = [...route.codes].reverse().find(code => railPhotos[code]);
    const photoData = railPhotos[photoCode || "NDLS"];
    const photo = makeElement("figure", undefined, "route-photo");
    const image = makeElement("img");
    image.src = "assets/" + photoData[0];
    image.alt = "";
    image.loading = "lazy";
    const caption = makeElement("figcaption", (photoCode ? stationLabel(photoCode) : "Illustrative photo · New Delhi"));
    photo.append(image, caption);
    card.append(photo);
    card.append(top, makeElement("h3", route.name), makeElement("p", route.codes.join(" → "), "route-codes"));
    const label = makeElement("label", "Plan at ");
    const select = makeElement("select");
    for (const code of route.codes) {
      const option = makeElement("option", stationLabel(code));
      option.value = code;
      select.append(option);
    }
    if (route.codes.length > 2) select.value = route.codes[1];
    label.append(select);
    const plan = makeElement("button", "Open planner →", "route-plan");
    plan.type = "button";
    plan.addEventListener("click", () => chooseStation(select.value, route.name));
    card.append(label, plan);
    routeList.append(card);
  }
  document.querySelector("#route-count").textContent = matches.length
    ? `Showing ${Math.min(routeLimit, matches.length)} of ${matches.length} corridors`
    : "No matching corridors. Try a different search or region.";
  moreRoutes.hidden = matches.length <= routeLimit;
  favoriteFilter.setAttribute("aria-pressed", String(favoritesOnly));
}
for (const control of [routeSearch, routeRegion]) {
  control.addEventListener("input", () => { routeLimit = 6; renderRoutes(); });
}
favoriteFilter.addEventListener("click", () => { favoritesOnly = !favoritesOnly; routeLimit = 6; renderRoutes(); });
moreRoutes.addEventListener("click", () => { routeLimit += 6; renderRoutes(); });

function renderStations() {
  const query = stationSearch.value.trim().toLowerCase();
  const matches = Object.entries(railStations).filter(([code, [name, state]]) =>
    (code + " " + name + " " + state + " " + translateText(name) + " " + translateText(state)).toLowerCase().includes(query)).sort((a,b) => a[1][0].localeCompare(b[1][0]));
  stationList.replaceChildren();
  for (const [code, [name, state]] of matches.slice(0, stationLimit)) {
    const button = makeElement("button", undefined, "station-tile");
    button.type = "button";
    button.append(makeElement("strong", code), makeElement("span", name), makeElement("small", state));
    button.addEventListener("click", () => chooseStation(code));
    stationList.append(button);
  }
  if (!matches.length) stationList.append(makeElement("p", "No matching stations in this curated directory."));
  moreStations.hidden = matches.length <= stationLimit;
}
stationSearch.addEventListener("input", () => { stationLimit = 12; renderStations(); });
moreStations.addEventListener("click", () => { stationLimit += 12; renderStations(); });

const checks = [...document.querySelectorAll("[data-checklist]")];
try {
  const saved = JSON.parse(localStorage.getItem("fog-mode-checklist") || "[]");
  if (Array.isArray(saved)) checks.forEach(c => { c.checked = saved.includes(c.dataset.checklist); });
} catch (_) {}
function saveChecks() {
  try { localStorage.setItem("fog-mode-checklist", JSON.stringify(checks.filter(c => c.checked).map(c => c.dataset.checklist))); } catch (_) {}
}
checks.forEach(c => c.addEventListener("change", saveChecks));
document.querySelector("#reset-checklist").addEventListener("click", () => {
  checks.forEach(c => { c.checked = false; });
  saveChecks();
});
renderRoutes();
renderStations();
document.addEventListener("fog-language-change", () => {
  renderRoutes();
  renderStations();
});
const credits = document.querySelector("#photo-credit-list");
for (const [code, photo] of Object.entries(railPhotos)) {
  const item = makeElement("li", stationLabel(code) + " · ");
  const source = makeElement("a", photo[2]);
  source.href = photoSource(photo);
  const license = makeElement("a", photo[3] === "publicdomain/zero/1.0" ? "CC0 1.0" : "CC " + photo[3].replace("/", " ").toUpperCase());
  license.href = photoLicense(photo);
  item.append(source, " · ", license);
  credits.append(item);
}
