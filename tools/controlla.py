"""Controllo prima di pubblicare: ogni modulo deve stare nell'elenco di index.html ed essere raggiungibile da main.js (o worker.js)."""
import glob, os, re, sys
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
S = {os.path.basename(f)[:-3]: open(f, encoding='utf8').read() for f in glob.glob(R + '/js/*.js')}
html = open(R + '/index.html', encoding='utf8').read()
elenco = set(re.search(r"for \(const m of '([^']+)'", html).group(1).split())
err = [f'fuori da index.html: {m}' for m in S if m not in elenco and m != 'worker'] + [f'in elenco ma senza file: {m}' for m in elenco - set(S)]
visti, coda = set(), ['main', 'worker']
while coda:
    m = coda.pop()
    if m in visti or m not in S: continue
    visti.add(m); coda += re.findall(r"from '\./([\w-]+)\.js", S[m]) + re.findall(r"import(?:\(| )'\./([\w-]+)\.js", S[m])
err += [f'mai collegato al gioco: {m}' for m in S if m not in visti]
tutto = '\n'.join(S.values())
for m, s in S.items():
    for e in re.findall(r'export (?:async )?(?:const|function|class) ([\w$]+)', s):
        if len(re.findall(r'(?<![\w$])' + re.escape(e) + r'(?![\w$])', tutto)) < 2: err.append(f'esportato e mai usato: {m}.{e}')
print('\n'.join(err) or f'tutto collegato: {len(S)} moduli'); sys.exit(bool(err))
