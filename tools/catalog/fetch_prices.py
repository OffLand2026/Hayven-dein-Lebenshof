"""Holt Preise aus deutschen Filialen von Open Prices (Open Food Facts, ODbL) nach tools/catalog/cache."""
import json, time, urllib.request, re
import os
OUT = os.path.join(os.path.dirname(__file__), 'cache'); os.makedirs(OUT, exist_ok=True)
def page(u):
    for t in range(4):
        try:
            with urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'Hayven-catalog/1.0 (GitHub Actions)'}), timeout=40) as r: return json.load(r)
        except Exception: time.sleep(2 + t * 3)
L = []
pg = 1
while True:
    d = page(f"https://prices.openfoodfacts.org/api/v1/locations?size=100&page={pg}")
    if not d: break
    L += d['items']
    if pg >= (d.get('pages') or 1): break
    pg += 1; time.sleep(.3)
CH=['aldi','lidl','rewe','edeka','penny','kaufland','netto','dm','rossmann','norma','alnatura','denns','globus']
def chain(n):
    n=(n or '').lower()
    for k in CH:
        if re.search(r'\b'+k+r'\b',n): return k
de=[(l,chain(l.get('osm_name'))) for l in L if (l.get('osm_address_country') or '') in ('Deutschland','Germany') and (l.get('price_count') or 0)>0]
de=[(l,c) for l,c in de if c]
out=[]
def get(u):
    for t in range(4):
        try:
            with urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'Hayven-catalog/1.0 (GitHub Actions)'}), timeout=40) as r: return json.load(r)
        except Exception: time.sleep(2+t*3)
for i,(l,c) in enumerate(de):
    pg=1
    while True:
        d=get(f"https://prices.openfoodfacts.org/api/v1/prices?location_id={l['id']}&size=100&page={pg}")
        if not d: break
        for p in d['items']:
            pr=p.get('product') or {}
            out.append({'chain':c,'loc':l['id'],'price':p.get('price'),'per':p.get('price_per'),'disc':p.get('price_is_discounted'),'date':p.get('date'),'code':p.get('product_code'),
              'name':pr.get('product_name') or p.get('product_name'),'brands':pr.get('brands'),'qty':pr.get('quantity'),'pq':pr.get('product_quantity'),'pqu':pr.get('product_quantity_unit'),
              'labels':pr.get('labels_tags') or [],'cats':pr.get('categories_tags') or [],'cat_tag':p.get('category_tag'),'img':pr.get('image_url')})
        if pg>=(d.get('pages') or 1): break
        pg+=1; time.sleep(.25)
    time.sleep(.25)
    if i%100==0: print(i,len(out),flush=True)
json.dump(out,open(os.path.join(OUT,'prices_de.json'),'w'))
print('done',len(out))
