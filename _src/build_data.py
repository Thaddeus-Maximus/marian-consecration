# Build data.js from the public-domain text of "True Devotion to Mary"
# (Faber translation, 1863) with the 1958 33-day preparation, as published at
# ecatholic2000.com. Run: python _src/build_data.py
import re, html, json, os

SRC = os.path.join(os.path.dirname(__file__), 'ecatholic.html')
OUT = os.path.join(os.path.dirname(__file__), '..', 'data.js')

raw = open(SRC, encoding='utf-8', errors='replace').read()

TAG_RE = re.compile(r'<[^>]+>')


def inline(s):
    """Clean a snippet of HTML into the small markup subset we render."""
    s = re.sub(r'<br\s*/?>', '\x01', s, flags=re.I)
    s = re.sub(r'<(em|i)\b[^>]*>', '\x02', s, flags=re.I)
    s = re.sub(r'</(em|i)\s*>', '\x03', s, flags=re.I)
    s = re.sub(r'<(strong|b)\b[^>]*>', '\x04', s, flags=re.I)
    s = re.sub(r'</(strong|b)\s*>', '\x05', s, flags=re.I)
    s = TAG_RE.sub('', s)
    s = html.unescape(s)
    s = s.replace('\u00ad', '')
    s = re.sub(r'[ \t\r\n]+', ' ', s)
    s = (s.replace('\x02', '<em>').replace('\x03', '</em>')
          .replace('\x04', '<strong>').replace('\x05', '</strong>')
          .replace('\x01', '<br>'))
    s = re.sub(r'\s*<br>\s*', '<br>', s)
    s = re.sub(r'<em>\s*</em>', '', s)
    s = re.sub(r'<strong>\s*</strong>', '', s)
    return s.strip()


def plain(s):
    return html.unescape(TAG_RE.sub('', s)).replace('\xa0', ' ').strip()


def paras(fragment):
    out = []
    for m in re.finditer(r'<p\b[^>]*>(.*?)</p>', fragment, re.S | re.I):
        t = inline(m.group(1))
        if t:
            out.append(t)
    return out


# ---------------------------------------------------------------- day blocks
sm = re.search(r'<h1>\s*33-Day Preparation.*?</h1>', raw, re.I | re.S)
start = sm.end()
end = raw.find('How to Make Your Consecration')
sec = raw[start:end]
chunks = re.split(r'<h3>\s*Day\s*(\d+)\s*</h3>', sec, flags=re.I)

PRAYER_LINKS = {
    'veni_creator_spiritus': 'veni',
    'ave_maris_stella': 'ave',
    'magnificat': 'magnificat',
    'glory_be': 'glory',
    'litany_of_the_holy_Ghost': 'litanySpirit',
    'litany_of_the_blessed_virgin_Mary': 'litanyLoreto',
    'litany_of_the_holy_name_of_Jesus': 'litanyName',
    'montfort_prayer_to_Mary': 'prayerMary',
    'montfort_prayer_to_Jesus': 'prayerJesus',
    'o_Jesus_living_in_Mary': 'oJesus',
    'pray_the_rosary': 'rosary',
}


def phase_for(n):
    if n <= 12:
        return 'world'
    if n <= 19:
        return 'self'
    if n <= 26:
        return 'mary'
    return 'jesus'


days = []
for i in range(1, len(chunks), 2):
    n = int(chunks[i])
    body = chunks[i + 1]
    body = re.split(r'<h2\b', body, maxsplit=1)[0]

    # reading reference (the citation sits in <em> after "Today's Reading")
    ref = ''
    m = re.search(r'<p\b[^>]*>(.*?)</p>', body, re.S | re.I)
    if m:
        first = m.group(1)
        ems = [inline(x) for x in re.findall(r'<em>(.*?)</em>', first, re.S | re.I)]
        ems = [e for e in ems if e and 'Today' not in e and 'Reading' not in e]
        if ems:
            ref = ems[-1]
        body = body[m.end():]

    # split reading content from the prayer list
    prayer_split = re.split(r'<p\b[^>]*>\s*<strong>\s*Prayers\s*</strong>\s*</p>',
                            body, maxsplit=1, flags=re.I)
    content = prayer_split[0]
    prayer_html = prayer_split[1] if len(prayer_split) > 1 else ''

    keys = []
    for frag in re.findall(r'<a\s+HREF="#([^"]+)"', prayer_html, re.I):
        key = PRAYER_LINKS.get(frag)
        if key and key not in keys:
            keys.append(key)

    parts = []
    for p in paras(content):
        only_em = re.fullmatch(r'<em>(.*?)</em>', p, re.S)
        if only_em:
            parts.append({'t': 'h', 'x': only_em.group(1).strip()})
        else:
            parts.append({'t': 'p', 'x': p})

    days.append({
        'n': n,
        'phase': phase_for(n),
        'ref': ref,
        'parts': parts,
        'prayers': keys,
    })

# ---------------------------------------------------------------- weeks intros
def week_intro(heading):
    i = raw.find(heading)
    if i < 0:
        return []
    j = raw.find('<h3', i)
    return paras(raw[i:j])


phases = [
    {
        'key': 'world',
        'name': 'The Spirit of the World',
        'days': 'Days 1\u201312',
        'prayers': ['veni', 'ave', 'magnificat', 'glory'],
    },
    {
        'key': 'self',
        'name': 'Knowledge of Self',
        'days': 'Days 13\u201319',
        'prayers': ['litanySpirit', 'litanyLoreto', 'ave'],
    },
    {
        'key': 'mary',
        'name': 'Knowledge of the Blessed Virgin',
        'days': 'Days 20\u201326',
        'prayers': ['litanySpirit', 'litanyLoreto', 'ave', 'prayerMary', 'rosary'],
    },
    {
        'key': 'jesus',
        'name': 'Knowledge of Jesus Christ',
        'days': 'Days 27\u201333',
        'prayers': ['litanySpirit', 'ave', 'litanyName', 'prayerJesus', 'oJesus'],
    },
]

for phase in phases:
    if phase['key'] == 'world':
        phase['intro'] = week_intro('Initial 12-Day Preparation')
    elif phase['key'] == 'self':
        phase['intro'] = week_intro('Week One')
    elif phase['key'] == 'mary':
        phase['intro'] = week_intro('Week Two')
    else:
        phase['intro'] = week_intro('Week Three')

# ---------------------------------------------------------------- prayers
pstart = raw.find('<h1>')
pstart = raw.find('Prayers', raw.find('</h1>', raw.find('Consecration of Ourselves')) )
# locate the prayer section precisely
pm = re.search(r'<h1>\s*Prayers\s*</h1>', raw, re.I)
pend = raw.find('<h1', pm.end())
psec = raw[pm.end():pend]
sections = re.split(r'<h2>(.*?)</h2>', psec, flags=re.S | re.I)

prayers = {}


def clean_title(s):
    s = plain(s)
    return re.sub(r'\s+', ' ', s).strip()


TITLES = {
    'Veni Creator Spiritus': ('veni', 'Come, Holy Spirit', 'hymn'),
    'Ave Maris Stella': ('ave', 'Hail, Star of the Sea', 'hymn'),
    'Magnificat': ('magnificat', 'The Canticle of Mary', 'prose'),
    'Glory Be': ('glory', 'Glory Be to the Father', 'prose'),
    'Pray the Rosary': ('rosary', 'How to pray the Rosary', 'prose'),
    'Litany of the Holy Ghost': ('litanySpirit', 'Litany of the Holy Spirit', 'lines'),
    'Litany of the Blessed Virgin Mary (Litany of Loreto)': ('litanyLoreto', 'Litany of Loreto', 'lines'),
    'Litany of the Holy Name of Jesus': ('litanyName', 'Litany of the Holy Name of Jesus', 'lines'),
    'St. Louis De Montfort\u2019s Prayer to Mary': ('prayerMary', 'St. Louis de Montfort\u2019s Prayer to Mary', 'prose'),
    'St. Louis De Montfort\u2019s Prayer to Jesus': ('prayerJesus', 'St. Louis de Montfort\u2019s Prayer to Jesus', 'prose'),
    'O Jesus Living in Mary': ('oJesus', 'O Jesus Living in Mary', 'lines'),
}

for i in range(1, len(sections), 2):
    title = clean_title(sections[i])
    body = sections[i + 1] if i + 1 < len(sections) else ''
    ps = paras(body)
    info = TITLES.get(title)
    if not info:
        print('unmapped prayer heading:', title)
        continue
    key, display, kind = info
    if kind == 'hymn':
        stanzas = []
        for k in range(0, len(ps), 4):
            group = ps[k:k + 4]
            if group:
                stanzas.append('\n'.join(group))
        prayers[key] = {'title': display, 'kind': 'stanzas', 'body': stanzas}
    elif kind == 'lines':
        prayers[key] = {'title': display, 'kind': 'lines', 'body': ps}
    else:
        prayers[key] = {'title': display, 'kind': 'prose', 'body': ps}

# ---------------------------------------------------------------- consecration day
am = re.search(r'<h1>\s*How to Make Your Consecration\s*</h1>', raw, re.I)
bm = re.search(r'<h1>\s*Consecration of Ourselves.*?</h1>', raw, re.I | re.S)
how = paras(raw[am.end():bm.start()])
consec = paras(raw[bm.end():pm.start()])
# The feast-day list follows the two paragraphs of instruction.
how = how[:2]

# ---------------------------------------------------------------- feast days
feasts = [
    {'month': 1, 'day': 1, 'name': 'Mary, Mother of God'},
    {'month': 1, 'day': 8, 'name': 'Our Lady of Prompt Succor'},
    {'month': 2, 'day': 2, 'name': 'Purification of the Virgin'},
    {'month': 2, 'day': 11, 'name': 'Our Lady of Lourdes'},
    {'month': 3, 'day': 25, 'name': 'The Annunciation'},
    {'month': 4, 'day': 26, 'name': 'Our Lady of Good Counsel'},
    {'month': 5, 'day': 13, 'name': 'Our Lady of Fatima'},
    {'month': 5, 'day': 31, 'name': 'The Visitation'},
    {'month': 6, 'day': 27, 'name': 'Our Lady of Perpetual Help'},
    {'month': 7, 'day': 16, 'name': 'Our Lady of Mount Carmel'},
    {'month': 8, 'day': 15, 'name': 'The Assumption'},
    {'month': 8, 'day': 22, 'name': 'The Queenship of Mary'},
    {'month': 9, 'day': 8, 'name': 'Nativity of the Blessed Virgin'},
    {'month': 9, 'day': 12, 'name': 'The Holy Name of Mary'},
    {'month': 9, 'day': 15, 'name': 'Our Lady of Sorrows'},
    {'month': 10, 'day': 7, 'name': 'Our Lady of the Rosary'},
    {'month': 11, 'day': 21, 'name': 'The Presentation of Mary'},
    {'month': 12, 'day': 8, 'name': 'The Immaculate Conception'},
    {'month': 12, 'day': 12, 'name': 'Our Lady of Guadalupe'},
]

data = {
    'phases': phases,
    'days': days,
    'prayers': prayers,
    'consecration': {
        'title': 'Consecration of Ourselves to Jesus Christ, the Incarnate Wisdom, by the Hands of Mary',
        'how': how,
        'prayer': consec,
    },
    'feasts': feasts,
    'rosary': prayers.get('rosary', {}).get('body', []),
}

# Clear transcription errors in the source page (checked against Faber).
FIXES = (
    ('sails, slugs', 'snails, slugs'),
    ('her modalities', 'her sodalities'),
    ('Omerciful', 'O merciful'),
    ('From mall sin', 'From all sin'),
    ('At the End of three weeks', 'At the end of three weeks'),
    ('ourselves\u2019?', 'ourselves?'),
    ("ourselves'?", 'ourselves?'),
    ('anything Lord, what is man', 'anything. Lord, what is man'),
    ('for Mary We should', 'for Mary. We should'),
    ('in Thy sight ,', 'in Thy sight,'),
)


def fix_text(s):
    for a, b in FIXES:
        s = s.replace(a, b)
    return s


def walk(obj):
    if isinstance(obj, str):
        return fix_text(obj)
    if isinstance(obj, list):
        return [walk(x) for x in obj]
    if isinstance(obj, dict):
        return {k: walk(v) for k, v in obj.items()}
    return obj


data = walk(data)

for d in data['days']:
    # The source heading repeats Day 6's citation; the text is Book 1, Chapter 13.
    if d['n'] == 8 and 'Resisting Temptations' in json.dumps(d['parts']):
        d['ref'] = 'Imitation of Christ: Book 1, Chapter 13'

assert len(days) == 33, len(days)
for d in days:
    assert d['prayers'], d['n']
    assert d['ref'], d['n']
    assert d['parts'], d['n']

with open(OUT, 'w', encoding='utf-8') as f:
    f.write('/* Public-domain texts: True Devotion to Mary (Faber, 1863),\n'
            '   The Imitation of Christ, and the Douay\u2013Rheims Bible.\n'
            '   Generated from _src/ecatholic.html by _src/build_data.py. */\n')
    f.write('window.CONSECRATION_DATA = ')
    blob = json.dumps(data, ensure_ascii=False, indent=1).replace('</', '<\\/')
    f.write(blob)
    f.write(';\n')

print('days:', len(days))
print('prayers:', list(prayers))
print('size:', os.path.getsize(OUT))
for d in days:
    print(d['n'], d['ref'][:64], '|', len(d['parts']), 'parts |', ','.join(d['prayers']))
