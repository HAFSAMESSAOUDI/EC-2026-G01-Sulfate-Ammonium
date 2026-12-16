"""Serveur local sans dépendance. Python 3.10+ ; python app.py."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
import csv, json, os, argparse, threading, webbrowser
from engine.model import nominal, normalize, simulate, DWSIM, Infeasible, asdict
from engine.optimization import optimize, sensitivity

ROOT=Path(__file__).resolve().parent
def reference_flows():
    with (ROOT/"reference/comparaison.csv").open(encoding="utf-8-sig", newline="") as source:
        rows = list(csv.DictReader(source))
    expected = {(case, f"DTB-{i} {key}") for case in ("S0","S1","S3")
                for i in range(1,4) for key in ("crystals","evap","mother")}
    if len(rows)!=27 or {(r["scenario"],r["grandeur"]) for r in rows} != expected:
        raise ValueError("Références nominales incomplètes")
    return rows

class Handler(SimpleHTTPRequestHandler):
    def __init__(self,*args,**kwargs):super().__init__(*args,directory=str(ROOT),**kwargs)
    def do_GET(self):
        if self.path=="/":self.path="/static/index.html"
        if self.path=="/api/bootstrap":
            try:
                scenarios={k:simulate(nominal(k)) for k in ("S0","S1","S2")}
                opt=optimize(nominal("S3"))
                scenarios["S3"]=opt["best"]
                return self.json({"scenarios":scenarios,"dwsim":DWSIM,"flows":reference_flows(),"optimization":opt})
            except Exception as e:return self.json({"error":str(e)},500)
        if self.path not in ("/static/index.html","/static/style.css","/static/app.js","/static/scene.js","/static/chart.js","/static/scientific.js","/docs/04_simulation_python.rst","/DEPLOIEMENT.md","/DWSIM_S3.md","/reference/comparaison.csv","/reference/Sulfate_3_Effets_S3_Recalcule.dwxmz","/static/logo-fst-settat.png","/reference/Modelisation_mathematique_sulfate_ammonium.pdf","/docs/03_modelisation.rst","/reference/Sulfate_3_Effets_Optimise.dwxmz"):
            self.send_error(404);return
        return super().do_GET()
    def json(self,value,status=200):
        out=json.dumps(value,ensure_ascii=False,allow_nan=False).encode("utf-8")
        self.send_response(status);self.send_header("Content-Type","application/json; charset=utf-8");self.send_header("Cache-Control","no-store");self.send_header("Content-Length",str(len(out)));self.end_headers();self.wfile.write(out)
    def do_POST(self):
        try:
            size=int(self.headers.get("Content-Length",0))
            if size>100_000:raise Infeasible("Requête trop volumineuse.")
            d=json.loads(self.rfile.read(size))
            p=normalize(d.get("params",{}))
            if self.path=="/api/simulate":r=simulate(p)
            elif self.path=="/api/optimize":r=optimize(p)
            elif self.path=="/api/sensitivity":r=sensitivity(p,d.get("param","steam"))
            elif self.path=="/api/scenario":
                s=d.get("scenario","S0")
                if s not in ("S0","S1","S2","S3"):raise Infeasible("Scénario inconnu.")
                r=optimize(nominal(s,p.target))["best"] if s=="S3" else simulate(nominal(s,p.target))
            else:return self.json({"error":"Route inconnue"},404)
            return self.json(r)
        except (Infeasible,ValueError,TypeError,KeyError,OverflowError) as e:return self.json({"error":str(e)},422)
        except Exception as e:return self.json({"error":"Erreur de calcul : "+str(e)},500)

if __name__=="__main__":
    parser=argparse.ArgumentParser(description="CRYSTALOPT 360")
    parser.add_argument("--port",type=int,default=int(os.environ.get("PORT","8501")))
    parser.add_argument("--host",default="127.0.0.1")
    parser.add_argument("--no-browser",action="store_true")
    args=parser.parse_args()
    server=ThreadingHTTPServer((args.host,args.port),Handler)
    url=f"http://{'127.0.0.1' if args.host=='0.0.0.0' else args.host}:{args.port}"
    print(f"CRYSTALOPT 360 — {url}\nCtrl+C pour arrêter.",flush=True)
    if not args.no_browser:threading.Timer(.6,lambda:webbrowser.open(url)).start()
    try:server.serve_forever()
    except KeyboardInterrupt:pass
    finally:server.server_close()
