# QR Forge

> Kostenloser QR-Code Generator – 100% im Browser, kein Server, kein Tracking.

## Features

### Inhaltstypen
- **URL** – mit Live-Validierung
- **Text** – freier Text
- **WiFi** – SSID, Passwort, Sicherheitstyp (WPA/WEP/Offen)
- **vCard** – Name, Telefon, E-Mail, Web, Firma
- **SMS** – Nummer + optionale Nachricht

### Design
- 6 Dot-Stile: Square, Dots, Rounded, Extra Rounded, Classy, Classy Rounded
- Ecken-Rahmen & Ecken-Punkt separat konfigurierbar
- 4 Farbfelder: Dots, Hintergrund, Ecken, Ecken-Dots
- 6 Schnell-Presets: Classic, Cyber, Minimal, Sunset, Forest, Night
- Logo/Bild einbetten (Upload + Drag & Drop)
- Größe & Rand per Slider
- Fehlerkorrektur L / M / Q / H

### Export
- Download als PNG, SVG, JPEG, WebP
- PDF-Export via Browser-Print (2 Layouts: Minimal / Poster)
- **Teilen** via Web Share API (Mobile)
- **Kopieren** des QR-Inhalts in die Zwischenablage

### UX
- Dark / Light Theme Toggle (respektiert System-Präferenz)
- Live-Validierung der Eingabefelder
- Verlauf der letzten 10 QR-Codes (localStorage)
- Vollständig responsiv – Mobile First
- 100% offline-fähig, keine externen Requests

---

## Projektstruktur

```
qr-forge/
├── index.html              ← Einziger HTML-Einstiegspunkt
├── favicon.svg             ← Browser-Tab Icon
├── README.md
│
├── fonts/                  ← Alle Fonts lokal (kein Google Fonts)
│   ├── Iceberg-Regular.ttf
│   ├── SyneMono-Regular.ttf
│   └── ...
│
├── css/
│   ├── base.css            ← Reset, @font-face, CSS-Variablen, Typografie
│   ├── theme.css           ← Hintergrund-Effekte, Light/Dark Theme, Toggle-Button
│   ├── layout.css          ← Header, Main-Grid, Preview-Spalte, Footer, Responsive
│   ├── components.css      ← Buttons, Inputs, Tabs, Panels, Validation, Share
│   └── print.css           ← @media print – PDF-Layouts (Minimal / Poster)
│
└── js/
    ├── app.js              ← Einstiegspunkt – initialisiert alles
    ├── qr.js               ← QR-Instanz, responsives Sizing, Download
    ├── content.js          ← Inhalt-Builder (URL, WiFi, vCard, SMS)
    ├── presets.js          ← Preset-Definitionen & Rendering
    ├── history.js          ← localStorage Verlauf
    ├── ui.js               ← Tabs, Slider, Logo-Upload, Input-Binding
    ├── theme.js            ← Dark/Light Toggle, System-Präferenz
    ├── validation.js       ← Live-Validierung aller Felder
    ├── share.js            ← Web Share API + Clipboard Copy
    ├── print.js            ← PDF/Print-Logik, zwei Layout-Modi
    └── vendor/
        └── qr-code-styling.js  ← Lokal gehostet (kein CDN)
```

---

## Technologien

| Technologie | Verwendung |
|---|---|
| Vanilla JavaScript (ES6 Module) | Gesamte App-Logik |
| HTML5 | Semantisches Markup, ARIA |
| CSS3 | Mobile First, CSS Custom Properties |
| localStorage API | Verlauf & Theme-Präferenz |
| Web Share API | Teilen auf Mobile |
| Clipboard API | Kopieren in Zwischenablage |
| CSS @media print | PDF-Export |
| qr-code-styling | QR-Rendering (lokal gehostet) |

---

## Lokale Entwicklung

Da ES6-Module (`type="module"`) verwendet werden, muss die Seite über
einen lokalen Server geöffnet werden – direktes Öffnen der `index.html`
funktioniert nicht (CORS-Einschränkung des Browsers).

**VS Code – Live Server (empfohlen):**
```
Rechtsklick auf index.html → "Open with Live Server"
```

**Alternativ mit Python:**
```bash
python -m http.server 8080
# → http://localhost:8080
```

---

## Deploy auf GitHub Pages

```bash
# 1. Repository auf github.com anlegen

# 2. Lokal initialisieren
git init
git add .
git commit -m "feat: QR Forge – custom QR code generator"

# 3. Pushen
git remote add origin https://github.com/DEIN-USERNAME/qr-forge.git
git push -u origin main

# 4. GitHub Pages aktivieren
# Repository → Settings → Pages → Branch: main → / (root) → Save
```

Erreichbar unter: `https://DEIN-USERNAME.github.io/qr-forge/`

---

## Datenschutz

Dieses Projekt macht **null externe Requests**:
- Keine Google Fonts (alle Fonts lokal in `/fonts/`)
- Kein CDN (qr-code-styling lokal in `/js/vendor/`)
- Kein Analytics, kein Tracking
- Alle Daten bleiben im Browser (localStorage)

