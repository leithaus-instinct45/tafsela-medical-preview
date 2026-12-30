# Tafsela Medical — preview build

Static site (Arabic RTL) for تفصيلة ميديكال: name-preview hero, product configurator, cart, checkout,
InstaPay deposit with a transfer-screenshot upload, order lookup + name proof, gift box, and a team quote form.

- `index.html` — shell + header/footer/tab bar
- `style.css` — design (sage/ink/cream tokens)
- `app.js` — router + all interactions
- `config.js` — backend URL, WhatsApp number, fees
- `img/`, `img/m/` — product photos and pocket motifs
- `vendor/xlsx.full.min.js` — SheetJS, to read an uploaded Excel roster in the browser

Orders and team quotes post to a Google Apps Script web app that writes rows to a Google Sheet and saves
uploaded screenshots to a Drive folder. No payment is taken on the site.

Preview only: noindex meta and a demo banner on every page.
