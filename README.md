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

## Backend

`backend/Code.gs` is the deployed Apps Script (web app, execute as the owner, access "Anyone").
Live project: script.google.com project `13hMsb2iAeyJHalB63Ck0Snv5mPVUKw8dT2DAdaLAAKl6omDdc22GU5-L`,
web app URL `https://script.google.com/macros/s/AKfycbzxmJjsa2hlEw6k6JDpUKllXFsQfejGAo5ko0SeZT0rbll85oLr40oK5MwkFI-cA9OLiA/exec`.
It writes to the Sheet "Tafsela Medical — الطلبات وعروض الأسعار" and the Drive folder
"Tafsela Medical — صور التحويل والكشوف", both shared with tafselagraduation@gmail.com as writers.
