// quante abilità usano ciascun gesto
const D = await import('./js/data.js'), n = {}; let t = 0; for (const k of D.CK) for (const a of D.CLASS[k].all) { n[a.an] = (n[a.an] || 0) + 1; t++; } return { abilita: t, gesti: Object.entries(n).sort((a, b) => b[1] - a[1]) };
