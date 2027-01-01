#!/usr/bin/env python3
"""Uygulama içi ürünleri App Store Connect'te oluşturur ya da eksiklerini tamamlar. Tekrar çalıştırmak güvenlidir:
var olan ürünün adına ve fiyatına dokunmaz. Gerekenler: KEY_ID, ISSUER_ID, KEY_P8."""
import hashlib, json, os, sys, time
import jwt, requests
A = 'https://api.appstoreconnect.apple.com'
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BUNDLE = json.load(open(os.path.join(R, 'ios-config.json')))['bundleId']
U = json.load(open(os.path.join(R, 'urunler.json'), encoding='utf-8'))
YEREL = 'tr'


def istek(m, y, b=None, sessiz=False):
    n = int(time.time())
    t = jwt.encode({'iss': os.environ['ISSUER_ID'].strip(), 'iat': n, 'exp': n + 600, 'aud': 'appstoreconnect-v1'},
                   os.environ['KEY_P8'].strip() + '\n', algorithm='ES256', headers={'kid': os.environ['KEY_ID'].strip()})
    r = requests.request(m, A + y, json=b, headers={'Authorization': 'Bearer ' + t}, timeout=60)
    if r.status_code >= 300:
        if sessiz: return None
        print('HATA', m, y.split('?')[0], r.status_code, '; '.join('%s | %s' % (e.get('title'), e.get('detail')) for e in r.json().get('errors', []))[:900])
        return None
    return r.json() if r.text else {}


def bag(t, i): return {'data': {'type': t, 'id': i}}


uyg = istek('GET', '/v1/apps?filter[bundleId]=' + BUNDLE)['data'][0]['id']
var = {x['attributes']['productId']: x for x in istek('GET', '/v1/apps/%s/inAppPurchasesV2?limit=50' % uyg)['data']}
bolge = [x['id'] for x in istek('GET', '/v1/territories?limit=200')['data'] if x['id'] != 'CHN']  # Çin'de oyun izni gerekir, 44'te de kapalı
kotu = 0
for u in U:
    pid = BUNDLE + '.' + u['id']
    x = var.get(pid)
    if not x:
        r = istek('POST', '/v2/inAppPurchases', {'data': {'type': 'inAppPurchases', 'attributes': {'name': u['ad'], 'productId': pid, 'inAppPurchaseType': 'CONSUMABLE', 'reviewNote': u['not']}, 'relationships': {'app': bag('apps', uyg)}}})
        if not r: kotu += 1; continue
        x = r['data']; print('OLUSTU', pid)
    i = x['id']
    if not (istek('GET', '/v2/inAppPurchases/%s/inAppPurchaseLocalizations' % i) or {}).get('data'):
        r = istek('POST', '/v1/inAppPurchaseLocalizations', {'data': {'type': 'inAppPurchaseLocalizations', 'attributes': {'locale': YEREL, 'name': u['ad'], 'description': u['d']}, 'relationships': {'inAppPurchaseV2': bag('inAppPurchases', i)}}})
        kotu += not r
    m = istek('GET', '/v2/inAppPurchases/%s/inAppPurchaseAvailability' % i, sessiz=True)
    acik = [x['id'] for x in (istek('GET', '/v1/inAppPurchaseAvailabilities/%s/availableTerritories?limit=200' % m['data']['id']) or {'data': []})['data']] if m and m.get('data') else []
    if not acik or 'CHN' in acik:
        r = istek('POST', '/v1/inAppPurchaseAvailabilities', {'data': {'type': 'inAppPurchaseAvailabilities', 'attributes': {'availableInNewTerritories': True}, 'relationships': {'inAppPurchase': bag('inAppPurchases', i), 'availableTerritories': {'data': [{'type': 'territories', 'id': b} for b in bolge]}}}})
        kotu += not r
    f = istek('GET', '/v1/inAppPurchasePriceSchedules/%s/manualPrices?include=inAppPurchasePricePoint&limit=5' % i, sessiz=True)
    if not (f or {}).get('data'):
        pp = istek('GET', '/v2/inAppPurchases/%s/pricePoints?filter[territory]=TUR&limit=8000' % i)['data']
        n = min(pp, key=lambda q: abs(float(q['attributes']['customerPrice']) - u['tl']))
        r = istek('POST', '/v1/inAppPurchasePriceSchedules', {'data': {'type': 'inAppPurchasePriceSchedules', 'relationships': {'inAppPurchase': bag('inAppPurchases', i), 'baseTerritory': bag('territories', 'TUR'), 'manualPrices': {'data': [{'type': 'inAppPurchasePrices', 'id': '${f}'}]}}},
                                                                     'included': [{'type': 'inAppPurchasePrices', 'id': '${f}', 'attributes': {'startDate': None}, 'relationships': {'inAppPurchasePricePoint': bag('inAppPurchasePricePoints', n['id']), 'inAppPurchaseV2': bag('inAppPurchases', i)}}]})
        kotu += not r; print('FIYAT', pid, n['attributes']['customerPrice'], 'TL')
    g = istek('GET', '/v2/inAppPurchases/%s/appStoreReviewScreenshot' % i, sessiz=True)
    if not (g or {}).get('data'):
        dosya = 'urun-%s.png' % (u['id'] if u['id'] in ('berat', 'takim') else 'altin')
        v = open(os.path.join(R, 'magaza', dosya), 'rb').read()
        r = istek('POST', '/v1/inAppPurchaseAppStoreReviewScreenshots', {'data': {'type': 'inAppPurchaseAppStoreReviewScreenshots', 'attributes': {'fileName': dosya, 'fileSize': len(v)}, 'relationships': {'inAppPurchaseV2': bag('inAppPurchases', i)}}})
        if r:
            r = r['data']
            for o in r['attributes']['uploadOperations']:
                requests.request(o['method'], o['url'], headers={h['name']: h['value'] for h in o['requestHeaders']}, data=v[o['offset']:o['offset'] + o['length']], timeout=60).raise_for_status()
            r = istek('PATCH', '/v1/inAppPurchaseAppStoreReviewScreenshots/' + r['id'], {'data': {'type': 'inAppPurchaseAppStoreReviewScreenshots', 'id': r['id'], 'attributes': {'uploaded': True, 'sourceFileChecksum': hashlib.md5(v).hexdigest()}}})
        kotu += not r; print('GORSEL', pid, 'tamam' if r else 'olmadi')
    s = istek('GET', '/v2/inAppPurchases/%s' % i); print('URUN', u['id'], s['data']['attributes'].get('state') if s else '?')
sys.exit(1 if kotu else 0)
