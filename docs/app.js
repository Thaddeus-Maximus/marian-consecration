/* Preparation for total consecration. Dates stay in localStorage. */
(function () {
  const DATA = window.CONSECRATION_DATA;
  const main = document.getElementById("main");
  if (!DATA || !main) {
    if (main) {
      main.innerHTML = "<p class=\"sheet\">The readings could not be loaded. Keep <code>data.js</code> beside this page.</p>";
    }
    return;
  }

  const KEY_START = "mc-start";
  const KEY_NAME = "mc-name";
  const KEY_PRAYED = "mc-prayed";
  const KEY_LATIN = "mc-latin";
  const KEY_SIZE = "mc-size";

  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  const SHORT = {
    veni: "Veni Creator",
    ave: "Ave Maris Stella",
    magnificat: "Magnificat",
    glory: "Glory Be",
    rosary: "The Rosary",
    litanySpirit: "Litany of the Holy Spirit",
    litanyLoreto: "Litany of Loreto",
    litanyName: "Litany of the Holy Name",
    prayerMary: "Prayer to Mary",
    prayerJesus: "Prayer to Jesus",
    oJesus: "O Jesus Living in Mary",
  };

  const INTENTION = {
    world: "Empty yourself of the spirit of the world, which is opposed to the spirit of Jesus.",
    self: "Ask for a knowledge of yourself, and for sorrow for your sins.",
    mary: "Ask the Holy Spirit for a true knowledge of the Blessed Virgin.",
    jesus: "Study Jesus Christ, and give yourself to Him through Mary.",
  };

  const LATIN = {
    veni: {
      title: "Veni Creator Spiritus",
      stanzas: [
        "Veni, Creator Spiritus,\nmentes tuorum visita,\nimple superna gratia\nquae tu creasti pectora.",
        "Qui diceris Paraclitus,\naltissimi donum Dei,\nfons vivus, ignis, caritas,\net spiritalis unctio.",
        "Tu, septiformis munere,\ndigitus paternae dexterae,\nTu rite promissum Patris,\nsermone ditans guttura.",
        "Accende lumen sensibus:\ninfunde amorem cordibus,\ninfirma nostri corporis\nvirtute firmans perpeti.",
        "Hostem repellas longius,\npacemque dones protinus:\nductore sic te praevio\nvitemus omne noxium.",
        "Per te sciamus da Patrem,\nnoscamus atque Filium;\nTeque utriusque Spiritum\ncredamus omni tempore.",
        "Deo Patri sit gloria,\net Filio, qui a mortuis\nsurrexit, ac Paraclito,\nin saeculorum saecula. Amen.",
      ],
    },
    ave: {
      title: "Ave Maris Stella",
      stanzas: [
        "Ave maris stella,\nDei Mater alma,\natque semper Virgo,\nfelix caeli porta.",
        "Sumens illud Ave\nGabrielis ore,\nfunda nos in pace,\nmutans Hevae nomen.",
        "Solve vincla reis,\nprofer lumen caecis,\nmala nostra pelle,\nbona cuncta posce.",
        "Monstra te esse matrem:\nsumat per te preces,\nqui pro nobis natus,\ntulit esse tuus.",
        "Virgo singularis,\ninter omnes mitis,\nnos culpis solutos,\nmites fac et castos.",
        "Vitam praesta puram,\niter para tutum:\nut videntes Iesum\nsemper collaetemur.",
        "Sit laus Deo Patri,\nsummo Christo decus,\nSpiritui Sancto,\ntribus honor unus. Amen.",
      ],
    },
  };

  const RESPONSES = [
    "pour down into our souls the gifts of the Holy Ghost",
    "grant us the Spirit of wisdom and piety",
    "Send us Thy Holy Ghost",
    "Graciously hear us, O Lord",
    "graciously hear us, O Jesus",
    "Spare us, O Lord",
    "Spare us, O Jesus",
    "Have mercy on us",
    "have mercy on us",
    "graciously hear us",
    "enter our hearts",
    "Jesus, deliver us",
    "pray for us",
    "sanctify us",
    "save us",
    "hear us",
  ].sort(function (a, b) { return b.length - a.length; });

  const $ = function (id) { return document.getElementById(id); };
  const startInput = $("start-date");
  const endInput = $("end-date");
  const feastSelect = $("feast");
  const jumpSelect = $("jump");
  const statusEl = $("status");
  const progressEl = $("progress");
  const bar = $("bar");
  const barFill = $("bar-fill");
  const progressLabel = $("progress-label");
  const latinBox = $("latin");
  const settingsDialog = $("settings");
  const explanation = $("explanation");

  function load(key, fallback) {
    try {
      const v = localStorage.getItem(key);
      return v == null ? fallback : v;
    } catch (e) {
      return fallback;
    }
  }
  function save(key, value) {
    try { localStorage.setItem(key, value); } catch (e) { /* private mode */ }
  }
  function remove(key) {
    try { localStorage.removeItem(key); } catch (e) { /* private mode */ }
  }

  function parseISO(s) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || "");
    if (!m) return null;
    const y = Number(m[1]);
    const mo = Number(m[2]);
    const d = Number(m[3]);
    const date = new Date(y, mo - 1, d);
    if (date.getFullYear() !== y || date.getMonth() !== mo - 1 || date.getDate() !== d) return null;
    return date;
  }
  function iso(d) {
    const p = function (n) { return String(n).padStart(2, "0"); };
    return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate());
  }
  function addDays(d, n) {
    const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    x.setDate(x.getDate() + n);
    return x;
  }
  function diffDays(a, b) {
    const utc = function (d) { return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()); };
    return Math.round((utc(b) - utc(a)) / 86400000);
  }
  function today() {
    const n = new Date();
    return new Date(n.getFullYear(), n.getMonth(), n.getDate());
  }
  function formatLong(d) {
    return d.toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  }
  function formatDay(d) {
    return d.getDate() + " " + MONTHS[d.getMonth()];
  }

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" }[c];
    });
  }
  function rich(s) {
    if (!s) return "";
    const tags = [];
    const held = String(s).replace(/<(\/?)(em|strong|br)\s*\/?>/gi, function (m, slash, tag) {
      tags.push("<" + slash + tag.toLowerCase() + ">");
      return "\u0000" + (tags.length - 1) + "\u0000";
    });
    return esc(held).replace(/\u0000(\d+)\u0000/g, function (_, i) { return tags[i]; });
  }
  function splitProse(html) {
    if (!html || html.length < 420 || html.indexOf("<br>") !== -1) return [html];
    const text = html.replace(/\b(St|Mr|Mrs|Ms|Dr|Fr|Sr|Jr|No|Nos|Matt|Jer|Ps|Lk|Cf|Bl|Ven|Rev|Gen|Ch|Chap)\./g, "$1\u0001");
    const sentences = [];
    let buf = "";
    for (let i = 0; i < text.length; i++) {
      buf += text[i];
      const next = text[i + 1];
      const after = text[i + 2];
      if (/[.!?]/.test(text[i]) && next === " " && after && /[A-Z\u201c"\u2018]/.test(after)) {
        sentences.push(buf.trim());
        buf = "";
        i += 1;
      }
    }
    if (buf.trim()) sentences.push(buf.trim());
    const restore = function (t) { return t.replace(/\u0001/g, "."); };
    if (sentences.length < 3) return [html];
    const groups = [];
    for (let i = 0; i < sentences.length; i += 2) {
      groups.push(restore(sentences.slice(i, i + 2).join(" ")));
    }
    return groups;
  }

  function getStart() {
    return parseISO(load(KEY_START, ""));
  }
  function prayedMap() {
    try { return JSON.parse(load(KEY_PRAYED, "{}")) || {}; } catch (e) { return {}; }
  }
  function isPrayed(start, day) {
    const list = prayedMap()[iso(start)] || [];
    return list.indexOf(day) !== -1;
  }
  function togglePrayed(start, day) {
    const map = prayedMap();
    const key = iso(start);
    const list = (map[key] || []).slice();
    const i = list.indexOf(day);
    if (i === -1) list.push(day);
    else list.splice(i, 1);
    map[key] = list;
    save(KEY_PRAYED, JSON.stringify(map));
  }
  function prayedCount(start) {
    return (prayedMap()[iso(start)] || []).length;
  }

  function place(start, date) {
    const d = diffDays(start, date);
    if (d < 0) return { kind: "before", daysUntil: -d };
    if (d < 33) return { kind: "prep", day: d + 1 };
    if (d === 33) return { kind: "consecration" };
    return { kind: "after" };
  }
  function phaseOf(n) {
    const day = DATA.days[n - 1];
    for (let i = 0; i < DATA.phases.length; i++) {
      if (DATA.phases[i].key === day.phase) return DATA.phases[i];
    }
    return DATA.phases[0];
  }
  function feastOn(date) {
    const month = date.getMonth() + 1;
    const day = date.getDate();
    for (let i = 0; i < DATA.feasts.length; i++) {
      const f = DATA.feasts[i];
      if (f.month === month && f.day === day) return f;
    }
    return null;
  }
  function nextOccurrence(month, day, from) {
    let d = new Date(from.getFullYear(), month - 1, day);
    if (d < from) d = new Date(from.getFullYear() + 1, month - 1, day);
    return d;
  }
  function sourceOf(ref) {
    if (/Imitation/i.test(ref)) return "Thomas à Kempis, The Imitation of Christ";
    if (/Secret of Mary/i.test(ref)) return "St. Louis de Montfort, The Secret of Mary";
    if (/True Devotion/i.test(ref)) return "St. Louis de Montfort, True Devotion to the Blessed Virgin Mary";
    if (/Matthew|Luke|Mark|John/i.test(ref)) return "The Holy Gospel, Douay–Rheims";
    return "";
  }

  function explicitView() {
    const h = location.hash.replace(/^#\/?/, "");
    if (h === "guide" || h === "welcome") return { type: "welcome" };
    if (h === "consecration") return { type: "consecration" };
    const m = /^day\/(\d+)$/.exec(h);
    if (m) {
      const n = Number(m[1]);
      if (n >= 1 && n <= 33) return { type: "day", n: n };
      if (n === 34) return { type: "consecration" };
    }
    return { type: "today" };
  }
  function activeView() {
    const v = explicitView();
    if (v.type !== "today") return v;
    const start = getStart();
    if (!start) return { type: "welcome" };
    const info = place(start, today());
    if (info.kind === "prep") return { type: "day", n: info.day };
    if (info.kind === "consecration" || info.kind === "after") {
      return { type: "consecration", renewal: info.kind === "after" };
    }
    return { type: "welcome" };
  }

  function go(hash) {
    if (location.hash === hash) render({ focus: true });
    else location.hash = hash;
  }

  function syncInputs() {
    const start = getStart();
    if (!start) {
      startInput.value = "";
      endInput.value = "";
      feastSelect.value = "";
      return;
    }
    const end = addDays(start, 33);
    startInput.value = iso(start);
    endInput.value = iso(end);
    const feast = feastOn(end);
    feastSelect.value = feast ? feast.month + "-" + feast.day : "";
  }

  function setStart(date) {
    save(KEY_START, iso(date));
    syncInputs();
    closeSettings();
    go("#/today");
  }

  function openSettings() {
    buildExplanation();
    if (!settingsDialog.open) settingsDialog.showModal();
    if (!getStart()) startInput.focus();
  }
  function closeSettings() {
    if (settingsDialog.open) settingsDialog.close();
  }

  function updateChrome(view) {
    const start = getStart();
    const now = today();
    const info = start ? place(start, now) : null;
    $("daynav").hidden = false;
    $("prev").disabled = view.type === "welcome";
    $("next").disabled = view.type === "consecration";
    jumpSelect.value = view.type === "welcome" ? "welcome" : view.type === "consecration" ? "34" : String(view.n);

    const viewingToday = !!(info && (
      (info.kind === "prep" && view.type === "day" && view.n === info.day) ||
      (info.kind === "consecration" && view.type === "consecration")
    ));
    $("today-btn").setAttribute("aria-pressed", viewingToday ? "true" : "false");

    if (!start) {
      statusEl.textContent = "No date chosen yet. Begin today, or consecrate on a feast.";
      progressEl.hidden = true;
      document.title = "Preparation for Total Consecration";
      return;
    }

    const end = addDays(start, 33);
    const feast = feastOn(end);
    const feastBit = feast ? " · " + feast.name : "";
    if (info.kind === "before") {
      statusEl.textContent = "Preparation begins " + formatLong(start) + ", in " + info.daysUntil + " day" + (info.daysUntil === 1 ? "" : "s") + ". Consecration: " + formatLong(end) + feastBit + ".";
    } else if (info.kind === "prep") {
      const phase = phaseOf(info.day);
      statusEl.textContent = "Day " + info.day + " of 33 · " + formatLong(now) + " · " + phase.name + ".";
    } else if (info.kind === "consecration") {
      statusEl.textContent = "Today is your consecration day · " + formatLong(now) + feastBit + ".";
    } else {
      statusEl.textContent = "Consecrated " + formatLong(end) + feastBit + ". The act may be renewed each year on this day.";
    }

    const reached = info.kind === "before" ? 0 : info.kind === "prep" ? info.day : 33;
    progressEl.hidden = info.kind === "before";
    bar.setAttribute("aria-valuenow", String(reached));
    barFill.style.width = Math.round((reached / 33) * 100) + "%";
    const marked = prayedCount(start);
    progressLabel.textContent = reached === 33
      ? "Preparation complete" + (marked ? " · " + marked + " days marked prayed" : "")
      : "Day " + reached + " of 33" + (marked ? " · " + marked + " marked prayed" : "");

    if (view.type === "day") document.title = "Day " + view.n + " · Total Consecration";
    else if (view.type === "consecration") document.title = "Consecration day · Total Consecration";
    else document.title = "Preparation for Total Consecration";
  }

  function banner(view) {
    const start = getStart();
    if (!start) {
      if (view.type === "welcome") return "";
      return "<p class=\"quiet noprint\">Not on a schedule. <button type=\"button\" class=\"link\" data-action=\"settings\">Choose a start or a feast</button> to follow day by day.</p>";
    }
    const info = place(start, today());
    if (view.type === "day" && info.kind === "prep" && view.n !== info.day) {
      return "<p class=\"banner noprint\">Showing day " + view.n + ". <a href=\"#/today\">Today is day " + info.day + ".</a></p>";
    }
    if (view.type === "day" && info.kind === "before") {
      return "<p class=\"banner noprint\">Preparation has not begun. <button type=\"button\" class=\"link\" data-action=\"settings\">Back to your dates</button></p>";
    }
    if (view.type === "day" && (info.kind === "consecration" || info.kind === "after")) {
      return "<p class=\"banner noprint\">The preparation is complete. <a href=\"#/consecration\">The act of consecration</a></p>";
    }
    if (view.type === "welcome" && info.kind === "prep") {
      return "<p class=\"banner noprint\">Today is day " + info.day + ". <a href=\"#/today\">Continue</a></p>";
    }
    if (view.type === "welcome" && info.kind === "before") {
      return "<p class=\"banner\">Begins " + esc(formatLong(start)) + ", in " + info.daysUntil + " day" + (info.daysUntil === 1 ? "" : "s") + ". <a href=\"#/day/1\">Preview day 1</a></p>";
    }
    return "";
  }

  function renderStanzas(stanzas) {
    return stanzas.map(function (s) {
      return "<p class=\"stanza\">" + s.split("\n").map(esc).join("<br>") + "</p>";
    }).join("");
  }
  function splitResponse(line) {
    const trimmed = line.trim().replace(/\s+/g, " ");
    const lower = trimmed.toLowerCase();
    for (let i = 0; i < RESPONSES.length; i++) {
      const r = RESPONSES[i].toLowerCase();
      const idx = lower.lastIndexOf(r);
      if (idx <= 0) continue;
      const after = lower.slice(idx + r.length);
      if (after !== "" && after !== ".") continue;
      const inv = trimmed.slice(0, idx).replace(/[,\s]+$/, "");
      const resp = trimmed.slice(idx).replace(/^\s+/, "");
      if (inv) return { inv: inv, resp: resp };
    }
    return null;
  }
  function renderLitany(prayer) {
    const items = prayer.body.map(function (line) {
      const trimmed = line.trim();
      const pair = splitResponse(trimmed);
      if (pair) {
        return "<li><span class=\"inv\">" + esc(pair.inv) + "</span> <span class=\"resp\">" + esc(pair.resp) + "</span></li>";
      }
      if (/^(V\.|R\.)/i.test(trimmed)) return "<li class=\"vr\">" + esc(trimmed) + "</li>";
      if (/^Let us pray/i.test(trimmed) || trimmed.length > 160) return "<li class=\"collect\">" + esc(trimmed) + "</li>";
      return "<li><span class=\"inv\">" + esc(trimmed) + "</span></li>";
    }).join("");
    return "<ul class=\"litany\">" + items + "</ul>";
  }
  function renderProse(paragraphs, extraClass) {
    return paragraphs.map(function (p) {
      return "<p class=\"" + (extraClass || "") + "\">" + rich(p) + "</p>";
    }).join("");
  }

  function mysterySet(date) {
    const sets = {
      joyful: ["The Joyful Mysteries", [
        ["The Annunciation", "Luke 1:26–38"],
        ["The Visitation", "Luke 1:39–56"],
        ["The Nativity", "Luke 2:1–20"],
        ["The Presentation", "Luke 2:22–38"],
        ["The Finding in the Temple", "Luke 2:41–52"],
      ]],
      sorrowful: ["The Sorrowful Mysteries", [
        ["The Agony in the Garden", "Matthew 26:36–46"],
        ["The Scourging at the Pillar", "Matthew 27:26"],
        ["The Crowning with Thorns", "Matthew 27:27–31"],
        ["The Carrying of the Cross", "John 19:17"],
        ["The Crucifixion", "Luke 23:33–46"],
      ]],
      glorious: ["The Glorious Mysteries", [
        ["The Resurrection", "Matthew 28:1–10"],
        ["The Ascension", "Acts 1:6–11"],
        ["The Descent of the Holy Spirit", "Acts 2:1–4"],
        ["The Assumption", "Revelation 12:1"],
        ["The Coronation of Mary", "Revelation 12:1"],
      ]],
      luminous: ["The Luminous Mysteries", [
        ["The Baptism in the Jordan", "Matthew 3:13–17"],
        ["The Wedding at Cana", "John 2:1–11"],
        ["The Proclamation of the Kingdom", "Mark 1:14–15"],
        ["The Transfiguration", "Luke 9:28–36"],
        ["The Institution of the Eucharist", "Matthew 26:26–28"],
      ]],
    };
    const dow = date.getDay();
    const key = (dow === 1 || dow === 6) ? "joyful" : (dow === 2 || dow === 5) ? "sorrowful" : dow === 4 ? "luminous" : "glorious";
    return sets[key];
  }
  function renderRosary(date) {
    const set = mysterySet(date);
    const weekday = date.toLocaleDateString(undefined, { weekday: "long" });
    const items = set[1].map(function (m, i) {
      return "<li><strong>" + (i + 1) + ". " + esc(m[0]) + "</strong> <span>" + esc(m[1]) + "</span></li>";
    }).join("");
    const prayers = [
      ["The Sign of the Cross", "In the name of the Father, and of the Son, and of the Holy Spirit. Amen."],
      ["The Apostles’ Creed", "I believe in God, the Father almighty, Creator of heaven and earth, and in Jesus Christ, His only Son, our Lord, who was conceived by the Holy Spirit, born of the Virgin Mary, suffered under Pontius Pilate, was crucified, died and was buried; He descended into hell; on the third day He rose again from the dead; He ascended into heaven, and is seated at the right hand of God the Father almighty; from there He will come to judge the living and the dead. I believe in the Holy Spirit, the holy catholic Church, the communion of saints, the forgiveness of sins, the resurrection of the body, and life everlasting. Amen."],
      ["Our Father", "Our Father, who art in heaven, hallowed be Thy name; Thy kingdom come; Thy will be done on earth as it is in heaven. Give us this day our daily bread; and forgive us our trespasses, as we forgive those who trespass against us; and lead us not into temptation, but deliver us from evil. Amen."],
      ["Hail Mary", "Hail Mary, full of grace, the Lord is with thee; blessed art thou among women, and blessed is the fruit of thy womb, Jesus. Holy Mary, Mother of God, pray for us sinners, now and at the hour of our death. Amen."],
      ["Glory Be", "Glory be to the Father, and to the Son, and to the Holy Ghost. As it was in the beginning, is now, and ever shall be, world without end. Amen."],
      ["The Fatima prayer", "O my Jesus, forgive us our sins, save us from the fires of hell; lead all souls to heaven, especially those most in need of Thy mercy."],
      ["Hail, Holy Queen", "Hail, holy Queen, Mother of mercy, our life, our sweetness, and our hope. To thee do we cry, poor banished children of Eve. To thee do we send up our sighs, mourning and weeping in this valley of tears. Turn then, most gracious advocate, thine eyes of mercy toward us, and after this our exile show unto us the blessed fruit of thy womb, Jesus. O clement, O loving, O sweet Virgin Mary."],
    ];
    const blocks = prayers.map(function (p) {
      return "<h4>" + esc(p[0]) + "</h4><p>" + esc(p[1]) + "</p>";
    }).join("");
    return "<section class=\"prayer\" id=\"prayer-rosary\">" +
      "<h3>The Holy Rosary</h3>" +
      "<p class=\"intention\">Five decades, for a knowledge of Mary. " + esc(weekday) + ": " + esc(set[0]) + ".</p>" +
      "<ol class=\"mysteries\">" + items + "</ol>" +
      "<p class=\"how\">On the crucifix, the Sign of the Cross and the Creed. Then one Our Father, three Hail Marys — for faith, hope, and charity — and a Glory Be. For each mystery: one Our Father, ten Hail Marys, a Glory Be, and the Fatima prayer. Close with the Hail Holy Queen and the collect.</p>" +
      "<div class=\"rosary-block\">" + blocks + "</div>" +
      "<h4>Let us pray</h4>" +
      "<p>O God, whose only-begotten Son, by His life, death, and resurrection, has purchased for us the rewards of eternal life: grant, we beseech Thee, that, meditating upon these mysteries of the most holy Rosary of the Blessed Virgin Mary, we may imitate what they contain and obtain what they promise, through the same Christ our Lord. Amen.</p>" +
      "<p>V. Pray for us, O holy Mother of God.<br>R. That we may be made worthy of the promises of Christ.</p>" +
      "</section>";
  }

  function renderPrayer(key, latin) {
    if (key === "rosary") return "";
    const prayer = DATA.prayers[key];
    if (!prayer) return "";
    const title = prayer.title;
    let body = "";
    if ((key === "veni" || key === "ave") && latin) {
      body = renderStanzas(LATIN[key].stanzas);
      return section(key, LATIN[key].title, body, true);
    }
    if (prayer.kind === "stanzas" || key === "oJesus") {
      const lines = prayer.kind === "stanzas" ? prayer.body : [prayer.body.join("\n")];
      body = renderStanzas(lines);
    } else if (prayer.kind === "lines") {
      body = renderLitany(prayer);
    } else if (key === "magnificat") {
      body = renderProse(prayer.body, "canticle");
    } else if (key === "glory") {
      body = "<p class=\"stanza\">" + prayer.body.map(esc).join("<br>") + "</p>";
    } else {
      body = renderProse(prayer.body);
    }
    return section(key, title, body, false);
  }
  function section(key, title, body, latin) {
    return "<section class=\"prayer\" id=\"prayer-" + key + "\">" +
      "<h3>" + esc(title) + (latin ? "<span class=\"badge\">Latin</span>" : "") + "</h3>" +
      body + "</section>";
  }

  function renderParts(parts) {
    return parts.map(function (part) {
      if (part.t === "h") return "<h3>" + esc(part.x) + "</h3>";
      return splitProse(part.x).map(function (p) { return "<p>" + rich(p) + "</p>"; }).join("");
    }).join("");
  }

  function markButton(start, n) {
    if (!start) return "";
    const dayDate = n === 34 ? addDays(start, 33) : addDays(start, n - 1);
    if (dayDate > today()) return "";
    const on = isPrayed(start, n);
    return "<button type=\"button\" class=\"mark noprint\" data-action=\"prayed\" data-day=\"" + n + "\" aria-pressed=\"" + (on ? "true" : "false") + "\">" +
      (on ? "Prayed" : "Mark this day as prayed") + "</button>";
  }

  function renderDay(n) {
    const day = DATA.days[n - 1];
    const phase = phaseOf(n);
    const start = getStart();
    const dayDate = start ? addDays(start, n - 1) : null;
    const firstOfPhase = n === 1 || n === 13 || n === 20 || n === 27;
    const intro = firstOfPhase && phase.intro && phase.intro.length
      ? "<blockquote class=\"period\">" + phase.intro.map(function (p) { return "<p>" + rich(p) + "</p>"; }).join("") + "</blockquote>"
      : "";
    const when = dayDate ? "<p class=\"when\">" + esc(formatLong(dayDate)) + "</p>" : "";
    const src = sourceOf(day.ref);
    const parts = day.parts.length && day.parts[0].t === "h" && day.parts[0].x === day.ref
      ? day.parts.slice(1) : day.parts;
    const latin = latinBox.checked;
    const toc = ["<a href=\"#reading\">Reading</a>"].concat(day.prayers.map(function (key) {
      return "<a href=\"#prayer-" + key + "\">" + esc(SHORT[key] || key) + "</a>";
    })).join("");
    const prayers = day.prayers.map(function (key) { return renderPrayer(key, latin); }).join("");
    const rosary = day.prayers.indexOf("rosary") !== -1 ? renderRosary(dayDate || today()) : "";
    return "<article class=\"sheet\">" + banner({ type: "day", n: n }) +
      "<p class=\"day-no\"><span>Day</span>" + n + "</p>" +
      "<h2 class=\"phase-name\">" + esc(phase.name) + "</h2>" +
      when +
      "<p class=\"intention\">" + esc(INTENTION[phase.key] || "") + "</p>" +
      intro +
      "<nav class=\"toc noprint\" aria-label=\"On this day\">" + toc + "</nav>" +
      "<section class=\"reading\" id=\"reading\">" +
      "<p class=\"kicker\">Reading</p>" +
      "<h3 class=\"cite\">" + esc(day.ref) + "</h3>" +
      (src ? "<p class=\"source\">" + esc(src) + "</p>" : "") +
      renderParts(parts) +
      "</section>" +
      "<p class=\"rule\" aria-hidden=\"true\">✦</p>" +
      "<p class=\"kicker\">Prayers</p>" +
      prayers + rosary +
      markButton(start, n) +
      "</article>";
  }

  function nameSlot(name) {
    const trimmed = (name || "").trim();
    if (trimmed) return "<strong class=\"signed\">" + esc(trimmed) + "</strong>";
    return "<span class=\"blank\" aria-label=\"your name\"></span>";
  }
  function fillName(text, name) {
    const token = "[<em>Name</em>]";
    const parts = text.split(token);
    if (parts.length === 1) {
      const motto = /^<em>.*<\/em>$/.test(text);
      return "<p class=\"" + (motto ? "motto" : "") + "\">" + rich(text) + "</p>";
    }
    return "<p>" + parts.map(rich).join("<span id=\"name-slot\">" + nameSlot(name) + "</span>") + "</p>";
  }
  function renderConsecration(renewal) {
    const start = getStart();
    const end = start ? addDays(start, 33) : null;
    const feast = end ? feastOn(end) : null;
    const name = load(KEY_NAME, "");
    const when = end
      ? "<p class=\"when\">" + esc(formatLong(end)) + (feast ? " · " + esc(feast.name) : "") + "</p>"
      : "";
    const note = renewal
      ? "<p class=\"banner\">This consecration was made on " + esc(formatLong(end)) + ". It is renewed at least once a year, on the same day.</p>"
      : "";
    const ahead = start && end > today()
      ? "<p class=\"banner noprint\">This act is for " + esc(formatLong(end)) + ", after the thirty-three days.</p>"
      : "";
    const paras = DATA.consecration.prayer.map(function (p) { return fillName(p, name); }).join("");
    return "<article class=\"sheet\">" + note + ahead + banner({ type: "consecration" }) +
      "<p class=\"kicker\">After the thirty-three days</p>" +
      "<h2>Consecration to Jesus through Mary</h2>" +
      when +
      "<div class=\"callout\">" +
      "<p>Go to confession, and if you can, to Holy Communion, intending to give yourself to Jesus Christ through Mary. After Communion, recite the act below. Write it out and sign it the same day, if you are able.</p>" +
      "<p>Offer some small tribute — a fast, an alms, a candle, even a pin given with a good heart. Renew the consecration at least once a year, on this same day.</p>" +
      "</div>" +
      "<label class=\"signer noprint\">Your name, written into the act" +
      "<input type=\"text\" id=\"signer\" autocomplete=\"name\" value=\"" + esc(name) + "\" placeholder=\"Name\">" +
      "</label>" +
      "<div class=\"act\" id=\"act\">" +
      "<h3>" + esc(DATA.consecration.title) + "</h3>" +
      paras +
      "</div>" +
      "<button type=\"button\" class=\"noprint\" data-action=\"print\">Print to sign</button>" +
      markButton(start, 34) +
      "</article>";
  }

  function buildExplanation() {
    const now = today();
    const upcoming = DATA.feasts.map(function (f) {
      return { feast: f, date: nextOccurrence(f.month, f.day, now) };
    }).sort(function (a, b) { return a.date - b.date; }).slice(0, 5);
    const chips = upcoming.map(function (u) {
      return "<button type=\"button\" data-feast=\"" + u.feast.month + "-" + u.feast.day + "\">Consecrate " +
        esc(formatDay(u.date)) + " — " + esc(u.feast.name) + "</button>";
    }).join("");
    const cards = DATA.phases.map(function (phase) {
      const range = phase.days.match(/(\d+)\D+(\d+)/);
      const from = Number(range[1]);
      const to = Number(range[2]);
      const names = phase.prayers.map(function (k) { return SHORT[k] || k; }).join(" · ");
      const list = DATA.days.filter(function (d) { return d.n >= from && d.n <= to; }).map(function (d) {
        return "<li><a href=\"#/day/" + d.n + "\" data-action=\"close-settings\">Day " + d.n + "</a> — " + esc(d.ref) + "</li>";
      }).join("");
      const blurb = phase.intro && phase.intro[0] ? "<p>" + rich(phase.intro[0]) + "</p>" : "";
      return "<article class=\"phase\">" +
        "<p class=\"kicker\">" + esc(phase.days) + "</p>" +
        "<h3>" + esc(phase.name) + "</h3>" +
        blurb +
        "<p class=\"prayer-names\">" + esc(names) + "</p>" +
        "<details><summary>Readings in this period</summary><ol class=\"daylist\">" + list + "</ol></details>" +
        "</article>";
    }).join("");
    explanation.innerHTML =
      "<p class=\"kicker\">The preparation</p>" +
      "<h3>Thirty-three days, then the act</h3>" +
      "<p class=\"guide-lead\">St. Louis asks for twelve days to empty oneself of the spirit of the world, then three weeks: to know oneself, to know Mary, and to know Jesus Christ. On the day after the thirty-third, the consecration is made — best of all on a feast of Our Lady. He preferred the Annunciation.</p>" +
      "<p class=\"kicker\">Coming feasts</p>" +
      "<div class=\"feast-row\">" + chips + "</div>" +
      "<p class=\"hint\">Choosing a feast sets the consecration day. Preparation begins 33 days before. If 25 March falls in Holy Week, the Annunciation is transferred: use that date as your end date.</p>" +
      "<div class=\"phases\">" + cards + "</div>";
  }

  function renderWelcome() {
    return "<article class=\"sheet\">" + banner({ type: "welcome" }) +
      "<p class=\"kicker\">Begin here</p>" +
      "<h2>Thirty-three days with Mary</h2>" +
      "<p class=\"guide-lead\">St. Louis de Montfort’s preparation: Scripture, <em>The Imitation of Christ</em>, and his own <em>True Devotion</em>, with the hymns and litanies of each week. The page will open to the right day each time you return.</p>" +
      "<button type=\"button\" class=\"primary noprint\" data-action=\"settings\">Choose your dates</button>" +
      "</article>";
  }

  let lastHash = null;
  function render(opts) {
    opts = opts || {};
    const view = activeView();
    const hash = location.hash;
    const hashChanged = hash !== lastHash;
    lastHash = hash;
    if (view.type === "day") main.innerHTML = renderDay(view.n);
    else if (view.type === "consecration") main.innerHTML = renderConsecration(!!view.renewal);
    else main.innerHTML = renderWelcome();
    updateChrome(view);
    if (hashChanged && opts.focus) {
      window.scrollTo(0, 0);
      main.focus();
    }
  }

  function buildSelects() {
    feastSelect.innerHTML = "<option value=\"\">Choose a feast…</option>" + DATA.feasts.map(function (f) {
      const preferred = f.name === "The Annunciation" ? " (preferred)" : "";
      return "<option value=\"" + f.month + "-" + f.day + "\">" + f.day + " " + MONTHS[f.month - 1] + " — " + esc(f.name) + preferred + "</option>";
    }).join("");

    let jump = "<option value=\"welcome\">Introduction</option>";
    DATA.phases.forEach(function (phase) {
      const range = phase.days.match(/(\d+)\D+(\d+)/);
      const from = Number(range[1]);
      const to = Number(range[2]);
      jump += "<optgroup label=\"" + esc(phase.name) + "\">";
      for (let n = from; n <= to; n++) {
        const day = DATA.days[n - 1];
        jump += "<option value=\"" + n + "\">Day " + n + " — " + esc(day.ref) + "</option>";
      }
      jump += "</optgroup>";
    });
    jump += "<option value=\"34\">Consecration day — the Act</option>";
    jumpSelect.innerHTML = jump;
  }

  function applySize(size) {
    if (size !== "sm" && size !== "md" && size !== "lg") size = "md";
    document.body.classList.remove("size-sm", "size-md", "size-lg");
    document.body.classList.add("size-" + size);
    Array.prototype.forEach.call(document.querySelectorAll(".size button"), function (b) {
      b.setAttribute("aria-pressed", b.getAttribute("data-size") === size ? "true" : "false");
    });
    save(KEY_SIZE, size);
  }

  buildSelects();
  latinBox.checked = load(KEY_LATIN, "") === "1";
  applySize(load(KEY_SIZE, "md"));
  syncInputs();
  buildExplanation();
  render();
  if (!getStart()) openSettings();

  $("settings-btn").addEventListener("click", openSettings);
  $("close-settings").addEventListener("click", closeSettings);
  settingsDialog.addEventListener("click", function (e) {
    if (e.target === settingsDialog) closeSettings();
  });

  startInput.addEventListener("change", function () {
    const d = parseISO(startInput.value);
    if (!d) { remove(KEY_START); syncInputs(); go("#/welcome"); return; }
    save(KEY_START, iso(d));
    syncInputs();
    closeSettings();
    go("#/today");
  });
  endInput.addEventListener("change", function () {
    const d = parseISO(endInput.value);
    if (!d) { remove(KEY_START); syncInputs(); go("#/welcome"); return; }
    save(KEY_START, iso(addDays(d, -33)));
    syncInputs();
    closeSettings();
    go("#/today");
  });
  feastSelect.addEventListener("change", function () {
    if (!feastSelect.value) return;
    const parts = feastSelect.value.split("-");
    const end = nextOccurrence(Number(parts[0]), Number(parts[1]), today());
    setStart(addDays(end, -33));
  });
  $("begin-today").addEventListener("click", function () {
    setStart(today());
  });
  $("clear-dates").addEventListener("click", function () {
    remove(KEY_START);
    syncInputs();
    go("#/welcome");
  });
  latinBox.addEventListener("change", function () {
    save(KEY_LATIN, latinBox.checked ? "1" : "0");
    render();
  });
  Array.prototype.forEach.call(document.querySelectorAll(".size button"), function (b) {
    b.addEventListener("click", function () { applySize(b.getAttribute("data-size")); });
  });
  $("prev").addEventListener("click", function () { step(-1); });
  $("next").addEventListener("click", function () { step(1); });
  $("today-btn").addEventListener("click", function () { go("#/today"); });
  jumpSelect.addEventListener("change", function () {
    const v = jumpSelect.value;
    if (v === "welcome") go("#/welcome");
    else if (v === "34") go("#/consecration");
    else go("#/day/" + v);
  });

  function step(dir) {
    const view = activeView();
    const i = view.type === "welcome" ? 0 : view.type === "consecration" ? 34 : view.n;
    const n = i + dir;
    if (n <= 0) go("#/welcome");
    else if (n >= 34) go("#/consecration");
    else go("#/day/" + n);
  }

  function handleAction(e) {
    const btn = e.target.closest("[data-action], [data-feast]");
    if (!btn) return;
    if (btn.dataset.feast) {
      const parts = btn.dataset.feast.split("-");
      const end = nextOccurrence(Number(parts[0]), Number(parts[1]), today());
      setStart(addDays(end, -33));
      return;
    }
    const action = btn.dataset.action;
    if (action === "settings") { openSettings(); return; }
    if (action === "close-settings") { closeSettings(); return; }
    if (action === "print") { window.print(); return; }
    if (action === "prayed") {
      const start = getStart();
      if (!start) return;
      const day = Number(btn.dataset.day);
      togglePrayed(start, day);
      const on = isPrayed(start, day);
      btn.setAttribute("aria-pressed", on ? "true" : "false");
      btn.textContent = on ? "Prayed" : "Mark this day as prayed";
      updateChrome(activeView());
    }
  }
  main.addEventListener("click", handleAction);
  settingsDialog.addEventListener("click", handleAction);
  main.addEventListener("input", function (e) {
    if (e.target.id !== "signer") return;
    const value = e.target.value;
    save(KEY_NAME, value);
    const slot = document.getElementById("name-slot");
    if (slot) slot.innerHTML = nameSlot(value);
  });

  document.addEventListener("keydown", function (e) {
    if (settingsDialog.open || e.altKey || e.ctrlKey || e.metaKey) return;
    const tag = e.target.tagName;
    if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") return;
    if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); }
    if (e.key === "ArrowRight") { e.preventDefault(); step(1); }
  });
  document.addEventListener("visibilitychange", function () {
    if (!document.hidden) render();
  });
  window.addEventListener("hashchange", function () { render({ focus: true }); });

  render();
})();
