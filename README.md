# Preparation for Total Consecration

A single page for St. Louis de Montfort’s 33-day preparation for total consecration to Jesus through Mary.

Choose the day you begin, or the day you will consecrate (a Marian feast does this for you). The page keeps the dates in this browser and shows that day’s reading and prayers: Scripture, *The Imitation of Christ*, *The Secret of Mary*, *True Devotion to the Blessed Virgin Mary*, and the prayers of the period — Veni Creator Spiritus, Ave Maris Stella, the Magnificat, the litanies, St. Louis’s prayers, and the Rosary.

Nothing you enter is sent anywhere. Dates, your name for the act, and days marked as prayed stay in `localStorage`.

## GitHub Pages

1. Push this repository to GitHub.
2. Settings → Pages → Build and deployment → Deploy from a branch.
3. Branch `main`, folder `/ (root)`. Save.
4. The site will be at `https://<user>.github.io/<repository>/`.

No build step. Open `index.html` to use it locally.

## Texts

The readings are the traditional preparation: the Douay–Rheims Bible, *The Imitation of Christ*, and St. Louis de Montfort’s *True Devotion to Mary* (Faber’s 1863 translation) and *The Secret of Mary*. They are in the public domain.

`data.js` holds them. `_src/build_data.py` can regenerate that file from a local copy of the source page; that copy is not required to use the site.
