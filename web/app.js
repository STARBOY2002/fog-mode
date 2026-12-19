const API_URL = window.FOG_MODE_API_URL;
const form = document.querySelector("#risk-form");
const errorBox = document.querySelector("#form-error");
const resultPanel = document.querySelector("#results");
const comparison = document.querySelector("#scenario-comparison");
let latestResult = null;
const saveStatus = document.querySelector("#save-status");
const restoreButton = document.querySelector("#restore-journey");
const journeyFields = ["arrivalTime", "departureTime", "transferMinutes", "reportedDelayMinutes", "uncertaintyMinutes", "updateAgeMinutes", "alternativeTime", "transferStation"];
const presets = {
  comfortable: ["18:15", "19:20", "12", "10", "5", "8", "20:00"],
  tight: ["18:15", "18:55", "12", "18", "12", "8", "19:35"],
  stale: ["18:15", "18:55", "12", "18", "12", "90", "19:35"],
};
function fillJourney(values) {
  journeyFields.forEach((key, i) => { form.elements[key].value = values[i] ?? ""; });
  resultPanel.hidden = true;
  comparison.hidden = true;
  errorBox.hidden = true;
  document.querySelector("#route-context").hidden = true;
}
document.querySelectorAll("[data-preset]").forEach(button => {
  button.addEventListener("click", () => fillJourney(presets[button.dataset.preset]));
});
try { restoreButton.disabled = !localStorage.getItem("fog-mode-journey"); } catch (_) { /* Storage may be unavailable for file previews. */ }
document.querySelector("#save-journey").addEventListener("click", () => {
  try {
    localStorage.setItem("fog-mode-journey", JSON.stringify(journeyFields.map(key => form.elements[key].value)));
    restoreButton.disabled = false;
    saveStatus.textContent = "Journey saved on this device.";
  } catch (_) { saveStatus.textContent = "Browser storage is unavailable."; }
});
restoreButton.addEventListener("click", () => {
  try {
    const values = JSON.parse(localStorage.getItem("fog-mode-journey"));
    if (!Array.isArray(values)) throw new Error();
    fillJourney(values);
    saveStatus.textContent = "Saved journey loaded.";
  } catch (_) { saveStatus.textContent = "Could not load the saved journey."; }
});
form.addEventListener("input", () => { resultPanel.hidden = true; comparison.hidden = true; });
if (location.protocol === "file:") {
  document.querySelector(".top-meta").textContent = "Local preview · No AWS runtime";
}

document.querySelector("#example-button").addEventListener("click", () => {
  fillJourney(presets.tight);
});

const weatherToggle = document.querySelector("#weather-toggle");
function setWeatherEffects(enabled) {
  document.body.classList.toggle("weather-off", !enabled);
  weatherToggle.setAttribute("aria-pressed", String(enabled));
  weatherToggle.textContent = `Winter effects: ${enabled ? "on" : "off"}`;
}
try { setWeatherEffects(localStorage.getItem("fog-mode-weather") !== "off"); } catch (_) { setWeatherEffects(true); }
weatherToggle.addEventListener("click", () => {
  const enabled = weatherToggle.getAttribute("aria-pressed") !== "true";
  setWeatherEffects(enabled);
  try { localStorage.setItem("fog-mode-weather", enabled ? "on" : "off"); } catch (_) { /* Optional preference. */ }
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  errorBox.hidden = true;
  const values = Object.fromEntries(new FormData(form).entries());
  for (const key of ["transferMinutes", "reportedDelayMinutes", "uncertaintyMinutes", "updateAgeMinutes"]) {
    values[key] = Number(values[key]);
  }

  document.body.classList.add("is-loading");
  const buttonText = form.querySelector(".analyze-button span:first-child");
  buttonText.textContent = "Checking your scenario…";
  try {
    if (location.protocol === "file:") {
      renderResult(calculatePreview(values));
      return;
    }
    const response = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "The scenario could not be analyzed.");
    renderResult(data);
  } catch (error) {
    errorBox.textContent = error.message.includes("Failed to fetch")
      ? "Fog Mode could not reach its AWS API. Check the API URL and make sure the service is running."
      : error.message;
    errorBox.hidden = false;
  } finally {
    document.body.classList.remove("is-loading");
    buttonText.textContent = "Analyze my connection";
  }
});

function renderResult(data) {
  latestResult = data;
  const labels = { comfortable: "Comfortable", tight: "Tight", "at-risk": "At risk", unlikely: "Unlikely" };
  document.querySelector("#status-pill").textContent = labels[data.status] || "Review";
  document.querySelector("#chance-value").textContent = data.chancePercent;
  document.querySelector("#result-headline").textContent = data.headline;
  document.querySelector("#result-summary").textContent = `The transfer allows ${data.delayToleranceMinutes} minutes of delay. Your scenario ranges from ${data.delayRangeMinutes[0]} to ${data.delayRangeMinutes[1]} minutes; the expected remaining buffer is ${data.expectedBufferMinutes} minutes.`;
  document.querySelector("#freshness-text").textContent = data.freshnessText;
  document.querySelector("#next-action").textContent = `Suggested next step: ${data.nextAction}`;
  const scenarioList = document.querySelector("#scenario-list");
  scenarioList.replaceChildren();
  for (const scenario of data.scenarios || []) {
    const row = document.createElement("div");
    row.className = "metric";
    const label = document.createElement("span");
    label.textContent = scenario.label;
    const value = document.createElement("strong");
    value.textContent = `${scenario.bufferMinutes} min`;
    row.append(label, value);
    scenarioList.append(row);
  }
  document.querySelector("#scenario-comparison").hidden = !data.scenarios?.length;
  document.querySelector("#gap-value").textContent = data.scheduledGapMinutes;
  document.querySelector("#transfer-value").textContent = data.transferMinutes;
  document.querySelector("#tolerance-value").textContent = data.delayToleranceMinutes;
  document.querySelector("#buffer-value").textContent = data.expectedBufferMinutes;
  document.querySelector("#method-note").textContent = data.method;
  const alternative = document.querySelector("#alternative-result");
  alternative.hidden = !data.alternative;
  if (data.alternative) {
    const next = data.alternative;
    alternative.textContent = `Fallback at ${next.departureTime}: ${next.bufferAtReportedDelayMinutes} minutes of buffer at the reported delay, ${next.worstCaseBufferMinutes} minutes at the highest entered delay. Confirm the service before relying on it.`;
  }
  document.querySelector("#scale-fill").style.width = `${data.chancePercent}%`;
  const dot = document.querySelector(".freshness-dot");
  dot.style.background = data.freshness === "fresh" ? "#a5ce81" : data.freshness === "aging" ? "#edbb6d" : "#e0826e";
  resultPanel.hidden = false;
  resultPanel.scrollIntoView({ behavior: "smooth", block: "center" });
}

const departureDate = document.querySelector("#departure-date");
const toolStatus = document.querySelector("#journey-tool-status");
const summaryFallback = document.querySelector("#summary-fallback");
const today = new Date();
departureDate.value = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
document.querySelector("#copy-summary").addEventListener("click", async () => {
  if (!latestResult || comparison.hidden) return;
  const r = latestResult;
  const station = form.elements.transferStation.value.trim();
  const summary = [
    translateText("Fog Mode journey"),
    (station ? station + " · " : "") + formatTranslation("Arrival {0} · Connection {1}", form.elements.arrivalTime.value, form.elements.departureTime.value),
    formatTranslation("Reported delay {0} min · Transfer {1} min", form.elements.reportedDelayMinutes.value, r.transferMinutes),
    formatTranslation("Scenario estimate {0}% · Remaining buffer {1} min", r.chancePercent, r.expectedBufferMinutes),
    translateText(r.nextAction),
    translateText("Scenario estimate only. Confirm with the railway.")
  ].join("\n");
  try {
    await navigator.clipboard.writeText(summary);
    summaryFallback.hidden = true;
    toolStatus.textContent = "Journey summary copied.";
  } catch (_) {
    summaryFallback.value = summary;
    summaryFallback.hidden = false;
    summaryFallback.focus();
    summaryFallback.select();
    toolStatus.textContent = "Select and copy the summary below.";
  }
});
document.querySelector("#calendar-reminder").addEventListener("click", () => {
  if (!latestResult || comparison.hidden || !departureDate.reportValidity()) return;
  const date = departureDate.value.replaceAll("-", "");
  const time = form.elements.departureTime.value.replace(":", "") + "00";
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const calendar = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Fog Mode//Rail planner//EN", "BEGIN:VEVENT", `UID:fog-${date}-${time}@fog-mode.local`, `DTSTAMP:${stamp}`, `DTSTART:${date}T${time}`, "SUMMARY:Train connection", "DESCRIPTION:Confirm your train and platform with the railway.", "BEGIN:VALARM", "TRIGGER:-PT15M", "ACTION:DISPLAY", "DESCRIPTION:Check your train connection", "END:VALARM", "END:VEVENT", "END:VCALENDAR", ""].join("\r\n");
  const url = URL.createObjectURL(new Blob([calendar], {type:"text/calendar;charset=utf-8"}));
  const link = document.createElement("a");
  link.href = url;
  link.download = "fog-mode-connection.ics";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  toolStatus.textContent = "Calendar file downloaded. Open it to add the reminder.";
});
