"""Baut docs/data/catalog.json aus den gesammelten Open-Prices-Daten.
catalog = { src, date, types: {k: [name, aisle, pack, packText, est, pantry, ingRe, vegOnly]},
            stores: { store: { k: [[brand, name, qty, price, "MM.JJJJ"], ...] } } }
"""
import json, re, statistics, sys
from collections import defaultdict
import os
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from ptypes import T
from overrides import O, EXCL

P = json.load(open(os.path.join(HERE, 'cache', 'prices_de.json')))
STORE = {'aldi': 'aldi', 'lidl': 'lidl', 'rewe': 'rewe', 'edeka': 'edeka', 'penny': 'penny', 'kaufland': 'kaufland', 'netto': 'netto', 'dm': 'dm', 'alnatura': 'bio', 'denns': 'bio'}
NONVEG = re.compile(r'fleisch|wurst|schinken|speck|hähnchen|huhn|rind|schwein|pute|fisch|thunfisch|lachs|garnele|gelatine|salami', re.I)
DAIRY = re.compile(r'milch(?!.*(hafer|soja|mandel|kokos|reis))|käse|joghurt(?!.*(soja|hafer|kokos))|sahne|butter(?!.*(erdnuss|kakao))|quark|ei(er)?\b', re.I)


def clean(s):
    return re.sub(r'\s+', ' ', (s or '').strip())


def grams(p):
    q = (p.get('qty') or '').lower().replace(',', '.')
    m = re.search(r'(\d+(?:\.\d+)?)\s*(kg|g|ml|l)\b', q)
    if not m: return None
    v = float(m.group(1)); return v * 1000 if m.group(2) in ('kg', 'l') else v


groups = defaultdict(list)  # (store, type, code) -> rows
info = {}
for p in P:
    st = STORE.get(p['chain'])
    if not st or not p.get('price') or not p.get('code') or not p.get('name'):
        continue
    if (p.get('date') or '') < '2024-01-01' or p.get('disc'):
        continue
    name = clean(p['name']); low = name.lower()
    if len(name) > 55 or re.search(r'€|kg ?=|\*\*|gtin|\d+[.,]\d\d\b', low):
        continue
    brand = clean((p.get('brands') or '').split(',')[0])
    if len(brand) > 22: brand = ''
    for k, t in T.items():
        if t[5]:
            continue
        pat, ex = O.get(k, (r'(?<![a-zäöüß])(?:' + t[7] + ')', t[8]))
        if not re.search(pat, low) or (ex and re.search(ex, low)) or re.search(EXCL, low) or re.search(EXCL, brand.lower()):
            continue
        if t[1] == 'Obst & Gemüse' and re.search(r'\d\s*(ml|l)\b', (p.get('qty') or '').lower()):
            continue
        if NONVEG.search(low):
            continue
        if not t[9] and DAIRY.search(low) and k not in ('pflanzendrink', 'sojajoghurt'):
            continue
        if t[2] > 30:
            g = grams(p)
            if g and not (t[2] * .35 <= g <= t[2] * 3.2):
                continue
        groups[(st, k, p['code'])].append(p)
        info[p['code']] = (brand, name, clean(p.get('qty')))
        break

cat = defaultdict(lambda: defaultdict(list))
for (st, k, code), rows in groups.items():
    rows.sort(key=lambda r: r['date'] or '')
    recent = rows[-3:]
    price = round(statistics.median(r['price'] for r in recent), 2)
    if price <= 0 or price > 30:
        continue
    d = recent[-1]['date'] or ''
    brand, name, qty = info[code]
    # Name ohne doppelte Marke vorne
    if brand and name.lower().startswith(brand.lower()):
        name = name[len(brand):].strip(' -–,')
    if T[k][1] == 'Obst & Gemüse' or not qty: qty = T[k][3]
    cat[st][k].append([brand, name or T[k][0], qty, price, d[5:7] + '.' + d[:4] if d else '', len(rows)])

out = {}
for st, ks in cat.items():
    out[st] = {}
    for k, L in ks.items():
        # günstigste zuerst, bei gleichem Preis die häufiger erfassten
        L.sort(key=lambda x: (x[3], -x[5]))
        seen, keep = set(), []
        for x in L:
            key = (x[0].lower(), x[1].lower())
            if key in seen:
                continue
            seen.add(key); keep.append(x[:5])
            if len(keep) == 4:
                break
        out[st][k] = keep

types = {k: [t[0], t[1], t[2], t[3], t[4], t[5], t[6], t[9]] for k, t in T.items()}
dates = [p['date'] for p in P if p.get('date')]
res = {'src': 'Open Prices (Open Food Facts), Daten unter ODbL', 'date': max(dates) if dates else '', 'types': types, 'stores': out}
json.dump(res, open(os.path.join(HERE, '..', '..', 'docs', 'data', 'catalog.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
for st in sorted(out):
    print(st, len(out[st]), 'von', sum(1 for t in T.values() if not t[5]), 'Produktarten')
