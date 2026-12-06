from pathlib import Path
import argparse, re
p=argparse.ArgumentParser()
p.add_argument('ids',nargs='*')
p.add_argument('--out',default='dist')
a=p.parse_args()
out=Path(a.out);out.mkdir(exist_ok=True,parents=True)
base=Path('shell.html').read_text().replace('/*THREE*/',Path('three.min.js').read_text().replace('</script','<\\/script')).replace('/*ENGINE*/',(Path('contact.js').read_text()+'\n'+Path('engine.js').read_text()).replace('</script','<\\/script'))
base=base.replace('</head>','<!-- '+Path('THREE-LICENSE.txt').read_text()+' -->\n</head>')
for src in sorted(Path('cartridges').glob('*.js')):
 if a.ids and src.stem not in a.ids: continue
 text=src.read_text()
 title=re.search(r"title\s*:\s*(['\"])(.*?)\1",text);title=title[2] if title else src.stem.replace('-',' ').title()
 (out/(src.stem+'.html')).write_text(base.replace('__TITLE__',title+' | Flight Arcade').replace('/*CARTRIDGE*/',text.replace('</script','<\\/script')))
 print(src.stem)
