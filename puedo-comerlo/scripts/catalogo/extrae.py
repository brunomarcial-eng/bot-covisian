"""Extrae de la base de Open Food Facts (food.parquet) los productos vendidos en España que traen ingredientes.

Uso:  python3 -I scripts/catalogo/extrae.py RUTA/food.parquet SALIDA.jsonl
Requisitos: pip install duckdb. El parquet se descarga de
https://huggingface.co/datasets/openfoodfacts/product-database (food.parquet, ~8 GB, licencia ODbL).

La lista de ingredientes se elige como en src/capture/off.js (normalizeProduct): español, luego la del idioma
principal del producto y luego en/fr/it/pt/ca/de. Solo se guardan los campos que usa el motor.
"""
import json
import sys

import duckdb

SRC, OUT = sys.argv[1], sys.argv[2]
FALLBACK = ['en', 'fr', 'it', 'pt', 'ca', 'de']

con = duckdb.connect()
rows = con.execute(
    """
    select code, product_name, brands, quantity, lang, ingredients_text,
           allergens_tags, traces_tags, categories_tags, labels_tags, last_modified_t
    from read_parquet(?)
    where list_contains(countries_tags, 'en:spain')
      and len(list_filter(ingredients_text, lambda x: x.text is not null and length(trim(x.text)) > 0)) > 0
    """,
    [SRC],
).fetchall()


def clean(s):
    return ' '.join(str(s or '').split())


def by_lang(items):
    out = {}
    for it in items or []:
        t = clean(it.get('text') if isinstance(it, dict) else None)
        lang = it.get('lang') if isinstance(it, dict) else None
        if t and lang and lang not in out:
            out[lang] = t
    return out


n = 0
with open(OUT, 'w', encoding='utf-8') as o:
    for code, names, brands, quantity, lang, ingr, allergens, traces, cats, labels, modified in rows:
        code = clean(code)
        if not code.isdigit() or not 8 <= len(code) <= 14:
            continue
        nm = by_lang(names)
        it = by_lang(ingr)
        lang = clean(lang).lower()
        text, tlang = '', ''
        if it.get('es'):
            text, tlang = it['es'], 'es'
        elif it.get('main'):
            text, tlang = it['main'], lang
        else:
            for l in FALLBACK:
                if it.get(l):
                    text, tlang = it[l], l
                    break
        if not text:
            continue
        rec = {
            'code': code,
            'name': nm.get('es') or nm.get('main') or '',
            'brand': next((b.strip() for b in clean(brands).split(',') if b.strip()), ''),
            'quantity': clean(quantity),
            'ingredientsText': text[:3000],
            'ingredientsLang': '' if tlang == 'es' else tlang,
            'allergens': list(allergens or []),
            'traces': list(traces or []),
            'categories': list(cats or []),
            'labels': list(labels or []),
            'modified': int(modified or 0),
        }
        o.write(json.dumps(rec, ensure_ascii=False) + '\n')
        n += 1
print(f'{n} productos con ingredientes', file=sys.stderr)
