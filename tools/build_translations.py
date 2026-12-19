"""Refresh bundled UI translations. Runtime use never contacts a translation service.

Only the public, static interface catalog is sent to the translation endpoint.
Review machine translations with native speakers before production use.
"""
from html.parser import HTMLParser
from pathlib import Path
import json
import re
import time
import urllib.parse
import urllib.request

ROOT = Path(__file__).resolve().parents[1]
WEB = ROOT / "web"
LANGUAGES = ["hi", "mr", "gu", "bn", "ta", "te", "kn", "ml", "pa"]


def clean(text):
    return " ".join(text.split())


class Catalog(HTMLParser):
    def __init__(self):
        super().__init__()
        self.items = set()
        self.skip = []

    def add(self, text):
        text = clean(text)
        if re.search(r"[A-Za-z]", text):
            self.items.add(text)

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if self.skip:
            return
        for key in ("placeholder", "alt", "aria-label"):
            if attrs.get(key):
                self.add(attrs[key])
        if tag in ("script", "style") or (tag == "select" and attrs.get("id") == "language-select") or (tag == "a" and attrs.get("href", "").startswith("https:")):
            self.skip.append(tag)

    def handle_endtag(self, tag):
        if self.skip and self.skip[-1] == tag:
            self.skip.pop()

    def handle_data(self, data):
        if not self.skip:
            self.add(data)


def catalog():
    parser = Catalog()
    parser.feed((WEB / "index.html").read_text(encoding="utf-8"))
    items = parser.items
    items.update([
        "Make the connection with confidence.", "Winter effects: on", "Winter effects: off",
        "Local preview · No AWS runtime", "Journey saved on this device.", "Browser storage is unavailable.",
        "Saved journey loaded.", "Could not load the saved journey.", "Checking your scenario…",
        "Fog Mode could not reach its AWS API. Check the API URL and make sure the service is running.",
        "Comfortable", "Tight", "At risk", "Unlikely", "Review",
        "Your connection has room to absorb a delay.", "You may make it, but the margin is narrow.",
        "This connection is at risk under the delay range.", "The connection looks unlikely under this scenario.",
        "Update is recent (15 minutes or less).", "Update is aging; confirm with the station or railway source.",
        "Update is stale; do not rely on this estimate without a fresh check.",
        "Get a fresh arrival update from the railway or station before choosing a connection.",
        "Check the next departure and confirm its availability before changing your plan.",
        "Confirm the arrival platform and refresh the delay update before transferring.",
        "Keep the connection in your plan and check for updates before arrival.",
        "Uniform scenario range around the reported delay; this is not a live train prediction.",
        "Reported delay", "Extra 5 min to change platforms", "Delay grows by 10 min",
        "Enter valid train times.", "Arrival and departure must be within 12 hours of each other.",
        "The alternative must leave after the connection and within 12 hours of arrival.",
        "Journey summary copied.", "Select and copy the summary below.",
        "Calendar file downloaded. Open it to add the reminder.", "Train connection",
        "Confirm your train and platform with the railway.", "Check your train connection",
        "Plan at", "Open planner →", "No matching stations in this curated directory.",
        "No matching corridors. Try a different search or region.", "Save route {0}", "Remove saved route {0}",
        "Showing {0} of {1} corridors", "Planning at {0}. Enter the scheduled times from your ticket.",
        "{0} · Planning at {1}. Enter the scheduled times from your ticket.",
        "The transfer allows {0} minutes of delay. Your scenario ranges from {1} to {2} minutes; the expected remaining buffer is {3} minutes.",
        "Suggested next step: {0}",
        "Fallback at {0}: {1} minutes of buffer at the reported delay, {2} minutes at the highest entered delay. Confirm the service before relying on it.",
        "Fog Mode journey", "Arrival {0} · Connection {1}", "Reported delay {0} min · Transfer {1} min",
        "Scenario estimate {0}% · Remaining buffer {1} min", "Scenario estimate only. Confirm with the railway.",
    ])
    data = (WEB / "rail-data.js").read_text(encoding="utf-8")
    for code, name, state in re.findall(r'(\w+):\["([^"]+)","([^"]+)"\]', data):
        items.update([name, state, f"{name} ({code})"])
    for name, region in re.findall(r'\["([^"]+)","(North|East|West|South|Central)",', data):
        items.update([name, region])
    return sorted(items)


def translate_batch(texts, language):
    # Stable markers protect interpolation fields and phrase boundaries.
    protected = [re.sub(r"\{(\d+)\}", r"ZZZFOG\1ZZZ", text) for text in texts]
    query = "\n__FOGSEP__\n".join(protected)
    params = urllib.parse.urlencode({"client": "gtx", "sl": "en", "tl": language, "dt": "t", "q": query})
    request = urllib.request.Request("https://translate.googleapis.com/translate_a/single?" + params,
                                     headers={"User-Agent": "FogModeTranslationBuild/1.0"})
    for attempt in range(3):
        try:
            with urllib.request.urlopen(request, timeout=45) as response:
                raw = json.load(response)
            translated = "".join(part[0] for part in raw[0] if part[0]).split("__FOGSEP__")
            if len(translated) != len(texts):
                raise ValueError("Translation boundaries changed")
            result = []
            for original, value in zip(texts, translated):
                value = value.strip()
                value = re.sub(r"ZZZFOG(\d+)ZZZ", r"{\1}", value, flags=re.I)
                if sorted(re.findall(r"\{\d+\}", original)) != sorted(re.findall(r"\{\d+\}", value)):
                    raise ValueError("Translation placeholder changed")
                result.append(value)
            return result
        except ValueError:
            if len(texts) > 1:
                middle = len(texts) // 2
                return translate_batch(texts[:middle], language) + translate_batch(texts[middle:], language)
            raise
        except Exception:
            if attempt == 2:
                raise
            time.sleep(3 * (attempt + 1))


def main():
    texts = catalog()
    batches, batch, size = [], [], 0
    for text in texts:
        if batch and size + len(text) > 1800:
            batches.append(batch)
            batch, size = [], 0
        batch.append(text)
        size += len(text) + 13
    if batch:
        batches.append(batch)
    target = WEB / "i18n-data.js"
    output = {}
    if target.exists():
        previous = target.read_text(encoding="utf-8")
        output = json.loads(previous.split("const fogTranslations = ", 1)[1].strip().removesuffix(";"))
    for language in LANGUAGES:
        entries = output.setdefault(language, {})
        for batch in batches:
            missing = [text for text in batch if text not in entries]
            if missing:
                entries.update(zip(missing, translate_batch(missing, language)))
            content = "// Bundled machine-assisted translations. See tools/build_translations.py.\n"
            content += "const fogTranslations = " + json.dumps(output, ensure_ascii=False, separators=(",", ":")) + ";\n"
            target.write_text(content, encoding="utf-8")
            time.sleep(0.5)
        print(f"{language}: {len(entries)} phrases", flush=True)


if __name__ == "__main__":
    main()
