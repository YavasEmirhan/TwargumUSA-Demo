# Twargum USA – Website Demo

Static demo website for Twargum USA, the North American supply arm of Twargum, a rubber compound manufacturer based in Zawidów, Poland.

## Pages

| File | Page |
|---|---|
| `index.html` | Home |
| `compounds.html` | Compound catalog with industry filters (`compounds.html#automotive`, `#conveyor`, `#footwear`, `#technical`, `#tire`, `#flame`, `#general`) |
| `compound.html` | Compound detail page, selected by link (e.g. `compound.html#tw-21`, `compound.html#tw-5-premium`) |
| `custom.html` | Custom mixing |
| `about.html` | Company information |
| `contact.html` | Quote request form (`contact.html#tw-21` pre-fills the compound code) |

## Structure

- `site.css` – shared styles
- `site.js` – catalog filtering, detail pages, quote form, menu and animations
- `products.js` – compound data (codes, grades, typical values, industries)
- `img/` – images

No build step and no dependencies. Open `index.html` in a browser or serve the folder with any static web server:

```bash
python3 -m http.server 8000
```

## Status

Demo version. Values shown in square brackets (US address, phone, email, lead times, certificates) are placeholders to be replaced with final information. The quote form does not send yet. Pages carry a `noindex` tag so the demo stays out of search results; remove it at launch.
