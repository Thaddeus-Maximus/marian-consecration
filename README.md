# Preparation for Total Consecration

A single page for St. Louis de Montfort’s 33-day preparation for total consecration to Jesus through Mary.

Choose the day you begin, or the day you will consecrate (a Marian feast does this for you). The page keeps the dates in this browser and shows that day’s reading and prayers: Scripture, *The Imitation of Christ*, *The Secret of Mary*, *True Devotion to the Blessed Virgin Mary*, and the prayers of the period — Veni Creator Spiritus, Ave Maris Stella, the Magnificat, the litanies, St. Louis’s prayers, and the Rosary.

Nothing you enter is sent anywhere. Dates, your name for the act, and days marked as prayed stay in `localStorage`.

## GitHub Pages

The site lives in `docs/`. Your Pages settings already use the `main` branch and the `/docs` folder, so pushing to `main` publishes it. The URL is `https://<user>.github.io/<repository>/`.

No build step. Open `docs/index.html` to use it locally.

The dates and explanation are in a dialog: it opens by itself the first time, and the “Dates & guide” button brings it back. Choose a start date, a consecration date, or one of the Marian feasts. The chosen day is remembered in the browser.

## Texts

The readings are the traditional preparation: the Douay–Rheims Bible, *The Imitation of Christ*, and St. Louis de Montfort’s *True Devotion to Mary* (Faber’s 1863 translation) and *The Secret of Mary*. They are in the public domain.

`docs/data.js` holds them. `_src/build_data.py` can regenerate that file from a local copy of the source page; that copy is not required to use the site.
