import unittest, re, zipfile
from pathlib import Path
from html.parser import HTMLParser
from engine.model import simulate, nominal
from engine.optimization import optimize

ROOT=Path(__file__).resolve().parents[1]
class Tags(HTMLParser):
    def __init__(self):
        super().__init__();self.tags=[]
    def handle_starttag(self,t,attrs):self.tags.append((t,dict(attrs)))

class TestV3(unittest.TestCase):
    def test_navigation_and_assets(self):
        p=Tags();p.feed((ROOT/'static/index.html').read_text(encoding='utf-8'))
        ids=[a['id'] for _,a in p.tags if 'id' in a]
        self.assertEqual(len(ids),len(set(ids)))
        pages={a['id'] for _,a in p.tags if 'page' in a.get('class','').split()}
        nav={a['data-page'] for _,a in p.tags if 'data-page' in a}
        self.assertEqual(pages,nav);self.assertIn('summary',pages);self.assertIn('validation',pages)
        self.assertIn('manual-form',ids);self.assertIn('summary-print',ids)
        for _,a in p.tags:
            for k in ['src','href']:
                v=a.get(k,'')
                if v.startswith('/'):self.assertTrue((ROOT/v[1:]).is_file(),v)
    def test_s3_conditions(self):
        r=optimize(nominal('S3'))['best'];p=r['params']
        self.assertAlmostEqual(r['crystals'],3489.871425,places=5)
        self.assertAlmostEqual(p['steam'],2236)
        self.assertEqual(p['splits'],(0.44,0.28,0.28))
        self.assertEqual(p['preheat'],(67.,42.,39.))
        self.assertAlmostEqual(r['d50'],2.8,places=5)
        self.assertTrue(r['mother']>=0.10*p['feed'])
