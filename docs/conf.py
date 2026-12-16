project = 'G01 — Conception et optimisation d’une unité d’évaporation-cristallisation du sulfate d’ammonium : rendement, énergie et granulométrie des cristaux.'
author = 'REDDADI Oumnia ; CHOUMAIS Hanae'
copyright = '2026, ' + author
language = 'fr'
extensions = ['sphinx.ext.mathjax', 'sphinx.ext.githubpages']
html_theme = 'alabaster'
html_title = project
html_static_path = ['_static']
html_css_files = ['custom.css']
html_theme_options = {'fixed_sidebar': True, 'page_width': '1160px', 'sidebar_width': '260px'}
exclude_patterns = ['_build', 'Thumbs.db', '.DS_Store']
nitpicky = True

project = 'G01 · Sulfate d’ammonium'

from pathlib import Path
p=Path(__file__).resolve().parent
(p/'_static/data.js').write_text('window.cas='+ (p.parent/'Resultats/scenarios.json').read_text(encoding='utf8')+';',encoding='utf8')
html_js_files=['data.js','explore.js']
html_title='CRYSTALOPT 360 · FST Settat'
html_static_path=['_static']
exclude_patterns+=['_static/detail.png','_static/interface.png','_static/sensibilite.svg']
