// Translate the interface locally. Original text is retained for language changes.
const languageSelect = document.querySelector("#language-select");
const supportedLanguages = ["en", ...Object.keys(fogTranslations)];
let activeLanguage = "en";
try {
  const saved = localStorage.getItem("fog-mode-language");
  if (supportedLanguages.includes(saved)) activeLanguage = saved;
} catch (_) {}

const textOrigins = new WeakMap();
const attributeOrigins = new WeakMap();
const templateKeys = Object.keys(fogTranslations.hi || {}).filter(key => /\{\d+\}/.test(key))
  .sort((a, b) => b.length - a.length);
const templates = templateKeys.map(key => {
  const indexes = [];
  const pattern = key.split(/(\{\d+\})/).map(part => {
    if (/^\{\d+\}$/.test(part)) { indexes.push(Number(part.slice(1, -1))); return "(.+?)"; }
    return part.replace(/[-/\\^$*+?.()|[\]{}]/g, "\\$&");
  }).join("");
  return {key, indexes, regex: new RegExp("^" + pattern + "$")};
});
function translateText(text) {
  if (activeLanguage === "en" || !text) return text;
  const dictionary = fogTranslations[activeLanguage] || {};
  const normalized = text.trim().replace(/\s+/g, " ");
  if (dictionary[normalized]) return dictionary[normalized];
  for (const template of templates) {
    const match = normalized.match(template.regex);
    if (!match || !dictionary[template.key]) continue;
    const values = {};
    template.indexes.forEach((index, i) => {
      const value = match[i + 1];
      values[index] = dictionary[value] || value;
    });
    return dictionary[template.key].replace(/\{(\d+)\}/g, (_, index) => values[index] ?? _);
  }
  return text;
}
function formatTranslation(key, ...values) {
  return translateText(key).replace(/\{(\d+)\}/g, (_, index) => String(values[index] ?? ""));
}
function translateNode(node) {
  if (node.nodeType === Node.TEXT_NODE) {
    if (!node.parentElement || node.parentElement.closest("script,style,[data-no-i18n],#hero-english,#hero-translated,a[href^='https://']")) return;
    let record = textOrigins.get(node);
    if (!record || node.data !== record.last) {
      record = {source: node.data, last: node.data};
      textOrigins.set(node, record);
    }
    const match = record.source.match(/^(\s*)([\s\S]*?)(\s*)$/);
    if (!match || !match[2]) return;
    const translated = match[1] + translateText(match[2]) + match[3];
    record.last = translated;
    if (node.data !== translated) node.data = translated;
    return;
  }
  if (node.nodeType !== Node.ELEMENT_NODE) return;
  if (node.closest("script,style,[data-no-i18n]")) return;
  let records = attributeOrigins.get(node);
  if (!records) { records = {}; attributeOrigins.set(node, records); }
  for (const attr of ["placeholder", "aria-label", "alt"]) {
    if (!node.hasAttribute(attr)) continue;
    const value = node.getAttribute(attr);
    if (!records[attr] || records[attr].last !== value) records[attr] = {source:value, last:value};
    const translated = translateText(records[attr].source);
    records[attr].last = translated;
    if (value !== translated) node.setAttribute(attr, translated);
  }
  for (const child of node.childNodes) translateNode(child);
}
function applyLanguage(language) {
  activeLanguage = supportedLanguages.includes(language) ? language : "en";
  languageSelect.value = activeLanguage;
  document.documentElement.lang = activeLanguage;
  document.title = translateText("Fog Mode — Make the connection with confidence");
  document.querySelector("#hero-english").hidden = activeLanguage !== "en";
  const hero = document.querySelector("#hero-translated");
  hero.hidden = activeLanguage === "en";
  hero.textContent = translateText("Make the connection with confidence.");
  languageSelect.setAttribute("aria-label", translateText("Language"));
  translateNode(document.body);
  try { localStorage.setItem("fog-mode-language", activeLanguage); } catch (_) {}
  document.dispatchEvent(new CustomEvent("fog-language-change", {detail:activeLanguage}));
}
applyLanguage(activeLanguage);
languageSelect.addEventListener("change", () => applyLanguage(languageSelect.value));
const languageObserver = new MutationObserver(changes => {
  for (const change of changes) {
    if (change.type === "characterData") translateNode(change.target);
    else if (change.type === "attributes") translateNode(change.target);
    else for (const node of change.addedNodes) translateNode(node);
  }
});
languageObserver.observe(document.body, {subtree:true, childList:true, characterData:true, attributes:true, attributeFilter:["placeholder","aria-label","alt"]});
