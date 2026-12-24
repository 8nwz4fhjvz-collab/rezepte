#!/usr/bin/env python3
"""Hilfen zum Pflegen des Rezeptbuchs.
  python3 werkzeuge/rezept.py foto BILD_ODER_PDF rezept-id   -> legt fotos/<id>.jpg und fotos/klein/<id>.jpg an
  python3 werkzeuge/rezept.py pruefen                        -> prueft data/rezepte.json
"""
import sys, json, os, subprocess, tempfile, glob
W = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

def foto(quelle, id):
    from PIL import Image
    if quelle.lower().endswith('.pdf'):
        t = tempfile.mkdtemp(); subprocess.run(['pdfimages', '-all', quelle, t + '/b'], check=True)
        quelle = max(glob.glob(t + '/b*'), key=os.path.getsize)
    im = Image.open(quelle).convert('RGB')
    a = im.copy(); a.thumbnail((900, 900), Image.LANCZOS)
    a.save(f'{W}/fotos/{id}.jpg', quality=78, optimize=True, progressive=True)
    w, h = im.size; s = min(w, h)
    im.crop(((w-s)//2, (h-s)//2, (w+s)//2, (h+s)//2)).resize((240, 240), Image.LANCZOS).save(f'{W}/fotos/klein/{id}.jpg', quality=78, optimize=True)
    print('ok', id)

def pruefen():
    R = json.load(open(f'{W}/data/rezepte.json', encoding='utf-8'))['rezepte']; f = []; ids = set()
    for r in R:
        i = r.get('id', '?')
        if i in ids: f.append(f'{i}: doppelte id')
        ids.add(i)
        for k in ('titel', 'kategorie', 'tags', 'hinzugefuegt', 'info', 'portionen', 'zutaten', 'zubereitung'):
            if k not in r: f.append(f'{i}: Feld {k} fehlt')
        if r.get('foto'):
            for p in ('fotos/', 'fotos/klein/'):
                if not os.path.exists(f'{W}/{p}{r["foto"]}'): f.append(f'{i}: {p}{r["foto"]} fehlt')
        else: print('Hinweis:', i, 'ohne Foto')
        if 'naehrwerte' in r:
            n = r['portionen']['anzahl']; p, g = r['naehrwerte']['portion'], r['naehrwerte']['gesamt']
            for k in ('kcal', 'eiweiss', 'kh', 'fett'):
                if k not in p or k not in g: f.append(f'{i}: Naehrwert {k} fehlt'); continue
                if abs(p[k]*n - g[k]) > max(.06*g[k], 1.2): f.append(f'{i}: {k} pro Portion x {n} passt nicht zu gesamt')
        elif not r.get('varianten'): print('Hinweis:', i, 'ohne Naehrwerte')
        h = r.get('hauptzutat')
        if not h: f.append(f'{i}: hauptzutat fehlt')
        else:
            for v in r.get('varianten') or [None]:
                zs = [z for z in r['zutaten'] if not v or z['name'] not in v.get('ohne', [])] + ((v.get('dazu') or []) if v else [])
                c = {}; tr = []
                for z in zs:
                    c[z['name']] = c.get(z['name'], 0) + 1
                    if z['name'] + (f"#{c[z['name']]}" if c[z['name']] > 1 else '') == h: tr.append(z)
                if not tr: f.append(f'{i}: hauptzutat {h} nicht gefunden' + (f' ({v["titel"]})' if v else ''))
                elif not tr[0].get('menge') or tr[0].get('fix') or tr[0].get('mengeBis'): f.append(f'{i}: hauptzutat {h} ist nicht änderbar')
        for z in r.get('zutaten', []):
            if not z.get('name'): f.append(f'{i}: Zutat ohne Namen')
            if 'menge' in z and not (isinstance(z['menge'], (int, float)) and z['menge'] > 0): f.append(f'{i}: Menge {z}')
    J = json.load(open(f'{W}/data/naehrwerte-db.json', encoding='utf-8')); B = {d['name']: d for d in J['zutaten']}; T = J['tauschgruppen']
    for d in J['zutaten']:
        if d.get('bild') and not os.path.exists(f'{W}/fotos/zutaten/{d["bild"]["datei"]}'): f.append(f'Bild fehlt: {d["name"]}')
    for r in R:
        for v in r.get('varianten') or [None]:
            zs = [z for z in r['zutaten'] if not v or z['name'] not in v.get('ohne', [])] + (v.get('dazu', []) if v else [])
            for z in zs:
                if z.get('weg') not in (True, 'struktur', 'basis'): f.append(f'{r["id"]}: weg fehlt bei {z["name"]}')
                if 'nw' in z and (z['nw']['db'] not in B or not z['nw']['g'] > 0): f.append(f'{r["id"]}: nw ungueltig bei {z["name"]}')
                if 'tausch' in z and ('nw' not in z or z['tausch'] not in T): f.append(f'{r["id"]}: tausch ungueltig bei {z["name"]}')
            p = v['naehrwerte'] if v else r.get('naehrwerte', {}).get('portion')
            if not p or f: continue
            m = lambda x: sum(x)/2 if isinstance(x, list) else x
            s = sum(B[z['nw']['db']]['kcal']*z['nw']['g']/100 for z in zs if 'nw' in z); k = m(p['kcal'])*r['portionen']['anzahl']
            if abs(s/k-1) > .08: print(f'Plausibilitaet: {r["id"]} {v["titel"] if v else ""}: Zutaten {s:.0f} kcal, angegeben {k:.0f} kcal ({(s/k-1)*100:+.0f} %)')
    print(len(R), 'Rezepte,', len(f), 'Fehler'); print('\n'.join(f)); sys.exit(bool(f))

if __name__ == '__main__':
    a = sys.argv[1:]
    if a[:1] == ['foto'] and len(a) == 3: foto(a[1], a[2])
    elif a[:1] == ['pruefen']: pruefen()
    else: print(__doc__)
