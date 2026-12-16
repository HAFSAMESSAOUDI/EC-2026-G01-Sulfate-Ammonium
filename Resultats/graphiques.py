"""Figures du rapport G01. Exécuter avec Python et matplotlib 3.10.8."""
from pathlib import Path
import csv
import json
import matplotlib as mpl
mpl.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.backends.backend_pdf import PdfPages

root = Path(__file__).resolve().parent
out = root / "graphiques"
out.mkdir(exist_ok=True)
data = json.loads((root / "scenarios.json").read_text(encoding="utf8"))
cases = list(data)
navy, teal, gold, blue = "#12354C", "#007C73", "#B55A12", "#4469B4"
palette = [navy, teal, blue, gold]
mpl.rcParams.update({"font.size": 10, "axes.spines.top": False, "axes.spines.right": False,
    "axes.spines.left": False, "axes.spines.bottom": False, "axes.axisbelow": True,
    "axes.titleweight": "bold", "axes.titlelocation": "left", "axes.titlepad": 12,
    "axes.labelcolor": navy, "text.color": navy, "xtick.color": navy, "ytick.color": navy,
    "xtick.major.size": 0, "ytick.major.size": 0, "legend.frameon": False,
    "axes.formatter.useoffset": False, "pdf.fonttype": 42})
def rows(name):
    with (root / (name + ".csv")).open(encoding="utf-8-sig") as f:
        return list(csv.reader(f))[1:]

def page(n, title, note, cols=2, lines=1):
    fig, axes = plt.subplots(lines, cols, figsize=(11.6, 6.6), squeeze=False)
    fig.subplots_adjust(left=.083, right=.963, bottom=.19, top=.735, wspace=.31, hspace=1.05)
    fig.text(.055,.932, f"CRYSTALOPT 360     /     FST SETTAT     •     GROUPE 01                                      SULFATE D’AMMONIUM     /     FIG. 0{n}",color=teal,weight="bold")
    fig.text(.055,.84,title,fontsize=20,weight="bold")
    fig.text(.055,.055,note,fontsize=10,color=navy)
    for ax in axes.flat:
        ax.grid(axis="y",color="#DFE8ED")
    return fig, list(axes.flat)

def save(fig,name):
    fig.savefig(out / (name + ".png"),dpi=180)
    pdf.savefig(fig)
    plt.close(fig)

def bars(ax,key,title):
    values=[data[k][key] for k in cases]
    rects=ax.bar(cases,values,color=palette,width=.61)
    ax.set_title(title)
    ax.set_ylim(0,1.19*max(values))
    ax.bar_label(rects,labels=[f"{x:.2f}".replace(".",",") for x in values],padding=5,weight="bold")

with PdfPages(out/"Figures_G01.pdf",metadata={"CreationDate":None,"Author":"REDDADI Oumnia et CHOUMAIS Hanae"}) as pdf:
    fig,(a,b)=page(1,"Récupération du sel et production de cristaux",
        "S0  Référence      /      S1  Récupération thermique      /      S2  Séjour ajusté      /      S3  Optimisation recalculée dans DWSIM")
    bars(a,"yield_pct","Rendement en sel sec (%)")
    bars(b,"crystals","Cristaux secs (kg/h)")
    save(fig,"01_rendement")

    fig,(a,b)=page(2,"Vapeur achetée et énergie par tonne de cristaux",
        "L’énergie spécifique couvre la chaleur latente externe. Le pompage, le vide et le séchage sont hors périmètre.")
    bars(a,"steam","Vapeur fraîche (kg/h)")
    bars(b,"energy","Énergie spécifique (kWh/t)")
    save(fig,"02_energie")

    fig,(a,b)=page(3,"Répartition des débits entre les trois effets",
        "Débits nets par effet. La liqueur des deux premiers effets est transférée au suivant. S3 a été recalculé sous DWSIM 10.3.0.")
    for ax,key,title in [(a,"crystals","Cristaux secs (kg/h)"),(b,"evap","Eau évaporée (kg/h)")]:
        for j,k in enumerate(cases):
            ax.bar([i+(j-1.5)*.19 for i in range(3)],[s[key] for s in data[k]["stages"]],.175,color=palette[j],label=k)
        ax.set_xticks(range(3),["DTB-1","DTB-2","DTB-3"])
        ax.set_title(title)
        ax.set_ylim(0,ax.get_ylim()[1]*1.2)
        ax.legend(ncol=4,loc="upper center",fontsize=9,columnspacing=.9,handlelength=1)
    save(fig,"03_effets")

    fig,(a,b)=page(4,"Distribution massique des tailles de cristaux",
        "Bande dorée : cible de 2,80 mm ± 20 %. Les courbes sont issues du modèle MSMPR idéal, sans mesure par tamisage.")
    target=data["S3"]["params"]["target"]
    for ax,key,title in [(a,"density","Densité massique (%/mm)"),(b,"cumulative","Masse cumulée passante (%)")]:
        ax.axvspan(.8*target,1.2*target,color="#FFE6B4")
        for k,c,label in [("S1",teal,"S0 et S1"),("S3",gold,"S2 et S3")]:
            psd=data[k]["psd"]
            ax.plot([r["d"] for r in psd],[r[key] for r in psd],lw=2.6,color=c,label=label)
            if ax is b:
                ax.plot(data[k]["d50"],50,"o",color=c)
        ax.set(xlabel="Diamètre (mm)",title=title,xlim=(0,7))
        ax.legend(loc="upper right" if ax is a else "lower right")
    b.axhline(50,ls=":",color=navy)
    save(fig,"04_granulometrie")

    fig,axes=page(5,"Sensibilité autour de S1 à une variable à la fois",
        "25 essais par variable. Les croix sur l’axe signalent les essais irréalisables. La courbe de séjour et celle de croissance sont superposées.",2,2)
    for ax,var,col,xlabel,ylabel in zip(axes,["steam","feed","concentration","tau"],[2,2,3,5],
        ["Vapeur (kg/h)","Solution (kg/h)","Titre en sel (%)","Séjour (h)"],["Rendement (%)","Rendement (%)","Énergie (kWh/t)","D50 (mm)"]):
        for v in ([var,"growth"] if var=="tau" else [var]):
            r=[t for t in rows("sensibilite") if t[0]==v]
            assert len(r)==25
            x=[float(t[1])*(100 if v=="concentration" else 1) for t in r]
            y=[float(t[col]) if t[col] else float("nan") for t in r]
            axis=ax.twiny() if v=="growth" else ax
            axis.plot(x,y,color=gold if v=="growth" else teal,ls="--" if v=="growth" else "-",lw=2)
            if v=="growth":
                axis.set_xticks([.16,.32,.48],["0,16","0,32","0,48"])
                axis.set_xlabel("Croissance (mm/h)",color=gold,labelpad=4)
            for xx,t in zip(x,r):
                if not t[col]: ax.plot(xx,0,"x",color=gold,transform=ax.get_xaxis_transform(),clip_on=False)
        ax.set(xlabel=xlabel,ylabel=ylabel)
        ax.tick_params(labelsize=9)
        if var=="feed": ax.set_xticks([8000,9000,10000,11000,12000])
    save(fig,"05_sensibilite")

    fig,(a,)=page(6,"Front de Pareto des configurations admissibles",
        "Chaque point est un réglage discret. Les étiquettes indiquent le débit de vapeur fraîche. S3 minimise l’énergie spécifique sur la grille.",1)
    for i,r in enumerate(rows("pareto")):
        y,x,h,m=map(float,r)
        a.scatter(x,y,s=110,color=[teal,blue,gold][i])
        a.annotate(f"{h:.0f} kg/h  ·  {m:.1f} kg/h de cristaux".replace(".",","),(x,y),xytext=(12 if i<2 else -12,10),textcoords="offset points",ha="left" if i<2 else "right",weight="bold")
    a.set(xlabel="Énergie thermique spécifique (kWh/t)",ylabel="Rendement (%)",ylim=(87,89.1),xlim=(394,403.5))
    save(fig,"06_pareto")

    fig,axes=page(7,"Concordance des 27 débits DWSIM et Python",
        "La diagonale indique l’égalité. Les écarts sont calculés avant arrondi. La concordance des bilans ne valide pas les cinétiques réelles.",3)
    for ax,k in zip(axes,["S0","S1","S3"]):
        points=[r for r in rows("comparaison") if r[0]==k]
        assert len(points)==9
        ax.plot([0,2250],[0,2250],ls="--",color="#94A5B7")
        for typ,name,c,marker in zip(["crystals","evap","mother"],["Cristaux","Vapeur","Liqueur"],palette,"os^"):
            rr=[r for r in points if r[1].endswith(typ)]
            ax.scatter([float(r[3]) for r in rr],[float(r[4]) for r in rr],color=c,label=name,marker=marker,s=45)
        ax.set_title(f"{k}   •   écart max. {max(float(r[5]) for r in points):.2e} kg/h",fontsize=10)
        ax.set(xlabel="DWSIM (kg/h)",ylabel="Python (kg/h)",xlim=(0,2300),ylim=(0,2300))
        ax.legend(loc="upper left")
    save(fig,"07_comparaison")
