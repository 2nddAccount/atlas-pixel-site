# Atlas Pixel site

Static website. No build step, no install.

## Open it

- Double-click `index.html` (works from a downloaded ZIP), or
- run `python3 -m http.server` in this folder and open http://localhost:8000

## Structure

```
index.html              main page
assets/
  css/style.css         styles of the main page
  js/lang-boot.js       language (FR / AR / EN) set before first paint
  js/main.js            all page behaviour (animations, language, project viewer, form)
demos/                  the four demo projects, opened from the "Projets" section
  noir/                 restaurant      (index.html, style.css, script.js)
  meridian/             fintech app     (index.html, style.css, script.js)
  atlas-athletic/       gym club        (index.html, style.css, script.js)
  kite/                 kids coding     (index.html, style.css, script.js)
```

The demos are concepts, not real clients.
