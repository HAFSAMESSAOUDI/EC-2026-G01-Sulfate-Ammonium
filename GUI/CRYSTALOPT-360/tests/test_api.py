import json, threading, unittest, urllib.request, urllib.error
from http.server import ThreadingHTTPServer
from app import Handler
class TestAPI(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.server=ThreadingHTTPServer(('127.0.0.1',0),Handler)
        cls.thread=threading.Thread(target=cls.server.serve_forever,daemon=True);cls.thread.start()
        cls.url='http://127.0.0.1:'+str(cls.server.server_port)
    @classmethod
    def tearDownClass(cls):
        cls.server.shutdown();cls.server.server_close();cls.thread.join()
    def get(self,path):
        with urllib.request.urlopen(self.url+path,timeout=10) as r:return r.read()
    def post(self,path,body):
        req=urllib.request.Request(self.url+path,data=json.dumps(body).encode(),headers={'Content-Type':'application/json'})
        with urllib.request.urlopen(req,timeout=10) as r:return json.load(r)
    def test_bootstrap_and_assets(self):
        data=json.loads(self.get('/api/bootstrap'))
        self.assertEqual(set(data['scenarios']),{'S0','S1','S2','S3'})
        self.assertIn(b'CrystalOpt',self.get('/'))
        for a in ['style.css','app.js','scene.js','chart.js']:self.assertGreater(len(self.get('/static/'+a)),100)
        self.assertTrue(self.get('/reference/Modelisation_mathematique_sulfate_ammonium.pdf').startswith(b'%PDF'))
    def test_nominal_dwsim(self):
        data=json.loads(self.get('/api/bootstrap'))
        self.assertEqual(set(data['dwsim']), {'S0','S1','S3'})
        self.assertEqual(len(data['flows']),27)
        for r in data['flows']:
            stage,key=r['grandeur'].split()
            result=data['scenarios'][r['scenario']]['stages'][int(stage[-1])-1][key]
            self.assertAlmostEqual(result,float(r['valeur_Python']),places=8)
            self.assertLess(abs(result-float(r['valeur_DWSIM'])),0.001)
        for key,value in data['dwsim']['S3'].items():
            self.assertAlmostEqual(data['scenarios']['S3'][key],value,delta=0.005)
        self.assertTrue(self.get('/reference/Sulfate_3_Effets_S3_Recalcule.dwxmz').startswith(b'PK'))
        self.assertEqual(len(self.get('/reference/comparaison.csv').splitlines()),28)
        self.assertIn(b'10.3.0',self.get('/DWSIM_S3.md'))

    def test_simulation_and_constraints(self):
        b=self.post('/api/simulate',{'params':{}})
        self.assertGreater(b['crystals'],3000)
        with self.assertRaises(urllib.error.HTTPError) as e:self.post('/api/simulate',{'params':{'feed':0}})
        self.assertEqual(e.exception.code,422)
    def test_opt_and_sensitivity(self):
        o=self.post('/api/optimize',{'params':{}})
        self.assertGreater(o['feasible'],0)
        self.assertEqual(len(self.post('/api/sensitivity',{'params':{},'param':'tau'})),25)
