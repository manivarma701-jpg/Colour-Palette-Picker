# Colour-Palette-Picker
# 🎨 Color Palette Picker

A browser-based color palette generator that creates harmonious color schemes using color theory — no dependencies required.

![Color Palette Picker](https://img.shields.io/badge/HTML-CSS-JS-brightgreen)
![License](https://img.shields.io/badge/license-MIT-blue)

## ✨ Features

- **5 color schemes** — Analogous, Complementary, Triadic, Tetradic, Monochromatic
- **Lock swatches** — Lock favorite colors while regenerating the rest
- **One-click copy** — Copies HEX code to clipboard instantly
- **Save palettes** — Palettes persist via `localStorage`
- **Random mode** — Generates a random base color + palette
- **Adjustable count** — 3 to 8 swatches per palette

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Structure | HTML5 |
| Styling | CSS3 (custom properties, flexbox) |
| Logic | Vanilla JavaScript (ES6+) |
| Storage | localStorage API |

## 📂 Project Structure

```
05-color-palette-picker/
├── index.html   # App markup
├── style.css    # Dark-theme styles
├── script.js    # Color theory logic + UI
└── README.md
```

## 🚀 Getting Started

```bash
# Clone the repo
git clone https://github.com/YOUR_USERNAME/mini-projects.git

# Open directly in browser
open mini-projects/05-color-palette-picker/index.html
```

No build step, no npm install — just open and use.

## 🧠 How It Works

Color generation uses **HSL (Hue, Saturation, Lightness)** math:

- **Analogous** — Colors ±30° apart on the color wheel
- **Complementary** — Base + 180° opposite, with lightness variants
- **Triadic** — Three colors at 120° intervals
- **Tetradic** — Four colors at 90° intervals
- **Monochromatic** — Same hue, varying lightness

## 📸 Resume Talking Points

- Implemented color theory algorithms (HSL color space math) from scratch
- Built a fully persistent UI with localStorage — zero backend needed
- Designed lock/unlock UX to support iterative creative workflows

## 📄 License

MIT
