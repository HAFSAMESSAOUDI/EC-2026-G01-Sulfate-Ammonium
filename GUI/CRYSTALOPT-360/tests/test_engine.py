import unittest
from dataclasses import replace
from engine.model import simulate, nominal, normalize, DWSIM, Infeasible, mass_cdf
from engine.optimization import optimize, sensitivity

class TestModel(unittest.TestCase):
    def test_reference_and_optimized(self):
        for case in ('S0','S1'):
            r=simulate(nominal(case))
            for name,value in DWSIM[case].items():
                with self.subTest(case=case,indicator=name):
                    self.assertAlmostEqual(r[name],value,delta=.006)
    def test_balances(self):
        for case in ('S0','S1','S2','S3'):
            r=simulate(nominal(case))
            for k in ('mass_error','salt_error','energy_error'):
                self.assertLess(abs(r[k]),1e-7)
            for stage in r['stages']:
                for k in ('mass_error','salt_error','energy_error'):
                    self.assertLess(abs(stage[k]),1e-7)
    def test_psd(self):
        a=simulate(nominal('S0'));b=simulate(nominal('S2'))
        self.assertEqual(a['crystals'],b['crystals'])
        self.assertEqual(a['energy'],b['energy'])
        self.assertAlmostEqual(b['d50'],2.8,places=7)
        self.assertLess(b['d10'],b['d50']);self.assertLess(b['d50'],b['d90'])
        self.assertAlmostEqual(mass_cdf(b['d50'],b['params']['tau']*b['params']['growth']),.5)
    def test_bad_inputs(self):
        for p in (replace(nominal(),feed=0),replace(nominal(),splits=(.3,.3,.3)),replace(nominal(),temps=(40,65,90)),replace(nominal(),steam=1)):
            with self.assertRaises(Infeasible):simulate(p)
    def test_optimization(self):
        p=nominal('S3');o=optimize(p);r=o['best']
        self.assertGreater(o['feasible'],0);self.assertLessEqual(o['feasible'],o['tested'])
        self.assertGreaterEqual(r['yield_pct'],p.min_yield)
        self.assertGreaterEqual(r['mother'],.1*p.feed)
        self.assertLess(r['energy'],simulate(p)['energy'])
        self.assertAlmostEqual(r['d50'],p.target,places=7)
        for a,b in zip(o['pareto'],o['pareto'][1:]):
            self.assertLessEqual(a['energy'],b['energy'])
            self.assertLess(a['yield_pct'],b['yield_pct'])
    def test_sensitivity(self):
        result=sensitivity(nominal('S1'),'tau')
        self.assertEqual(len(result),25)
        self.assertTrue(all(r['valid'] for r in result))
        self.assertGreater(result[-1]['d50'],result[0]['d50'])
        self.assertEqual(result[-1]['energy'],result[0]['energy'])
    def test_roundtrip(self):
        p=nominal('S1')
        self.assertEqual(normalize(simulate(p)['params']),p)
if __name__=='__main__':unittest.main()
