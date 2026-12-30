'use strict';
const $=(s,e=document)=>e.querySelector(s), $$=(s,e=document)=>[...e.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=s=>String(s).toLowerCase().replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/ß/g,'ss').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9%.,]+/g,' ').trim();
const lies=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(_){return d}};
let speicherOk=true;
const merk=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(_){if(speicherOk){speicherOk=false;toast('Speichern auf diesem Gerät ist gerade nicht möglich.')}}};
const IC={
 such:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8"/></svg>',
 buch:'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M5 4.5A2.5 2.5 0 0 1 7.500 2H19v20H7.500A2.500 2.500 0 0 1 5 19.500zM5 19.500A2.500 2.500 0 0 1 7.500 17H19"/></svg>',
 filter:'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 3v8m0 4v6M12 3v3m0 4v11M19 3v11m0 4v3M2.500 15h5M9.500 6.500h5M16.500 18h5"/></svg>',
 herz:v=>'<svg width="24" height="24" viewBox="0 0 24 24" fill="'+(v?'currentColor':'none')+'" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 20.500S3.500 15.500 3.500 9.200A4.700 4.700 0 0 1 12 6.500a4.700 4.700 0 0 1 8.500 2.700C20.500 15.500 12 20.500 12 20.500z"/></svg>',
 zut:'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 8c-3-2.500-8-1-8 4.500C4 17 7 21.500 9.500 21.500c1 0 1.500-.5 2.500-.5s1.500.5 2.500.5c2.500 0 5.500-4.500 5.500-9C20 7 15 5.500 12 8zM12 8c0-2.500 1-4.500 3.500-5.500"/></svg>',
 scan:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 8V5a2 2 0 0 1 2-2h3M16 3h3a2 2 0 0 1 2 2v3M21 16v3a2 2 0 0 1-2 2h-3M8 21H5a2 2 0 0 1-2-2v-3M7.500 8v8M11 8v8M14 8v8M17 8v8"/></svg>',
 rechn:'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4.500" y="2.500" width="15" height="19" rx="2.500"/><path d="M8 6.500h8M8.500 11h.010M12 11h.010M15.500 11h.010M8.500 14.500h.010M12 14.500h.010M15.500 14.500h.010M8.500 18h.010M12 18h.010M15.500 18h.010"/></svg>',
 teilen:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3.5m0 0L7.5 8M12 3.5 16.5 8"/><path d="M5 12v7a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 19 19v-7"/></svg>', zur:'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m15 5-7 7 7 7"/></svg>'};
const KATS=['Frühstück','Hauptgerichte','Herzhafte Snacks','Desserts','Kuchen & Gebäck'];
const FAMILIE='Familie';
const ZUT=['Magerquark','Skyr','Hähnchen','Hack','Haferflocken','Ei','Whey','Hüttenkäse','Streukäse','Himbeeren','Tortilla','Kartoffeln'];
const TAGS=['Familie','Thermomix','Backofen','Pfanne','Ohne Backen','Meal Prep','Overnight Oats'];
const LEER={q:'',kat:'',kcal:0,ew:0,tags:[],zut:[],sort:'kat'};
let D={rezepte:[]}, DB=[], DB0=[], TG={}, EP=lies('rz.produkte',[]), seite='r', ZQ='', beimZu=null, F={...LEER}, nurFav=false, favs=new Set(lies('rz.favs',[])), S=lies('rz.rezepte',{}), scrollY0=0, ladezeit=0;

/* ---------- Zahlen ---------- */
const de=(v,n)=>v.toLocaleString('de-DE',{maximumFractionDigits:n,useGrouping:v>=1000});
const mittel=v=>Array.isArray(v)?(v[0]+v[1])/2:v;
const zahl=s=>{const v=parseFloat(String(s).trim().replace(/\s/g,'').replace(/\.(?=\d{3}(\D|$))/g,'').replace(',','.'));return isFinite(v)?v:NaN};
function mengeTxt(v,e){ if(e==='g'||e==='ml') return de(v,v>=100?0:v>=10?(Math.abs(v-Math.round(v))<.05?0:1):1); return de(v,v>=10?1:2)}
const eingTxt=(v,e)=>mengeTxt(v,e).replace(/\.(?=\d{3})/g,'');
const PL={Zehe:'Zehen',Scheibe:'Scheiben',Dose:'Dosen','kleine Dose':'kleine Dosen',Packung:'Packungen',Scoop:'Scoops',Kugel:'Kugeln','kleine Tasse':'kleine Tassen',Tasse:'Tassen','gehäufter EL':'gehäufte EL',Cup:'Cups'};
const SG=Object.fromEntries(Object.entries(PL).map(([a,b])=>[b,a]));
const einh=(e,v)=>!e?'':v>1.0001?(PL[e]||e):(SG[e]||e);
// {100} = Gesamtmenge mitrechnen, {p:25} = Menge je Stück/Portion mitrechnen
const marken=(t,f,pf)=>esc(t).replace(/\{(p:)?([\d.]+)\}/g,(_,p,n)=>{const b=+n,v=b*(p?pf:f);return v===b?de(b,2):mengeTxt(v,b>=5?'g':'')});
const kc=v=>Array.isArray(v)?de(v[0],0)+'–'+de(v[1],0):de(v,0);
const gr=v=>Array.isArray(v)?gr(v[0])+'–'+gr(v[1]):de(v,v>=100?0:1);
const mal=(v,f)=>v==null?v:Array.isArray(v)?v.map(x=>x*f):v*f;
const plus=(v,x)=>v==null?v:Array.isArray(v)?v.map(y=>y+x):v+x;
const null0=v=>Array.isArray(v)?v.map(null0):v==null?v:Math.max(0,v);
const NK=['kcal','eiweiss','kh','fett'];

/* ---------- Rezept-Zustand (je Rezept auf dem Gerät gespeichert) ---------- */
const R=id=>D.rezepte.find(r=>r.id===id);
const Z=r=>({f:1,n:r.portionen.anzahl,v:0,extra:[],aus:[],tausch:{},einzeln:{},...(S[r.id]||{})});
function setZ(r,z){ if(z.f===1&&z.n===r.portionen.anzahl&&!z.v&&!z.extra.length&&!z.aus.length&&!Object.keys(z.tausch).length&&!Object.keys(z.einzeln||{}).length) delete S[r.id]; else S[r.id]=z; merk('rz.rezepte',S)}
function basis(r,v=0){ const n0=r.portionen.anzahl, x=r.varianten?.[v]; let p=r.naehrwerte?.portion,g=r.naehrwerte?.gesamt;
  if(x){p=x.naehrwerte;g=x.gesamt||null} if(!p) return null;
  const ges={}; for(const k in p) ges[k]=g?.[k]??mal(p[k],n0); return {portion:p,gesamt:ges}}
function zutaten(r,v=0){ const x=r.varianten?.[v]; let l=r.zutaten; if(x?.ohne) l=l.filter(z=>!x.ohne.includes(z.name)); if(x?.dazu) l=[...l,...x.dazu.map(z=>({...z,gruppe:'Belag & Extras: '+x.titel}))]; if(x?.dazu&&r.id==='high-protein-gurkensalat') l=l.map(z=>({...z,gruppe:undefined}));
  const c={}; return l.map(z=>{const id=z.schluessel||z.name; const n=c[id]=(c[id]||0)+1; return {...z,k:id+(n>1?'#'+n:'')}})}

/* ---------- Ersetzen & Weglassen: PDF-Werte bleiben die Basis, verrechnet wird nur die Differenz ---------- */
const dbVon=n=>DB.find(d=>d.name===n);
const FW=[['Exquisa Fitline 0,2 %','Exquisa Fitline 0,2 %'],['Milbona Frischkäse Balance','Lidl Frischkäse Balance (30 % weniger Fett)']];
const nwG=(d,g)=>Object.fromEntries(NK.map(k=>[k,d[k]*g/100]));
const sicher=x=>x.nw&&!x.nw.unsicher?(x.nw.werte?Object.fromEntries(NK.map(k=>[k,(x.nw.werte[k]||0)*100/x.nw.g])):dbVon(x.nw.db)):null;
const tauschbar=x=>!!(x.tausch&&TG[x.tausch]&&sicher(x));
/* ---------- Auswahl unter der Zutat: Sorten/Varianten + eigene (gescannte) Produkte ---------- */
// Familien für eigene Produkte: Stichworte im Namen -> Tauschgruppen, in denen das Produkt zur Auswahl steht
const FAM=[
 ['frischkaese','Frischkäse',['frischkaese']],
 ['huettenkaese','Hüttenkäse (körniger Frischkäse)',['huettenkaese']],
 ['whey','Whey / Proteinpulver',['whey','kakao']],
 ['quark','Skyr, Quark & Joghurt',['joghurt','creme','teig','pudding-quark','brownie-skyr']],
 ['milch','Milch & Pflanzendrinks',['milch','overnight-wasser','pudding-milch']],
 ['sahne','Kochsahne',['sahne']],
 ['streukaese','Streukäse & Käse zum Überbacken',['kaese']],
 ['scheibenkaese','Käsescheiben',['scheibenkaese']],
 ['aufschnitt','Kochschinken & Aufschnitt',['aufschnitt']],
 ['hack','Hackfleisch',['hack']],
 ['gefluegel','Geflügel',['gefluegel','gefluegelgegart']],
 ['proteinpudding','Protein-Pudding',['proteinpudding','brownie-skyr']],
 ['wraps','Wraps & Tortillas',['wraps']]];
function erkenneFam(name,marke){ const t=' '+norm([name,marke].filter(Boolean).join(' '))+' ';
  const h=re=>re.test(t);
  if(h(/huettenkaese|huette kaese|koernig/)) return 'huettenkaese';
  if(h(/frischkaese|frisch kaese/)) return 'frischkaese';
  if(h(/protein ?pudding/)) return 'proteinpudding';
  if(h(/casein|kasein/)) return '';
  if(h(/\bwhey\b|proteinpulver|protein pulver|eiweisspulver|eiweiss pulver/)) return 'whey';
  if(h(/joghurtbutter|joghurt ?butter/)) return '';
  if(h(/skyr|\bquark|joghurt|yoghurt|yogurt/)) return 'quark';
  if(h(/streukaese|streu kaese|reibekaese|reibe kaese|gratinkaese|gratin kaese/)) return 'streukaese';
  if(h(/scheiben|schnittkaese/)) return 'scheibenkaese';
  if(h(/kochschinken|\bschinken/)) return 'aufschnitt';
  if(h(/kondensmilch|buttermilch/)) return '';
  if(h(/\bmilch\b|milch ?\d|haferdrink|hafermilch|mandeldrink|mandelmilch|pflanzendrink|sojadrink/)) return 'milch';
  if(h(/hack/)) return 'hack';
  if(h(/saure sahne|schmand/)) return '';
  if(h(/sahne|creme ?fine/)) return 'sahne';
  if(h(/haehnchen|haehnchenbrust|putenbrust|gefluegel|huehnerbrust/)) return 'gefluegel';
  if(h(/wrap|tortilla/)) return 'wraps';
  return '' }
const famVon=id=>FAM.find(f=>f[0]===id);
// Zuordnung eines eigenen Produkts: gespeicherte Wahl (auch „keine“), sonst am Namen erkannt
function famVonProdukt(d){ if(!d?.eigen) return ''; return typeof d.zuordnung==='string'?d.zuordnung:erkenneFam(d.name,d.marke) }
const famTitel=id=>famVon(id)?.[1]||'keiner Auswahl';
function auswahlListe(x,z){ if(!tauschbar(x)) return []; const g=x.tausch, l=[];
  const add=n=>{ if(n&&!l.includes(n)&&dbVon(n)) l.push(n) };
  add(x.nw.db); if(x.frischwahl) FW.forEach(([d])=>add(d)); else TG[g].zutaten.forEach(add);
  EP.forEach(d=>{ if(famVon(famVonProdukt(d))?.[2].includes(g)) add(d.name) });
  const t=z?.tausch?.[x.k]; if(t) add(t.db);
  return l }
// Wraps & Tortillas werden Stück für Stück getauscht: gleiche Stückzahl, Gramm = Stückzahl × Stückgewicht des gewählten Wraps.
// Stückgewicht im Rezept = Gesamtgewicht / Stückzahl (nur wenn die Menge in Stück steht), sonst Stückgewicht aus der Datenbank.
const stueckG=(x,d)=>{ if(x.nw?.g>0&&x.menge>0&&(!x.einheit||x.einheit==='Stück')) return x.nw.g/x.menge; return dbVon(x.nw?.db)?.gStueck||d?.gStueck||null };
function wrapGramm(x,d){ if(x.tausch!=="wraps"||!d?.gStueck) return null; const o=stueckG(x,d); return o?x.nw.g*d.gStueck/o:null }
// Menge des Ersatzes (Basis, unskaliert): bisherige Ersatzmenge bzw. Originalmenge; bei Wraps im Verhältnis der Stückgewichte (Stück für Stück)
// Protein-Wraps werden immer in Stück gezählt (auch halbe Stück), nie in Gramm (auch als Ersatz, als eigene Zutat und im Rechner).
const istPW=n=>/protein ?wrap/.test(norm(n||''));
const pwGramm=d=>d?.gStueck||60; // Stückgewicht; eigene/gescannte Protein-Wraps ohne Angabe: 60 g
const ganz=v=>Math.max(.5,Math.round(v*2)/2); // Protein-Wraps in halben Stück: 0,5, 1, 1,5, 2 …
function ersatzMenge(x,t,d){ const nd=dbVon(d), w=wrapGramm(x,nd);
  if(w!=null){ let st;
    if(t&&t.einheit==='Stück') st=t.menge; // bisheriger Ersatz in Stück (Protein-Wrap)
    else { const vg=t&&t.einheit==='g'?dbVon(t.db)?.gStueck:0; st=(vg>0?t.menge*(nd.gStueck/vg):w)/nd.gStueck } // Stückzahl bleibt gleich
    return istPW(d)?{menge:st,einheit:'Stück'}:{menge:st*nd.gStueck,einheit:'g'} }
  // Dosen-Auswahl (z. B. Kidneybohnen normale Dose, 255 g): immer das Abtropfgewicht der ganzen Dose
  if(nd?.gDose) return {menge:nd.gDose,einheit:'g'};
  return {menge:t?t.menge:x.nw.g,einheit:t?t.einheit:'g'} }
// Gespeicherte Protein-Wrap-Ersetzungen, die noch in Gramm stehen, auf Stück umstellen (Nährwerte bleiben gleich)
function pwTauschStueck(z,x){ const t=z.tausch?.[x.k]; if(!t||t.einheit==='Stück'||x.tausch!=='wraps'||!istPW(t.db)) return;
  const g=gramm(dbVon(t.db)||{},t.menge,t.einheit); if(!(g>0)) return; z.tausch={...z.tausch,[x.k]:{...t,menge:g/pwGramm(dbVon(t.db)),einheit:'Stück'}}; return true }
// Protein-Wrap-Zeile? Original-Protein-Wrap oder durch einen Protein-Wrap ersetzt (nicht weggelassen)
function pwZeile(z,x){ if(x.tausch!=='wraps') return false; const a=aenderung(z,x); if(a?.art==='aus') return false; return a?.t?istPW(a.t.db):(x.einheit==='Stück'||istPW(x.nw?.db)||istPW(x.name)) }
// Stückzahl (Basis, ohne Skalierung) einer Wrap-Zeile
function pwBasis(z,x){ const a=aenderung(z,x); if(a?.t){ const t=a.t; if(t.einheit==='Stück') return t.menge; const g=gramm(dbVon(t.db)||{},t.menge,t.einheit); return g>0?g/pwGramm(dbVon(t.db)):null }
  if(!x.einheit||x.einheit==='Stück') return x.menge; const g=x.nw?.g; return g>0?g/(dbVon(x.nw.db)?.gStueck||g):null }
// Nach Portions-/Mengenänderung: Protein-Wraps auf halbe Stück runden (nur die Wraps selbst, außer sie bestimmen die Gesamtmenge)
function pwRunden(r,z,fokus){ let ch=false; const rows=akt?[...document.querySelectorAll('#zl .z[data-i]')]:[];
  zutaten(r,z.v).forEach((x,i)=>{ if(pwTauschStueck(z,x)) ch=true; if(!pwZeile(z,x)) return; if(fokus&&rows[i]&&rows[i].contains(fokus)) return;
    const b=pwBasis(z,x); if(!(b>0)) return; const q=qVon(z,x), v=b*z.f*q, g=ganz(v); if(Math.abs(g-v)<1e-9) return;
    if(istHaupt(r,z,x)) z.f=g/(b*q); else { z.einzeln={...z.einzeln}; const qn=g/(b*z.f); if(Math.abs(qn-1)<1e-9) delete z.einzeln[x.k]; else z.einzeln[x.k]=qn } ch=true });
  z.extra.forEach(x=>{ if(!istPW(x.db||x.name)) return;
    if(x.einheit!=='Stück'){ const d=DB.find(d=>d.name===x.db)||dbFind(x.name), g=d?gramm(d,x.menge,x.einheit):null; if(g>0){ x.menge=g/pwGramm(d); x.einheit='Stück'; ch=true } else if(x.einheit==='g'){ x.menge=x.menge/60; x.einheit='Stück'; ch=true } }
    if(fokus&&[...document.querySelectorAll('#zl .z.eig')].some(rw=>rw.dataset.x===x.id&&rw.contains(fokus))) return;
    const v=x.menge*z.f; if(v>0&&Math.abs(ganz(v)-v)>1e-9){ x.menge=ganz(v)/z.f; ch=true } });
  if(ch) setZ(r,z) }
const auswahlName=n=>{ const f=FW.find(([d])=>d===n); return (f?f[1]:n)+(dbVon(n)?.eigen?' (eigenes)':'') };
function auswahlSetzen(r,x,d){ const z=Z(r), t=z.tausch[x.k]; if((t?.db||x.nw.db)===d&&!z.aus.includes(x.k)) return;
  z.tausch={...z.tausch}; z.aus=z.aus.filter(k=>k!==x.k);
  // gleiche Menge: bisherige Ersatzmenge bzw. Originalmenge in Gramm
  if(d===x.nw.db) delete z.tausch[x.k]; else z.tausch[x.k]={db:d,...ersatzMenge(x,t,d)};
  setZ(r,z); akt.i=null; zutatenZeichnen(); auffrischen(); toast(x.frischwahl?'Frischkäse: '+auswahlName(d):'„'+x.name+'“: '+auswahlName(d)) }
// Änderung einer Rezept-Zutat: null | {art, d (Differenz bei Originalmenge) | undefined, t}
function aenderung(z,x){
  if(z.aus.includes(x.k)&&x.weg===true){ const d=sicher(x); if(!d) return {art:'aus'}; const o=nwG(d,x.nw.g); return {art:'aus',d:Object.fromEntries(NK.map(k=>[k,-o[k]]))} }
  const t=z.tausch[x.k]; if(!t||!tauschbar(x)||!(TG[x.tausch].zutaten.includes(t.db)||dbVon(t.db)?.eigen)) return null;
  const n=dbVon(t.db), g=n&&gramm(n,t.menge,t.einheit); if(!g) return null;
  const a=nwG(sicher(x),x.nw.g), b=nwG(n,g); return {art:'tausch',t,d:Object.fromEntries(NK.map(k=>[k,b[k]-a[k]]))} }
const vz=(v,f)=>{const s=f(Math.abs(v)); return s==='0'?'±0':(v<0?'−':'+')+s};
const diffTxt=(d,f=1)=>vz(d.kcal*f,kc)+' kcal · '+vz(d.eiweiss*f,gr)+' g Eiweiß';
const nichtWeg=x=>'„'+x.name+'“ kann nicht weggelassen werden, weil '+(x.weg==='basis'?'diese Zutat die Basis des Rezepts ist.':'diese Zutat für das Gelingen wichtig ist.');
function weglassen(r,x){ const z=Z(r); z.aus=[...new Set([...z.aus,x.k])]; z.tausch={...z.tausch}; delete z.tausch[x.k]; setZ(r,z); akt.i=null; zutatenZeichnen(); auffrischen(); toast('„'+x.name+'“ weggelassen') }
function zurueck(r,x){ const z=Z(r); z.aus=z.aus.filter(k=>k!==x.k); z.tausch={...z.tausch}; delete z.tausch[x.k]; setZ(r,z); akt.i=null; zutatenZeichnen(); auffrischen(); toast('„'+x.name+'“ wie im Original') }

/* ---------- Hauptzutat: nur sie (und die Portionen) ändern die Gesamtmenge; andere Zutaten ändern nur sich selbst ---------- */
const hauptbar=x=>!!x.menge&&!x.fix&&!x.mengeBis;
const hauptVon=(r,v=0)=>{ const l=zutaten(r,v); return l.find(x=>x.k===r.hauptzutat&&hauptbar(x))||l.find(hauptbar)||null };
const istHaupt=(r,z,x)=>hauptVon(r,z.v)?.k===x.k;
const qVon=(z,x)=>z.einzeln?.[x.k]>0?z.einzeln[x.k]:1; // eigener Faktor einer einzeln geänderten Zutat (1 = im Verhältnis zum Original)
const einzelnGesetzt=z=>Object.values(z.einzeln||{}).some(q=>q>0&&Math.abs(q-1)>1e-9);
// Nährwerte der Zutat bei Originalmenge: Original bzw. getauschter Ersatz; null = nicht eindeutig
function zutatNW(z,x){ const a=aenderung(z,x); if(a?.art==='aus') return null;
  if(a?.t){ const n=dbVon(a.t.db), g=n&&gramm(n,a.t.menge,a.t.einheit); return g?nwG(n,g):null }
  const d=sicher(x); return d?nwG(d,x.nw.g):null }

/* ---------- Nährwert-Datenbank für eigene Zutaten ---------- */
const dbNeu=()=>{DB=[...DB0,...EP].map(d=>({...d,k:[d.name,...(d.alias||[])].map(norm)}))};
const dbFind=n=>{const q=norm(n); return DB.find(d=>d.k.includes(q))};
function dbSuche(n){const q=norm(n); if(q.length<2) return []; const w=q.split(' ');
  return DB.map(d=>({d,p:d.k.some(k=>k===q)?0:d.k.some(k=>k.startsWith(q))?1:d.k.some(k=>w.every(x=>k.includes(x)))?2:d.k.some(k=>k.length>3&&(' '+q+' ').includes(' '+k+' '))?3:9})).filter(x=>x.p<9).sort((a,b)=>a.p-b.p||a.d.name.length-b.d.name.length).slice(0,5).map(x=>x.d)}
function gramm(d,m,e){ const x={g:1,ml:d.dichte,'Stück':d.gStueck||(istPW(d.name)?60:undefined),EL:d.gEL,TL:d.gTL}[e]; return x?m*x:null }
function extraNW(x,f=1){ const d=DB.find(d=>d.name===x.db)||dbFind(x.name); if(!d) return {grund:'Nährwerte unbekannt'};
  const g=gramm(d,x.menge*f,x.einheit); if(g==null) return {grund:x.einheit==='Stück'?'Stückgewicht unbekannt – bitte in g angeben':'für „'+x.einheit+'“ nicht umrechenbar – bitte in g angeben',d};
  const o={d,g}; NK.forEach(k=>o[k]=d[k]*g/100); return o }

/* ---------- Suche & Filter ---------- */
function wortTreffer(text,w){ if(w==='ei'||w==='eier') return /\bei(er|gelb|klar)?\b/.test(text); return w.length<=3?(' '+text).includes(' '+w):text.includes(w) }
const zutNamen=r=>{const v=r.varianten||[{}]; const l=[...r.zutaten,...v.flatMap(x=>x.dazu||[])]; const e=(S[r.id]?.extra||[]); return [...new Set([...l,...e].map(z=>z.name))]};
function treffer(r,q){ const w=norm(q).split(' ').filter(Boolean); if(!w.length) return {ok:true,z:[]};
  const zn=zutNamen(r).map(n=>[n,norm(n)]), kopf=norm(r.titel+' '+r.kategorie+' '+r.tags.join(' '));
  const ok=w.every(x=>wortTreffer(kopf,x)||zn.some(([,n])=>wortTreffer(n,x)));
  return {ok,z:ok?zn.filter(([,n])=>w.some(x=>wortTreffer(n,x))).map(x=>x[0]).slice(0,2):[]} }
const nwL=r=>basis(r)?.portion;
function gefiltert(){ let l=D.rezepte.map(r=>({r,t:treffer(r,F.q)})).filter(({r,t})=>t.ok
   &&(!nurFav||favs.has(r.id))&&(!F.kat||r.kategorie===F.kat)&&F.tags.every(t=>r.tags.includes(t))
   &&F.zut.every(z=>zutNamen(r).some(n=>wortTreffer(norm(n),norm(z))))
   &&(!F.kcal||(nwL(r)&&mittel(nwL(r).kcal)<=F.kcal))&&(!F.ew||(nwL(r)&&mittel(nwL(r).eiweiss)>=F.ew)));
  const k=(a,b)=>a.r.titel.localeCompare(b.r.titel,'de'), v=(x,n)=>nwL(x.r)?mittel(nwL(x.r)[n]):null;
  const s={kcal:(a,b)=>(v(a,'kcal')??1e9)-(v(b,'kcal')??1e9),ew:(a,b)=>(v(b,'eiweiss')??-1)-(v(a,'eiweiss')??-1),neu:(a,b)=>b.r.hinzugefuegt.localeCompare(a.r.hinzugefuegt)||k(a,b)}[F.sort]||k;
  return l.sort(s) }
const anzFilter=()=>(F.kat?1:0)+(F.kcal?1:0)+(F.ew?1:0)+F.tags.length+F.zut.length;

function karte({r,t}){ const n=nwL(r), ez=r.portionen.einheit, z=S[r.id];
  const tags=[...t.z.map(x=>'<span class="tag hit">'+esc(x)+'</span>'),...(z?.extra?.length?['<span class="tag hit">+ eigene Zutaten</span>']:[]),...(F.kat?[]:['<span class="tag">'+esc(r.kategorie)+'</span>']),...r.tags.map(x=>'<span class="tag">'+esc(x==='Thermomix'?'TM6':x)+'</span>')].slice(0,t.z.length?4:3);
  return `<a class="karte" href="#/r/${r.id}">
  ${r.foto?`<img src="fotos/klein/${r.foto}" alt="" loading="lazy" width="94" height="94">`:''}
  <div class="t"><b class="n" lang="de">${esc(r.titel)}</b>
  <div class="w">${n?`<span>${kc(n.kcal)} kcal <small>/ ${esc(ez)}</small></span><span class="e">${gr(n.eiweiss)} g Eiweiß</span>`:'<small>Nährwerte nicht angegeben</small>'}</div>
  <div class="tags">${tags.join('')}</div></div>${favs.has(r.id)?'<span class="h" aria-label="Favorit">'+IC.herz(1).replace(/24"/g,'18"')+'</span>':''}</a>` }

function listeZeichnen(){ if(seite==='z') return zutatenSeite(); if(seite==='k') return rkSeite(); const el=$('#liste');
  el.innerHTML=`<div class="kopf"><h1>${nurFav?'Favoriten':'Mein Rezeptbuch'}</h1><span class="zahl">${nurFav?favs.size+(favs.size===1?' Rezept':' Rezepte'):D.rezepte.length+' Rezepte'}</span></div>
  <div class="suche"><input id="q" type="search" enterkeyhint="search" autocomplete="off" autocorrect="off" placeholder="Rezept oder Zutat suchen" aria-label="Rezept oder Zutat suchen">${IC.such}<button id="qx" aria-label="Suche löschen"><i>✕</i></button></div>
  <div class="chips" id="chips"></div><div class="zeile" id="zeile"></div><div id="treffer"></div>`;
  const q=$('#q'); q.value=F.q; q.oninput=()=>{F.q=q.value;ergebnis()}; q.onkeydown=e=>{if(e.key==='Enter')q.blur()};
  $('#qx').onclick=()=>{F.q=q.value='';ergebnis();q.focus()};
  ergebnis(); tabs() }
function ergebnis(vonChip){
  const c=[['','Alle',!F.kat&&!anzFilter()],...KATS.map(k=>['k:'+k,k,F.kat===k]),['t:'+FAMILIE,FAMILIE,F.tags.includes(FAMILIE)],['c:200','≤ 200 kcal',F.kcal===200],['c:300','≤ 300 kcal',F.kcal===300],['c:400','≤ 400 kcal',F.kcal===400],['e:30','≥ 30 g Eiweiß',F.ew===30]];
  const box=$('#chips'), sx=box.scrollLeft;
  box.innerHTML=c.map(([v,t,a])=>`<button class="chip ${a?'an':''}" data-v="${esc(v)}" aria-pressed="${!!a}">${esc(t)}</button>`).join(''); box.scrollLeft=sx; if(!vonChip){const an=$('.chip.an',box); if(an&&(an.offsetLeft<sx||an.offsetLeft+an.offsetWidth>sx+box.clientWidth)) box.scrollLeft=an.offsetLeft-16}
  box.onclick=e=>{const v=e.target.closest('button')?.dataset.v; if(v==null)return; const [a,b]=[v[0],v.slice(2)];
    if(!v){const s=F.sort,q=F.q;F={...LEER,tags:[],zut:[],sort:s,q}} else if(a==='k')F.kat=F.kat===b?'':b; else if(a==='c')F.kcal=F.kcal===+b?0:+b; else if(a==='e')F.ew=F.ew===+b?0:+b; else tog(F.tags,b); ergebnis(true);tabs()};
  $('.suche').classList.toggle('an',!!F.q); $('#qx').hidden=!F.q;
  const l=gefiltert(), akt=!!F.q||anzFilter();
  $('#zeile').innerHTML=`<span>${l.length===1?'1 passendes Rezept':l.length+(akt?' passende Rezepte':' Rezepte')}</span><button id="so">Sortiert: ${({kat:akt||nurFav?'A–Z':'Kategorie',kcal:'wenig kcal',ew:'viel Eiweiß',neu:'Neueste'})[F.sort]}</button>`;
  $('#so').onclick=filterSheet;
  const t=$('#treffer');
  if(!l.length){ t.innerHTML=nurFav&&!favs.size?'<div class="leer"><b>Noch keine Favoriten</b>Tippe in einem Rezept auf das Herz, dann findest du es hier.</div>':'<div class="leer"><b>Kein passendes Rezept</b>Ändere die Suche oder setze die Filter zurück.<br><button class="chip" id="alle" style="margin-top:14px">Alles zurücksetzen</button></div>';
    const a=$('#alle'); if(a)a.onclick=()=>{F={...LEER,tags:[],zut:[]};listeZeichnen()}; return }
  if(F.sort==='kat'&&!akt&&!nurFav) t.innerHTML=[...KATS,...new Set(l.map(x=>x.r.kategorie).filter(k=>!KATS.includes(k)))].map(k=>{const x=l.filter(y=>y.r.kategorie===k); return x.length?`<h2 class="kat">${esc(k)}<span>${x.length}</span></h2><div class="karten">${x.map(karte).join('')}</div>`:''}).join('');
  else t.innerHTML='<div class="karten">'+l.map(karte).join('')+'</div>' }
const tog=(a,v)=>{const i=a.indexOf(v); i<0?a.push(v):a.splice(i,1)};
function tabs(){ const n=anzFilter(), z=seite==='z', k=seite==='k', b=(t,an,ic,tx)=>`<button class="${an?'an':''}" data-t="${t}"${an?' aria-current="page"':''}>${ic}${tx}</button>`;
  $('#tabs').innerHTML=b('r',!z&&!k&&!nurFav,IC.buch,'Rezepte')+b('z',z,IC.zut,'Zutaten')+b('k',k,IC.rechn,'Rechner')+b('f',false,IC.filter,'Filter'+(n?'<em>'+n+'</em>':''))+b('v',!z&&!k&&nurFav,IC.herz(0),'Favoriten');
  $('#tabs').onclick=e=>{const t=e.target.closest('button')?.dataset.t; if(!t)return; if(t==='f'){if(seite==='z'||seite==='k'){seite='r';listeZeichnen();scrollTo(0,0)}filterSheet();return} seite=t==='z'?'z':t==='k'?'k':'r'; if(t!=='z'&&t!=='k')nurFav=t==='v'; listeZeichnen();scrollTo(0,0)} }

/* ---------- Sheets ---------- */
let zuletzt=null;
function sheet(html,oben){ ende(); if($('#sheet').hidden) zuletzt=document.activeElement; const s=$('#sheet'); s.className=oben?'oben':''; s.innerHTML='<div class="sh" role="dialog" aria-modal="true">'+html+'</div>'; s.hidden=false; document.body.style.overflow='hidden'; s.onclick=e=>{if(e.target===s)zu()}; $$('[data-zu]',s).forEach(b=>b.onclick=zu)}
const ende=()=>{const f=beimZu;beimZu=null;f?.()};
function zu(){ ende(); $('#sheet').hidden=true; document.body.style.overflow=''; zuletzt?.isConnected&&zuletzt.focus?.({preventScroll:true}) }
addEventListener('keydown',e=>{if(e.key==='Escape')zu()});
function filterSheet(){
  const ch=(g,v,t,a)=>`<button class="chip ${a?'an':''}" data-g="${g}" data-v="${esc(v)}" aria-pressed="${!!a}">${esc(t)}</button>`;
  const mal=()=>{ const kc=[200,300,400,600],ew=[20,30,40,50];
   const st=$('.sh')?.scrollTop||0;
   const h=`<div class="shk"><h2>Filter</h2><button id="fr">Zurücksetzen</button></div>
   <h3>Kategorie</h3><div class="umbruch">${KATS.map(k=>ch('kat',k,k,F.kat===k)).join('')}</div>
   <h3>Kalorien pro Portion bzw. Stück</h3><div class="umbruch">${kc.map(k=>ch('kcal',k,'bis '+k,F.kcal===k)).join('')}</div>
   <div class="eing">oder bis <input class="feld" id="fk" inputmode="numeric" aria-label="Kalorien höchstens" value="${F.kcal&&!kc.includes(F.kcal)?F.kcal:''}"> kcal</div>
   <h3>Eiweiß pro Portion bzw. Stück</h3><div class="umbruch">${ew.map(k=>ch('ew',k,'ab '+k+' g',F.ew===k)).join('')}</div>
   <div class="eing">oder ab <input class="feld" id="fe" inputmode="numeric" aria-label="Eiweiß mindestens" value="${F.ew&&!ew.includes(F.ew)?F.ew:''}"> g</div>
   <h3>Enthält Zutat</h3><div class="umbruch">${ZUT.map(k=>ch('zut',k,k==='Ei'?'Eier':k,F.zut.includes(k))).join('')}</div>
   <h3>Art & Zubereitung</h3><div class="umbruch">${TAGS.map(k=>ch('tags',k,k==='Thermomix'?'Thermomix TM6':k,F.tags.includes(k))).join('')}</div>
   <h3>Sortieren</h3><div class="umbruch">${[['kat','Kategorie / A–Z'],['kcal','Wenig kcal'],['ew','Viel Eiweiß'],['neu','Neueste']].map(([v,t])=>ch('sort',v,t,F.sort===v)).join('')}</div>
   <button class="gross" id="fok"></button>`;
   if($('#sheet').hidden) sheet(h); else $('.sh').innerHTML=h; $('.sh').scrollTop=st;
   const nr=()=>{const n=gefiltert().length;$('#fok').textContent=n===1?'1 Rezept anzeigen':n+' Rezepte anzeigen'}; nr();
   $('#fok').onclick=()=>{zu();scrollTo(0,0)}; $('#fr').onclick=()=>{F={...LEER,tags:[],zut:[],q:F.q};neu()};
   $('#fk').oninput=e=>{F.kcal=Math.max(0,zahl(e.target.value)||0);$$('[data-g=kcal]').forEach(b=>b.classList.toggle('an',+b.dataset.v===F.kcal));nr();ergebnis();tabs()};
   $('#fe').oninput=e=>{F.ew=Math.max(0,zahl(e.target.value)||0);$$('[data-g=ew]').forEach(b=>b.classList.toggle('an',+b.dataset.v===F.ew));nr();ergebnis();tabs()};
   $('.sh').onclick=e=>{const b=e.target.closest('[data-g]'); if(!b)return; const {g,v}=b.dataset;
     if(g==='kat')F.kat=F.kat===v?'':v; else if(g==='kcal'||g==='ew')F[g]=F[g]===+v?0:+v; else if(g==='sort')F.sort=v; else tog(F[g],v); neu()} };
  const neu=()=>{mal();ergebnis();tabs()}; mal() }

/* ---------- Meine Notizen (je Rezept auf dem Gerät gespeichert, löschen nur mit Bestätigung) ---------- */
let NT=lies('rz.notizen',{}); if(!NT||typeof NT!=='object'||Array.isArray(NT)) NT={};
const notizVon=id=>typeof NT[id]==='string'?NT[id]:'';
let notizTimer=0, notizOffen=null; // notizOffen: {id, text} = getippter Text, der noch nicht gespeichert ist
function notizJetzt(){ clearTimeout(notizTimer); if(!notizOffen)return; const {id,text}=notizOffen; notizOffen=null; if(!text.trim())return; NT[id]=text; merk('rz.notizen',NT); notizStand(id) }
function notizStand(id){ const st=$('#nst'); if(!st||akt?.r.id!==id)return; const hat=!!notizVon(id), leer=!$('#nt').value.trim();
  st.textContent=hat?(leer?'':'✓ Gespeichert'):'Wird beim Tippen automatisch gespeichert'; st.classList.toggle('ok',hat&&!leer);
  $('#nweg').hidden=!hat; $('#nwl').hidden=!(hat&&leer) }
function notizEinrichten(r){ const t=$('#nt'); if(!t)return; t.value=notizVon(r.id); notizStand(r.id);
  const wachsen=()=>{t.style.height='auto'; t.style.height=Math.max(118,t.scrollHeight+2)+'px'}; wachsen();
  t.oninput=()=>{ wachsen(); notizJetzt(); if(t.value.trim()){ notizOffen={id:r.id,text:t.value}; notizTimer=setTimeout(notizJetzt,400); const st=$('#nst'); st.textContent='Speichert …'; st.classList.remove('ok'); $('#nwl').hidden=true } else notizStand(r.id) };
  t.onblur=()=>{ notizJetzt(); notizStand(r.id) };
  $('#nweg').onclick=()=>{ notizJetzt(); if(!notizVon(r.id))return; t.blur();
    sheet('<div class="shk"><h2>Notiz löschen?</h2></div><p class="fuss" style="font-size:15px;margin:6px 0 0">Deine Notiz zu „'+esc(r.titel)+'“ wird endgültig gelöscht.</p><div class="zweier" style="margin-top:18px"><button class="zweit" id="nn" data-zu>Abbrechen</button><button class="zweit rot" id="nj">Löschen</button></div>');
    $('#nj').onclick=()=>{ delete NT[r.id]; merk('rz.notizen',NT); notizOffen=null; clearTimeout(notizTimer); zu(); t.value=''; t.style.height=''; wachsen(); notizStand(r.id); toast('Notiz gelöscht') } } }
addEventListener('pagehide',notizJetzt); document.addEventListener('visibilitychange',()=>{if(document.hidden)notizJetzt()});
addEventListener('hashchange',notizJetzt);

/* ---------- Detail ---------- */
let akt=null; // {r, zeile} aktives Rezept, zuletzt geänderte Zutat
function detail(id){ const r=R(id); if(!r){location.replace('#/');return}
  akt={r,i:null,seg:0}; let z=Z(r); const el=$('#detail'); $('#liste').hidden=$('#tabs').hidden=true; el.hidden=false;
  const info=r.info.filter(x=>!/^(ca\. )?\d+ (Portion|Portionen|Burger|Stück|Rollen|Bites|Bagels|Brezeln|Mini-Pizzen|Burritos|Quesadillas|Bowl)$/.test(x)&&!/^Thermomix/.test(x));
  el.innerHTML=`<div class="hero">${r.foto?`<img src="fotos/${r.foto}" alt="${esc(r.titel)}">`:''}</div>
  <button class="rund zur" aria-label="Zurück">${IC.zur}</button><button class="rund fav"></button>
  <div class="blatt"><h1 lang="de">${esc(r.titel)}</h1><p class="meta">${info.map(esc).join(' · ')}</p>
  <div class="tags">${[r.kategorie,...r.tags].map(t=>'<span class="tag">'+esc(t==='Thermomix'?'Thermomix TM6':t)+'</span>').join('')}</div>
  ${r.varianten?`<h2 class="ab" style="margin-top:18px">Variante</h2><div class="umbruch" id="var">${r.varianten.map((v,i)=>'<button class="chip" data-i="'+i+'">'+esc(v.titel)+'</button>').join('')}</div><p class="fuss" id="vt"></p>`:''}
  <div class="naehr" id="naehr" aria-live="polite"></div>
  <div class="box"><div class="port"><b>${esc(r.portionen.mehrzahl)}</b><div class="step"><button id="pm" aria-label="Weniger">−</button><input id="pn" inputmode="decimal" aria-label="Anzahl ${esc(r.portionen.mehrzahl)}"><button id="pp" aria-label="Mehr">+</button></div></div><div id="ph"></div></div>
  <div class="box"><div class="zk"><h2>Zutaten</h2><span id="zr"></span></div><p class="fuss" style="margin:0 0 8px">Name antippen: weglassen, bei <b class="tau">⇄</b> auch ersetzen. Unter der Zutat kannst du bei <b class="tau">⇄ Auswahl</b> direkt eine andere Sorte wählen.</p><div id="zl"></div><button class="plus" id="neu">+ Zutat hinzufügen</button><button class="scanb" id="nscan">${IC.scan} Zutat scannen</button><button class="fddb" id="fddb">${IC.teilen} An FDDB senden</button><p class="fuss fddbh">Öffnet das Teilen-Menü mit dem aktuellen Stand (Mengen, Änderungen, Portionen) zum Einfügen in den Chat.</p></div>
  <div class="box" id="werte"></div>
  <h2 class="ab">Zubereitung</h2><div id="zb"></div>
  ${r.tipps?.length?'<h2 class="ab">Tipps</h2><div class="box"><ul class="tipps">'+r.tipps.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul></div>':''}
  <h2 class="ab">Meine Notizen</h2><div class="box notiz"><textarea id="nt" rows="4" maxlength="5000" placeholder="Eigene Infos, Tipps oder Sonstiges …" aria-label="Meine Notizen" enterkeyhint="done"></textarea>
  <p class="nwarn" id="nwl" hidden>Das Feld ist leer. Deine gespeicherte Notiz bleibt erhalten, bis du „Löschen“ antippst und bestätigst.</p>
  <div class="nfuss"><span class="nst" id="nst" role="status" aria-live="polite"></span><button class="nweg" id="nweg" hidden>Löschen</button></div></div>
  <p class="fuss">Nährwerte sind Schätzwerte.</p></div>`;
  $('.zur').onclick=()=>{ if(history.state?.ausListe) history.back(); else location.hash='#/' };
  const h=$('.fav'); const hz=()=>{const a=favs.has(id);h.innerHTML=IC.herz(a);h.classList.toggle('an',a);h.setAttribute('aria-label',a?'Aus Favoriten entfernen':'Zu Favoriten');h.setAttribute('aria-pressed',a)}; hz();
  h.onclick=()=>{favs.has(id)?favs.delete(id):favs.add(id);merk('rz.favs',[...favs]);hz();toast(favs.has(id)?'Zu Favoriten hinzugefügt':'Aus Favoriten entfernt')};
  const port=n=>{z=Z(r); if(!(n>0)||n>999)return; z.f*=n/z.n; z.n=n; glatt(r,z); akt.i=null; setZ(r,z); auffrischen()};
  $('#pm').onclick=()=>{const n=Z(r).n; port(n>1?Math.ceil(n)-1:n)}; $('#pp').onclick=()=>port(Math.floor(Z(r).n)+1);
  const pn=$('#pn'); pn.onfocus=()=>pn.select(); pn.oninput=()=>port(zahl(pn.value)); pn.onblur=()=>auffrischen(); pn.onkeydown=e=>{if(e.key==='Enter')pn.blur()};
  if(r.varianten) $('#var').onclick=e=>{const b=e.target.closest('button'); if(!b)return; z=Z(r); z.v=+b.dataset.i; setZ(r,z); akt.i=null; zutatenZeichnen(); auffrischen()};
  $('#fddb').onclick=()=>fddbSenden(r);
  $('#neu').onclick=()=>zutatSheet(r); $('#nscan').onclick=()=>scanSheet(p=>zutatSheet(r,p),'Für dieses Rezept verwenden');
  zutatenZeichnen(); auffrischen(); notizEinrichten(r); scrollTo(0,0) }
// Rundungsreste wegräumen, damit "zurück auf Original" wirklich exakt 1 ergibt
function glatt(r,z){ if(Math.abs(z.f-1)<1e-9) z.f=1; if(Math.abs(z.n-r.portionen.anzahl)<1e-9) z.n=r.portionen.anzahl }
function zutatenZeichnen(){ const {r}=akt, z=Z(r); let g, h='';
  zutaten(r,z.v).forEach((x,i)=>{ if(x.gruppe!==g){g=x.gruppe; if(g)h+='<h3 class="gr">'+esc(g)+'</h3>'; else if(i)h+='<h3 class="gr">Außerdem</h3>'}
    const a=aenderung(z,x), aus=a?.art==='aus', editierbar=!aus&&(a||x.menge&&!x.fix&&!x.mengeBis), nm=a?.t?a.t.db:x.name;
    h+=`<div class="z${aus?' aus':a?' neu':''}" data-i="${i}"><div class="n" role="button" tabindex="0" aria-label="${esc(nm)}: ${tauschbar(x)?'ersetzen oder weglassen':'weglassen'}"><span class="nm">${esc(nm)}</span>${tauschbar(x)&&!aus?' <b class="tau">⇄</b>':''}${hauptVon(r,z.v)?.k===x.k?'<em class="hz">bestimmt die Gesamtmenge</em>':''}<small></small></div>${editierbar?`<label class="m"><input inputmode="decimal" enterkeyhint="done" autocomplete="off" aria-label="Menge ${esc(nm)}"><span></span></label>`:'<div class="f"></div>'}${a?`<button class="weg rk" aria-label="${esc(x.name)} zurücksetzen">↺</button>`:''}</div>` 
    if(!aus){ const l=auswahlListe(x,z); if(l.length>1){ const akt_=a?.t?a.t.db:x.nw.db;
      if(x.frischwahl) h+=`<div class="fwahl" data-i="${i}" role="group" aria-label="Frischkäse wählen"><span>Frischkäse:</span>${l.map(d=>`<button type="button" data-db="${esc(d)}" class="${d===akt_?'an':''}" aria-pressed="${d===akt_}">${esc(auswahlName(d))}</button>`).join('')}</div>`;
      else h+=`<div class="fwahl swahl" data-i="${i}"><label><span>⇄ Auswahl:</span><select data-wahl aria-label="${esc(x.name)}: Sorte oder Variante wählen">${l.map(d=>`<option value="${esc(d)}"${d===akt_?' selected':''}>${esc(auswahlName(d))}</option>`).join('')}</select></label></div>` } } });
  if(z.extra.length) h+='<h3 class="gr">Selbst hinzugefügt</h3>'+z.extra.map(x=>`<div class="z eig" data-x="${esc(x.id)}"><div class="n">${esc(x.name)}<small></small></div><label class="m"><input inputmode="decimal" enterkeyhint="done" autocomplete="off" aria-label="Menge ${esc(x.name)}"><span>${esc(x.einheit)}</span></label><button class="weg" aria-label="${esc(x.name)} entfernen">✕</button></div>`).join('');
  const l=$('#zl'); l.innerHTML=h;
  $$('input',l).forEach(inp=>{ const row=inp.closest('.z');
    let f0=1,i0=null,m0=0,e0={}; inp.onfocus=()=>{ const z=Z(r); f0=z.f; i0=akt.i; e0={...z.einzeln}; m0=z.extra.find(x=>x.id===row.dataset.x)?.menge; $('.nein',row)?.remove(); inp.select() }; inp.onkeydown=e=>{if(e.key==='Enter')inp.blur()};
    inp.oninput=()=>{ const v=zahl(inp.value), z=Z(r); if(v>1e5) return;
      if(!(v>0)){ // leer oder 0: andere Zutaten nicht mitziehen
        if(row.dataset.x) z.extra.find(x=>x.id===row.dataset.x).menge=m0; else { z.f=f0; z.einzeln={...e0}; akt.i=i0 }
        setZ(r,z); auffrischen(inp); return }
      if(row.dataset.x){ const x=z.extra.find(x=>x.id===row.dataset.x); x.menge=v/z.f }   // eigene Zutat: nur sie selbst
      else { const x=zutaten(r,z.v)[+row.dataset.i], m=(aenderung(z,x)?.t||x).menge;
        if(istHaupt(r,z,x)) z.f=v/m;   // Hauptzutat: alles proportional, einzeln geänderte Zutaten behalten ihr Verhältnis
        else { const q=v/(m*z.f); z.einzeln={...z.einzeln}; if(Math.abs(q-1)<1e-9) delete z.einzeln[x.k]; else z.einzeln[x.k]=q }   // andere Zutat: nur sie selbst
        glatt(r,z); akt.i=+row.dataset.i }
      setZ(r,z); auffrischen(inp) };
    inp.onblur=()=>{ if(inp.value.trim()===''||zahl(inp.value)!==0) return auffrischen();
      if(row.dataset.x) return $('.weg',row).click();
      const x=zutaten(r,Z(r).v)[+row.dataset.i]; if(x.weg===true) return weglassen(r,x);
      auffrischen(); $('.nein',row)?.remove(); row.insertAdjacentHTML('beforeend','<div class="warn nein" role="alert">⚠ '+esc(nichtWeg(x))+'</div>') } });
  $$('.z[data-i]',l).forEach(row=>{ const x=()=>zutaten(r,Z(r).v)[+row.dataset.i], n=$('.n',row);
    n.onclick=()=>aendernSheet(r,x()); n.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();n.click()}};
    const b=$('.rk',row); if(b) b.onclick=()=>zurueck(r,x()) });
  $$('.fwahl button',l).forEach(b=>b.onclick=()=>{ const x=zutaten(r,Z(r).v)[+b.closest('.fwahl').dataset.i], z=Z(r), d=b.dataset.db; if((z.tausch[x.k]?.db||x.nw.db)===d&&!z.aus.includes(x.k)) return;
    auswahlSetzen(r,x,d) });
  $$('.swahl select',l).forEach(s=>s.onchange=()=>{ const x=zutaten(r,Z(r).v)[+s.closest('.swahl').dataset.i]; auswahlSetzen(r,x,s.value) });
  $$('.eig .weg',l).forEach(b=>b.onclick=()=>{ const z=Z(r), id=b.closest('.z').dataset.x, x=z.extra.find(x=>x.id===id); z.extra=z.extra.filter(x=>x.id!==id); setZ(r,z); zutatenZeichnen(); auffrischen(); toast('„'+x.name+'“ entfernt') }) }
function auffrischen(fokus){ const {r}=akt; pwRunden(r,Z(r),fokus); const z=Z(r), n0=r.portionen.anzahl, pf=z.f*n0/z.n, neu=z.f!==1||z.n!==n0||z.aus.length||Object.keys(z.tausch).length||einzelnGesetzt(z);
  const add={kcal:0,eiweiss:0,kh:0,fett:0}, geae=[], offen=[];
  if(document.activeElement!==$('#pn')) $('#pn').value=de(z.n,2);
  zutaten(r,z.v).forEach((x0,i)=>{ const a=aenderung(z,x0), x=a?.t?{...x0,...a.t,zusatz:'',ca:false,mengeBis:0,fix:false}:x0; const row=$('.z[data-i="'+i+'"]'), q=qVon(z,x0), f=(x.fix?1:z.f)*q, hz=istHaupt(r,z,x0); row.classList.toggle('akt',akt.i===i&&(hz?z.f!==1:Math.abs(q-1)>1e-9)); row.classList.toggle('einzeln',!hz);
    const s=$('small',row), extra=[x.zusatz?marken(x.zusatz,z.f*q,pf*q):'',x.optional?'optional':''].filter(Boolean).join(', '); s.innerHTML=extra; s.hidden=!extra; s.className='';
    if(!a&&Math.abs(q-1)>1e-9){ // einzeln geändert: nur die Differenz dieser Zutat verrechnen
      const w=zutatNW(z,x0); s.hidden=false; geae.push((aenderung(z,x0)?.t?.db||x0.name)+' einzeln geändert');
      if(w){ NK.forEach(k=>add[k]+=w[k]*z.f*(q-1)); s.className='ok'; s.textContent='einzeln geändert · '+(basis(r,z.v)?'gesamt '+diffTxt(Object.fromEntries(NK.map(k=>[k,w[k]*(q-1)])),z.f):'Menge im Original: '+mengeTxt(x0.menge,x0.einheit)+' '+einh(x0.einheit,x0.menge)) }
      else if(x0.ohneNw){ s.className='ok'; s.textContent='einzeln geändert · Nährwerte bleiben gleich' }
      else { offen.push(x0.name); s.className='un'; s.textContent='einzeln geändert · '+(basis(r,z.v)?'⚠ Nährwerte konnten nicht angepasst werden':'') } }
    if(a){ s.hidden=false; geae.push(a.t?a.t.db+' statt '+x0.name:x0.name+' weggelassen'); if(a.d) NK.forEach(k=>add[k]+=a.d[k]*z.f*(a.art==='aus'?q:1));
      if(a.t&&Math.abs(q-1)>1e-9){ const w=zutatNW(z,x0); if(w) NK.forEach(k=>add[k]+=w[k]*z.f*(q-1)); geae.push(a.t.db+' einzeln geändert') }
      const wert=!basis(r,z.v)?'':a.d?' · '+diffTxt(a.d,z.f*(a.art==='aus'?q:1)):x0.ohneNw?' · Nährwerte bleiben gleich':' · ⚠ Nährwerte konnten nicht angepasst werden';
      if(!a.d&&!x0.ohneNw&&basis(r,z.v)){offen.push(x0.name);s.className='un'} else s.className='ok';
      s.textContent=(a.t?'statt '+x0.name:'weggelassen')+wert }
    if(a?.art==='aus'){ $('.f',row).textContent='0'+(x0.menge?' '+einh(x0.einheit,2):''); return }
    if(x.menge){ const v=x.menge*f; const inp=$('input',row);
      if(inp){ if(inp!==fokus) inp.value=eingTxt(v,x.einheit); $('.m span',row).textContent=einh(x.einheit,v); inp.style.width=Math.max(34,Math.min(92,inp.value.length*10.5+8))+'px' }
      else $('.f',row).textContent=(x.ca?'ca. ':'')+mengeTxt(v,x.einheit)+(x.mengeBis?'–'+mengeTxt(x.mengeBis*f,x.einheit):'')+' '+einh(x.einheit,x.mengeBis?x.mengeBis*f:v) } });
  let ohne=0,mit=0;
  z.extra.forEach(x=>{ const row=$('.z[data-x="'+CSS.escape(x.id)+'"]'), v=extraNW(x,z.f), s=$('small',row), inp=$('input',row);
    if(inp!==fokus) inp.value=eingTxt(x.menge*z.f,x.einheit); inp.style.width=Math.max(34,Math.min(92,inp.value.length*10.5+8))+'px';
    if(v.grund){ohne++; s.className='un'; s.textContent='⚠ '+v.grund+' · nicht mitgezählt'} else {mit++; NK.forEach(k=>add[k]+=v[k]); s.className='ok'; s.textContent='+ '+kc(v.kcal)+' kcal · '+gr(v.eiweiss)+' g Eiweiß'} });
  // Nährwerte
  const b=basis(r,z.v), P={},G={}; let hatNW=!!b;
  // Pro Portion aus den Portionswerten (wie Liste/Filter). Gesamt immer = pro Portion × Portionszahl,
  // damit beide Kästen zusammenpassen. Die gespeicherten Gesamtwerte sind oft unabhängig gerundet
  // (z. B. 45 g Eiweiß pro Burrito, aber 179 g gesamt bei 4) und würden sonst bei 1 Portion abweichen.
  if(b){ for(const k in b.portion){ P[k]=mal(b.portion[k],pf) } NK.forEach(k=>{P[k]=null0(plus(P[k],add[k]/z.n))}); for(const k in P) G[k]=mal(P[k],z.n) }
  const ein=r.portionen.einheit;
  const kachel=(titel,o,c)=>`<div class="nz ${c}"><h2>${titel}</h2>${[['kcal','kcal',kc(o.kcal)],['eiweiss','Eiweiß',gr(o.eiweiss)+' g'],['kh','Kohlenh.',gr(o.kh)+' g'],['fett','Fett',gr(o.fett)+' g']].map(([k,t,v])=>`<div class="${k==='eiweiss'?'p':''}"><b${v.length>7?' style="font-size:13.5px"':''}>${v}</b><span>${t}</span></div>`).join('')}</div>`;
  $('#naehr').innerHTML=hatNW?kachel('Pro '+esc(ein),P,'')+kachel('Gesamt <small>für '+esc(de(z.n,2)+' '+(z.n>1?r.portionen.mehrzahl:ein))+'</small>',G,'ges'):'<div class="leerw">Nährwerte nicht angegeben</div>';
  const w=r.weiterePortion, zl=(t,f,o,c)=>`<tr class="${c||''}"><td>${t}</td>${NK.map(k=>'<td>'+(k==='kcal'?kc:gr)(mal(o[k],f))+(k==='kcal'?'':' g')+'</td>').join('')}</tr>`;
  $('#werte').innerHTML=`<div class="zk"><h2>Nährwerte</h2></div>`+(hatNW?`<table class="werte"><tr><th></th><th>kcal</th><th>Eiweiß</th><th>KH</th><th>Fett</th></tr>${zl('Pro '+esc(ein),1,P)}${w?zl('Pro '+esc(w.name),w.faktor,P):''}${zl('Gesamt',1,G)}</table>
   ${P.gesFett!=null?`<p class="fuss">Pro ${esc(ein)}: ${gr(P.gesFett)} g gesättigte Fettsäuren${P.ballast!=null?', '+gr(P.ballast)+' g Ballaststoffe':''}${mit||geae.length?' (Originalrezept, ohne deine Änderungen)':''}</p>`:''}`:'<p class="fuss">Für dieses Rezept sind keine Nährwerte angegeben.</p>')
   +(geae.length?`<p class="fuss"><b>Geändert:</b> ${esc(geae.join(', '))}.${hatNW?' Von den Originalwerten wurde nur der Unterschied dieser Zutaten verrechnet.':''}</p>`:'')+(offen.length&&hatNW?`<div class="warn">⚠ Nährwerte nicht angepasst für: ${esc(offen.join(', '))}. Dafür fehlt eine eindeutige Zuordnung oder Menge.</div>`:'')
   +(mit?`<p class="fuss">${mit===1?'1 eigene Zutat ist':mit+' eigene Zutaten sind'} mit Richtwerten eingerechnet.</p>`:'')+(ohne?`<div class="warn">⚠ ${ohne===1?'1 eigene Zutat ist':ohne+' eigene Zutaten sind'} nicht mitgezählt. Die echten Werte liegen höher.</div>`:'');
  // Hinweis bei geänderter Portionsgröße
  const soll=z.f*n0; $('#ph').innerHTML=Math.abs(soll-z.n)>.02*z.n?`<div class="hinw"><span>Die Menge reicht für ca. ${de(soll,1)} normale ${esc(soll>1?r.portionen.mehrzahl:ein)}.</span><button>So aufteilen</button></div>`:'';
  const pb=$('#ph button'); if(pb)pb.onclick=()=>{const z=Z(r);z.n=Math.round(soll*10)/10||soll;setZ(r,z);auffrischen()};
  $('#zr').innerHTML=neu?'<button>Zurücksetzen</button>':'<small>Menge antippen zum Ändern</small>';
  const rb=$('#zr button'); if(rb)rb.onclick=()=>{const z=Z(r);z.f=1;z.n=n0;z.aus=[];z.tausch={};z.einzeln={};akt.i=null;setZ(r,z);zutatenZeichnen();auffrischen();toast(z.extra.length?'Originalrezept – eigene Zutaten bleiben dabei':'Originalrezept wiederhergestellt')};
  if(r.varianten){ $$('#var button').forEach((b,i)=>{b.classList.toggle('an',i===z.v);b.setAttribute('aria-pressed',i===z.v)}); const t=r.varianten[z.v].text; $('#vt').textContent=t||''; $('#vt').hidden=!t }
  // Schritte
  const zb=r.zubereitung, seg=zb[akt.seg], schritte=schritteHtml(r,z,seg,pf);
  $('#zb').innerHTML=(zb.length>1?'<div class="seg">'+zb.map((x,i)=>'<button class="'+(i===akt.seg?'an':'')+'" data-i="'+i+'">'+esc(x.titel)+'</button>').join('')+'</div>':'')
   +(z.f!==1?'<div class="hinw" style="margin:0 0 10px"><span>Mengen in den Schritten sind angepasst. Back- und Garzeiten gelten für das Originalrezept.</span></div>':'')
   +(z.extra.length?'<div class="hinw" style="margin:0 0 10px"><span>Selbst hinzugefügte Zutaten stehen oben in der Zutatenliste.</span></div>':'')
   +seg.schritte.map((s,i)=>`<div class="schritt"><i>${i+1}</i><div>${schritte[i]}${zb.length<2&&s.tm===true?'<br><span class="tm">Thermomix TM6</span>':zb.length<2&&s.tm===false?'<br><span class="tm o">ohne Thermomix</span>':''}</div></div>`).join('');
  if(zb.length>1)$('#zb .seg').onclick=e=>{const b=e.target.closest('button');if(b){akt.seg=+b.dataset.i;auffrischen()}} }

/* ---------- Zubereitungsschritte: getauschte Namen & aktuelle Mengen live anzeigen ---------- */
const ST_STOP=new Set(['mit','und','oder','fuer','für','zum','zur','nach','aus','von','vom','der','die','das','den','dem','des','ein','eine','einen','einem','einer','etwas','ca','optional','natur','light','roh','gegart','gekocht','frisch','frische','creme','sauce','soße','sosse','masse','teig','boden','topping','füllung','fuellung','gewürze','gewuerze','kräuter','kraeuter','mix','basis','wasser','wahl','geschmack','portion','portionen','stück','stueck','scheibe','scheiben','dose','packung','prise','groß','klein','normal','normale']);
const ST_LEAD=/^(?:fettfrei\w*|fettarm\w*|ungesüßt\w*|zart\w*|frisch\w*|gefroren\w*|kalt\w*|warm\w*|weich\w*|normal\w*|klein\w*|groß\w*|gerieben\w*|gehackt\w*|passiert\w*|stückig\w*|flüssig\w*|mager\w*|salzarm\w*|zuckerreduziert\w*|schwarz\w*|weiß\w*|rot\w*|gelb\w*|grün\w*|grob\s+gemahlen\w*|fein\s+gewürfelt\w*|mild\w*|stark\w*|getrocknet\w*|gekocht\w*|geschnitten\w*|tk-|light-|light\s+|lidl\s+|milbona\s+|esn\s+designer\s+|esn\s+|more\s+|ja!\s+|k-classic\s+|edeka\s+bio\s+|grafschafter\s+)\s*/i;
const ST_TRAIL=/\s+(?:light|natur|roh|gegart|gekocht|frisch|fettarm|fettfrei|ungesüßt|vom\s+lidl|nach\s+wahl|nach\s+geschmack|zum\s+\S+(?:\s+\S+)?|für\s+\S+(?:\s+\S+)?|im\s+eigenen\s+saft|in\s+dünnen\s+scheiben|\d+(?:[.,]\d+)?\s*%)$/i;
const ST_UNIT='(?:g|ml|EL|TL|Stück|Scheiben?|Prisen?|Dosen?|Pck\\.|Packung(?:en)?|Scoops?|Cups?|Becher|Zehen?)';
const ST_PREP='(?:(?:fein|grob)\\s+)?(?:gewürfelte[rnms]?|gehackte[rnms]?|geriebene[rnms]?|geschälte[rnms]?|geschnittene[rnms]?|zerdrückte[rnms]?|geschmolzene[rnms]?)\\s+';
const escRe=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\/* ---------- An FDDB senden:');

function zutatBegriffe(x){
  const out=new Map();
  const add=(t,prio)=>{ const s=String(t||'').trim().replace(/\s+/g,' '); if(s.length<2) return;
    const low=s.toLowerCase(); if(ST_STOP.has(low)&&low!=='wasser') return;
    if(low==='wasser'&&!/wasser/i.test(x.name||'')&&x.nw?.db!=='Wasser') return;
    if(!out.has(low)||out.get(low)<prio) out.set(low,prio) };
  const clean=s=>String(s||'').replace(/\([^)]*\)/g,'').replace(/^etwas\s+/i,'').replace(/,.*$/,'').trim();
  const base=clean(x.name); add(base,100);
  let t=base; for(let i=0;i<3;i++){ const n=t.replace(ST_TRAIL,'').trim(); if(n===t) break; t=n; add(t,90-i*5) }
  let t2=t; for(let i=0;i<3;i++){ const n=t2.replace(ST_LEAD,'').trim(); if(n===t2||!n) break; t2=n; add(t2,80-i*5) }
  let t3=base; for(let i=0;i<3;i++){ const n=t3.replace(ST_LEAD,'').trim(); if(n===t3||!n) break; t3=n; add(t3,75-i*5) }
  const d=x.nw?.db?dbVon(x.nw.db):null;
  if(d){ add(clean(d.name),70); (d.alias||[]).forEach(al=>add(clean(al),60)) }
  for(const term of [...out.keys()]){
    if(/joghurt$/i.test(term)) add('Joghurt',45);
    if(/kakaopulver|backkakao/i.test(term)){ add('Kakaopulver',65); add('Backkakao',65); add('Kakao',50) }
    if(/proteinpulver|\bwhey\b/i.test(term)){ add('Proteinpulver',55); add('Whey',50) }
    if(/hähnchenbrust/i.test(term)){ add('Hähnchenwürfel',60); add('Hähnchenstreifen',60); add('Hähnchenbrust',60); add('Hähnchen',50) }
    if(/rinderhack|hackfleisch/i.test(term)){ add('Hackfleisch',55); add('Rinderhackfleisch',60); add('Rinderhack',60); add('Hack',45) }
    if(/knoblauchzehe/i.test(term)){ add('Knoblauchzehen',60); add('Knoblauchzehe',60); add('Knoblauch',50) }
    if(/streukäse|light-käse/i.test(term)){ add('Streukäse',60); add('Light-Streukäse',70); add('Light-Käse',70); add('Käse',30) }
    if(/mozzarella/i.test(term)) add('Mozzarella',55);
    if(/cheddar/i.test(term)){ add('Cheddar',55); add('Käse',25) }
    if((/frischkäse/i.test(term)||/exquisa/i.test(term))&&!/körnig/i.test(base)) add('Frischkäse',55);
    if(/körniger frischkäse|hüttenkäse/i.test(base)){ add('körnigen Frischkäse',75); add('körnigem Frischkäse',75); add('körniger Frischkäse',75); add('Hüttenkäse',65) }
    if(/kochsahne|creme fine/i.test(term)){ add('Kochsahne',60); add('Creme Fine',65); add('Sahne',45) }
    if(/tortilla|wrap/i.test(term)){ add('Tortillas',60); add('Tortilla',60); add('Wraps',60); add('Wrap',60) }
    if(/brötchen/i.test(term)) add('Brötchen',50);
    if(/blaubeeren|heidelbeeren/i.test(term)){ add('Blaubeeren',60); add('Heidelbeeren',60) }
    if(/erdbeeren/i.test(term)) add('Erdbeeren',60);
    if(/himbeeren/i.test(term)) add('Himbeeren',60);
    if(/zitrone$/i.test(term)){ add('Zitronensaft',50); add('Zitrone',55) }
    if(/olivenöl|rapsöl|kokosöl|sesamöl/i.test(term)) add('Öl',35);
    if(/butterkeks/i.test(term)){ add('Kekse',40); add('Butterkekse',55) }
    if(/brühe-?pulver/i.test(term)) add('Brühepulver',60);
    if(/^eier?$|^ei \(/i.test(term)){ add('Eier',55); add('Ei',50) }
    if(/kartoffel/i.test(term)){ add('Kartoffelwürfel',55); add('Kartoffeln',55); add('Kartoffel',50) }
    if(/zwiebel/i.test(term)){ add('Zwiebeln',55); add('Zwiebel',55) }
    if(/karotte/i.test(term)){ add('Karotten',55); add('Karotte',55) }
    if(/gurke/i.test(term)){ add('Salatgurke',60); add('Gurke',55) }
    if(/süße/i.test(term)) add('Süße',45);
    if(/milch$/i.test(term)&&!/mandel|kokos|kondens|butter/i.test(term)) add('Milch',45);
    if(/mandelmilch/i.test(term)) add('Mandelmilch',65);
    if(/spätzle|knöpfle/i.test(term)){ add('Spätzle',55); add('Knöpfle',55) }
    if(/kokosraspeln/i.test(term)){ add('Kokosraspeln',65); add('Raspeln',40) }
    if(/protein-?pudding/i.test(term)){ add('Proteinpudding',60); add('Protein-Pudding',60); add('Pudding',50) }
    if(/salami/i.test(term)){ add('Puten-Salami',65); add('Salami',55) }
    if(/schinken/i.test(term)){ add('Kochschinken',60); add('Schinken',50) }
    if(/fusilli/i.test(term)){ add('Fusilli',65); add('Nudeln',45); add('Pasta',45) }
    else if(/nudeln|penne|spaghetti|rigatoni/i.test(term)){ add('Nudeln',45); add('Pasta',45) }
  }
  return [...out.entries()].map(([term,prio])=>({term,prio})) }

function schritteHtml(r,z,seg,pf){
  const zut=zutaten(r,z.v), termMap=new Map();
  zut.forEach(x=>{ zutatBegriffe(x).forEach(({term,prio})=>{ const l=termMap.get(term)||[]; l.push({x,prio}); termMap.set(term,l) }) });
  const allTerms=[...termMap.keys()].sort((a,b)=>b.length-a.length);
  const termsAlt=allTerms.map(escRe).join('|');
  const termRe=allTerms.length?new RegExp('(?<![A-Za-zÄÖÜäöüß-])('+termsAlt+')(?![A-Za-zÄÖÜäöüß-])','gi'):null;
  const combRe=allTerms.length
    ?new RegExp('(?:\\{(p:)?([\\d.]+)\\}(?:\\s+('+ST_UNIT+'))?\\s+('+ST_PREP+')?(?<![A-Za-zÄÖÜäöüß-])('+termsAlt+')(?![A-Za-zÄÖÜäöüß-]))|(?<![A-Za-zÄÖÜäöüß-])('+termsAlt+')(?![A-Za-zÄÖÜäöüß-])|\\{(p:)?([\\d.]+)\\}','gi')
    :/\{(p:)?([\d.]+)\}/g;
  const groups=[...new Set(zut.map(x=>x.gruppe).filter(Boolean))], seen=new Set();

  return seg.schritte.map(s=>{
    const text=s.text, lowText=text.toLowerCase(), gScore=new Map();
    groups.forEach(g=>{ let sc=0; g.toLowerCase().split(/[^a-zäöüß]+/).filter(w=>w.length>=4&&!ST_STOP.has(w)).forEach(w=>{ if(lowText.includes(w)) sc+=5 }); gScore.set(g,sc) });
    if(termRe){ for(const m of text.matchAll(termRe)){ const c=termMap.get(m[1].toLowerCase())||[], ug=new Set(c.map(o=>o.x.gruppe).filter(Boolean)); if(ug.size===1){ const g=[...ug][0]; gScore.set(g,(gScore.get(g)||0)+2) } } }

    const pick=(cands,bVal)=>{ if(cands.length===1) return cands[0].x;
      return [...cands].sort((a,b)=>{
        if(bVal!=null){ const af=a.x.menge&&bVal<=a.x.menge*1.05?1:0, bf=b.x.menge&&bVal<=b.x.menge*1.05?1:0; if(af!==bf) return bf-af }
        const ga=a.x.gruppe?(gScore.get(a.x.gruppe)||0):0, gb=b.x.gruppe?(gScore.get(b.x.gruppe)||0):0; if(ga!==gb) return gb-ga;
        if(a.prio!==b.prio) return b.prio-a.prio;
        return (seen.has(a.x.k)?1:0)-(seen.has(b.x.k)?1:0) })[0].x };

    const out=[]; let last=0;
    for(const m of text.matchAll(combRe)){
      const idx=m.index; if(idx>last) out.push(esc(text.slice(last,idx))); last=idx+m[0].length;
      const [full,p1,n1,u1,prep1,term1,term2,p3,n3]=m;
      if(n3!==undefined){ const b=+n3, v=b*(p3?pf:z.f); out.push(esc(v===b?de(b,2):mengeTxt(v,b>=5?'g':''))); continue }
      const isBrace=term1!==undefined, matched=isBrace?term1:term2, cands=termMap.get(matched.toLowerCase())||[];
      if(!cands.length){ out.push(esc(full)); continue }
      const x0=pick(cands,isBrace?+n1:undefined), a=aenderung(z,x0), isAus=a?.art==='aus', sw=a?.t||null, q=qVon(z,x0);
      const geae=!!sw||isAus||Math.abs(q-1)>1e-9||z.f!==1, disp=sw?sw.db:matched;

      if(isBrace){
        seen.add(x0.k);
        if(isAus){ out.push('<span class="sz aus">'+esc(matched)+' <span class="sm">weggelassen</span></span>'); continue }
        const b=+n1, bf=p1?pf:z.f; let val, unit;
        if(sw&&x0.menge>0&&!p1&&(!u1||u1.toLowerCase()===(x0.einheit||'').toLowerCase()||(['g','ml'].includes(u1)&&['g','ml'].includes(x0.einheit)))){
          val=sw.menge*(b/x0.menge)*bf*q; unit=einh(sw.einheit,val)
        } else { val=b*bf*q; unit=u1?einh(u1,val):'' }
        const mTxt=mengeTxt(val,unit)+(unit?' '+unit:'');
        out.push('<span class="sz'+(sw?' tau':'')+'"><span class="sm'+(geae?' neu':'')+'">'+esc(mTxt)+'</span> '+esc((prep1||'')+disp)+'</span>');
        continue }

      const before=text.slice(Math.max(0,idx-38),idx);
      const hasPlainQty=/(?:^|\s)(?:\d+(?:[.,]\d+)?|[½¼¾])\s*(?:g|ml|EL|TL|Stück|Scheiben?|Prisen?|Dosen?|Pck\.|Packungen?|Scoops?|Cups?|Becher|Zehen?)?\s*$/i.test(before);
      const hasPartial=/(?:hälfte|rest|restliche\w*|etwas|wenig|einige\w*|ein paar|übrigen?|jede[rnms]?)\s+(?:der\s+|des\s+|vom\s+)?$/i.test(before);
      const hasArt=/(?:^|\s)(?:der|die|das|den|dem|des|ein|eine|einen|einem|einer|eines|alle|beide)\s+$/i.test(before);

      if(isAus){ seen.add(x0.k); out.push('<span class="sz aus">'+esc(matched)+' <span class="sm">weggelassen</span></span>'); continue }

      const x=sw?{...x0,...sw,ca:false,mengeBis:0,fix:false}:x0, f=(x.fix?1:z.f)*q;
      const v=x.menge?x.menge*f:0, u=x.menge?einh(x.einheit,x.mengeBis?x.mengeBis*f:v):'';
      const qtyStr=x.menge?mengeTxt(v,x.einheit)+(x.mengeBis?'–'+mengeTxt(x.mengeBis*f,x.einheit):'')+(u?' '+u:''):'';

      if(seen.has(x0.k)||hasPlainQty||hasPartial||!qtyStr){
        out.push(sw?'<span class="sz tau">'+esc(disp)+'</span>':esc(full)); continue }

      seen.add(x0.k);
      if(hasArt){
        const afterQty=u?qtyStr:qtyStr+' Stück';
        out.push('<span class="sz'+(sw?' tau':'')+'">'+esc(disp)+' <span class="sm'+(geae?' neu':'')+'">'+esc(afterQty)+'</span></span>')
      } else {
        out.push('<span class="sz'+(sw?' tau':'')+'"><span class="sm'+(geae?' neu':'')+'">'+esc(qtyStr)+'</span> '+esc(disp)+'</span>')
      }
    }
    if(last<text.length) out.push(esc(text.slice(last)));
    return out.join('') }) }

/* ---------- An FDDB senden: aktueller Stand als Teilen-Text (wird in den Chat geschickt) ---------- */
const fddbZahl=v=>Array.isArray(v)?fddbZahl(v[0])+'–'+fddbZahl(v[1]):v.toLocaleString('de-DE',{minimumFractionDigits:1,maximumFractionDigits:1,useGrouping:false});
// Produkt/Marke, falls bekannt: Marke + Produktname aus der Datenbank (bzw. eigenes gescanntes Produkt)
function fddbProdukt(d){ if(!d) return ''; const m=(d.marke||d.bild?.marke||'').trim(), p=(d.bild?.produkt||'').trim();
  if(m&&p) return norm(p).startsWith(norm(m))?p:m+' '+p; return m||p||(d.eigen?d.name:'') }
function fddbMenge(v,e,bis){ const u=einh(e,bis?bis:v); return eingTxt(v,e)+(bis?'–'+eingTxt(bis,e):'')+(u?' '+u:'') }
function fddbText(r){ const z=Z(r), n0=r.portionen.anzahl, pf=z.f*n0/z.n, zeilen=[], add={kcal:0,eiweiss:0,kh:0,fett:0};
  zutaten(r,z.v).forEach(x0=>{ const a=aenderung(z,x0), q=qVon(z,x0);
    if(a?.art==='aus'){ if(a.d) NK.forEach(k=>add[k]+=a.d[k]*z.f*q); return }
    const x=a?.t?{...x0,...a.t,ca:false,mengeBis:0,fix:false}:x0, f=(x.fix?1:z.f)*q;
    // Nährwert-Differenzen wie in der Anzeige
    if(!a&&Math.abs(q-1)>1e-9){ const w=zutatNW(z,x0); if(w) NK.forEach(k=>add[k]+=w[k]*z.f*(q-1)) }
    if(a){ if(a.d) NK.forEach(k=>add[k]+=a.d[k]*z.f); if(a.t&&Math.abs(q-1)>1e-9){ const w=zutatNW(z,x0); if(w) NK.forEach(k=>add[k]+=w[k]*z.f*(q-1)) } }
    const name=a?.t?a.t.db:x0.name, d=a?.t?dbVon(a.t.db):(x0.nw?.db?dbVon(x0.nw.db):null), prod=fddbProdukt(d);
    zeilen.push('- '+(x.menge?(x.ca&&!a?.t?'ca. ':'')+fddbMenge(x.menge*f,x.einheit,x.mengeBis?x.mengeBis*f:0)+' ':'')+name+(prod?' ('+prod+')':'')) });
  z.extra.forEach(x=>{ const v=extraNW(x,z.f); if(!v.grund) NK.forEach(k=>add[k]+=v[k]); const d=DB.find(d=>d.name===x.db)||dbFind(x.name), prod=fddbProdukt(d);
    if(x.menge*z.f>0) zeilen.push('- '+fddbMenge(x.menge*z.f,x.einheit)+' '+x.name+(prod&&norm(prod)!==norm(x.name)?' ('+prod+')':'')) });
  const b=basis(r,z.v), P={}, G={};
  if(b){ for(const k in b.portion) P[k]=mal(b.portion[k],pf); NK.forEach(k=>{P[k]=null0(plus(P[k],add[k]/z.n))}); for(const k in P) G[k]=mal(P[k],z.n) }
  const nw=o=>fddbZahl(o.kcal)+' kcal, '+fddbZahl(o.eiweiss)+' g Eiweiß, '+fddbZahl(o.kh)+' g KH, '+fddbZahl(o.fett)+' g Fett';
  const vt=r.varianten?' ('+r.varianten[z.v].titel+')':'';
  return ['FDDB-Sync','Rezept: '+r.titel+vt,'Portionen: '+de(z.n,2).replace(/\.(?=\d{3})/g,'')+(r.portionen.einheit!=='Portion'?' ('+r.portionen.mehrzahl+')':''),'Zutaten:',...(zeilen.length?zeilen:['- keine']),
    'Nährwerte pro Portion: '+(b?nw(P):'nicht angegeben'),'Gesamt: '+(b?nw(G):'nicht angegeben')].join('\n') }
async function fddbSenden(r){ const text=fddbText(r);
  if(navigator.share){ try{ await navigator.share({text}); return }catch(e){ if(e&&e.name==='AbortError') return } }
  try{ await navigator.clipboard.writeText(text); toast('Kopiert – jetzt in den Chat einfügen') }
  catch(_){ fddbKopierSheet(text) } }
// Falls weder Teilen noch Zwischenablage geht: Text zum Markieren anzeigen
function fddbKopierSheet(text){ sheet(`<div class="shk"><h2>An FDDB senden</h2><button data-zu>Fertig</button></div><p class="fuss">Text kopieren und in den Chat einfügen:</p><textarea class="feld fddbt" readonly rows="12">${esc(text)}</textarea>`,true); const t=$('.fddbt'); t.focus(); t.select() }

/* ---------- Reiter „Zutaten“ ---------- */
const bildVon=d=>d?.img||(d?.bild?'fotos/zutaten/'+d.bild.datei:'');
const bildHtml=(d,c)=>bildVon(d)?'<img class="'+c+'" src="'+esc(bildVon(d))+'" alt="" loading="lazy">':'<span class="'+c+' sym" aria-hidden="true">'+IC.zut+'</span>';
const je=d=>'je 100 '+(d.ml?'ml':'g');
// alle Zutaten: Datenbank + eigene Produkte + alles, was in Rezepten steht
const ZNAME={'Aroma / Geschmackspulver oder Zimt':'Geschmackspulver','Ein Spritzer Zitronensaft':'Zitronensaft','Chipotle- oder Mexiko-Gewürz':'Chipotle-Gewürz','Flüssiger Süßstoff':'Süßstoff','Getr. Petersilie':'Petersilie','Getrocknete Petersilie':'Petersilie','Petersilie/Koriander':'Petersilie','Mildes Paprikapulver':'Paprikapulver','Paprikapulver edelsüß':'Paprikapulver','Knoblauch (Paste & Pulver)':'Knoblauchpulver','Ölspray + Paprikapulver':'Ölspray','Nach Wunsch Gewürzgurkenscheiben':'Gewürzgurken','Prise Salz':'Salz','Z. B. Salz':'Salz','Z. B. Oregano':'Oregano','Z. B. etwas Honig':'Honig','Honig oder Süßungsmittel':'Honig','Kaffee oder 1 Espresso':'Kaffee','Mehl für die Arbeitsfläche':'Mehl','Milch 1,5 % zum Eintunken':'Milch 1,5 %','Pastawasser':'Wasser','Wasser mit Gemüsebrühe':'Gemüsebrühe','Guarkernmehl oder Xanthan':'Xanthan','Tomatenscheiben':'Tomate','Brühepulver':'Gemüsebrühe-Pulver','Vanille':'Vanilleextrakt','Vanillepaste':'Vanilleextrakt','Zucker oder Süßstoff':'Süßstoff','Süßstoff oder Erythrit':'Süßstoff','Süßungsmittel':'Süßstoff','Süße':'Süßstoff','Mönchsfrucht':'Mönchsfrucht-Süße','Zuckerfreie Schokodrops':'Schokodrops, zuckerreduziert','Light-Schokodrops':'Schokodrops, zuckerreduziert','Zartbitter-Topping oder Backkakao':'Zartbitter-Topping','Zerup oder Chunky Flavour zum Süßen':'Chunky Flavour','Chunky Flavour „Hazelnut Milky Cream“ oder „Ultra Dark Chocolate“':'Chunky Flavour','Süße wie ca. 1 TL Zucker':'Süßstoff','Süße wie ca. 4 TL Zucker':'Süßstoff','Geschmolzen':'','Kalorienfrei':'','Wer es süßer mag':'','Von der fertigen Creme':'','Gewürze':''};
function zutatenAlle(){ const m=new Map(), hol=(n,d)=>{const k=d?'d:'+d.name:'n:'+norm(n); if(!m.has(k))m.set(k,{k,name:d?d.name:n,d,r:new Map()}); return m.get(k)};
  DB.forEach(d=>hol(d.name,d));
  for(const r of D.rezepte){ const l=[...r.zutaten,...(r.varianten||[]).flatMap(v=>v.dazu||[])];
    for(const x of l){ const d=x.nw?dbVon(x.nw.db):null;
      const teile=d||x.menge||/\(/.test(x.name)?[x.name]:x.name.split(/, | und | & /);
      for(let n of teile){ n=n.replace(/^(etwas|frisch gemahlener|ein kleiner Schluck|kleine Löffelspitze|winzige Prise|daumengroßes Stück|geriebener|frische[rs]?|heißes|kaltes|kochendes|starker|gemahlener?|kleine|optional) /i,'').replace(/ (nach Geschmack|nach Wahl|nach Belieben|bei Bedarf|zum Verdünnen|zum Bestäuben|zum Bepinseln|zum Toppen|zum Garnieren)$/,'').trim(); n=n[0].toUpperCase()+n.slice(1); if(!d&&n in ZNAME)n=ZNAME[n]; if(n)hol(n,d||dbFind(n)).r.set(r.id,x.name) } }
    const z=S[r.id]; if(z) [...(z.extra||[]).map(x=>x.db),...Object.values(z.tausch||{}).map(x=>x.db)].forEach(n=>{const d=n&&dbVon(n); if(d&&!hol(n,d).r.has(r.id))hol(n,d).r.set(r.id,'von dir eingetragen')}) }
  return [...m.values()].sort((a,b)=>a.name.localeCompare(b.name,'de')) }
function zutatenSeite(){ const el=$('#liste'), alle=zutatenAlle();
  el.innerHTML=`<div class="kopf"><h1>Zutaten</h1><span class="zahl">${alle.length} Zutaten</span></div>
  <div class="suche"><input id="q" type="search" enterkeyhint="search" autocomplete="off" autocorrect="off" placeholder="Zutat suchen" aria-label="Zutat suchen">${IC.such}<button id="qx" aria-label="Suche löschen"><i>✕</i></button></div>
  <button class="scanb voll" id="zs">${IC.scan} Zutat scannen</button><div id="zliste"></div>`;
  const q=$('#q'); q.value=ZQ; const neu=()=>{ const w=norm(ZQ).split(' ').filter(Boolean); $('.suche').classList.toggle('an',!!ZQ); $('#qx').hidden=!ZQ;
    const l=alle.filter(x=>{ const t=norm([x.name,x.d?.marke||'',...(x.d?.alias||[]),...x.r.values()].join(' ')); return w.every(y=>wortTreffer(t,y)) });
    if(w.length) l.sort((a,b)=>!norm(a.name).includes(norm(ZQ))-!norm(b.name).includes(norm(ZQ))||a.name.localeCompare(b.name,'de'));
    let g=''; $('#zliste').innerHTML=l.length?l.map(x=>{ const c=x.name.normalize('NFD')[0].toUpperCase(), kopf=!w.length&&c!==g?(g&&'</div>')+'<h2 class="kat">'+esc(c)+'</h2><div class="zkarten">':''; g=c;
      return kopf+'<button class="zkarte" data-k="'+esc(x.k)+'">'+bildHtml(x.d,'zb')+'<span class="zt"><b>'+esc(x.name)+'</b><small>'+(x.d?de(x.d.kcal,0)+' kcal · '+de(x.d.eiweiss,1)+' g Eiweiß':'Nährwerte nicht hinterlegt')+'</small></span><span class="za">'+(x.d?.eigen?'<i>eigenes</i>':'')+(x.r.size?x.r.size+(x.r.size===1?' Rezept':' Rezepte'):'')+'</span></button>'}).join('')+'</div>':'<div class="leer"><b>Keine Zutat gefunden</b>Du kannst das Produkt scannen und selbst anlegen.</div>';
    if(w.length&&l.length) $('#zliste').innerHTML='<div class="zkarten" style="margin-top:14px">'+$('#zliste').innerHTML+'</div>' };
  q.oninput=()=>{ZQ=q.value;neu()}; q.onkeydown=e=>{if(e.key==='Enter')q.blur()}; $('#qx').onclick=()=>{ZQ=q.value='';neu();q.focus()};
  $('#zliste').onclick=e=>{const b=e.target.closest('.zkarte'); if(b) zutatInfo(alle.find(x=>x.k===b.dataset.k))};
  $('#zs').onclick=()=>scanSheet(p=>{zutatenSeite();zutatInfo(zutatenAlle().find(x=>x.k==='d:'+p.name))},'Fertig'); neu(); tabs() }
const nwTab=d=>'<table class="werte zwei">'+[['Kalorien',kc(d.kcal)+' kcal'],['Eiweiß',de(d.eiweiss,1)+' g'],['Kohlenhydrate',de(d.kh,1)+' g'],['Fett',de(d.fett,1)+' g'],...(d.gesFett!=null?[['davon gesättigte Fettsäuren',de(d.gesFett,1)+' g']]:[]),...(d.ballast!=null?[['Ballaststoffe',de(d.ballast,1)+' g']]:[])].map(([a,b])=>'<tr><td>'+a+'</td><td>'+b+'</td></tr>').join('')+'</table>';
function zutatInfo(x){ if(!x)return; const d=x.d, l=[...x.r].map(([id,n])=>({r:R(id),n})).sort((a,b)=>a.r.titel.localeCompare(b.r.titel,'de'));
  sheet(`<div class="shk"><h2>${esc(x.name)}</h2><button data-zu>Schließen</button></div>
  <div class="zkopf">${bildHtml(d,'zgross')}<div>${d?.eigen?'<b>Eigenes Produkt</b><small>'+esc([d.marke,d.code].filter(Boolean).join(' · '))+'</small><small>Auswahl in Rezepten: '+esc(famTitel(famVonProdukt(d)))+'</small>':d?.bild?'<b>Beispielprodukt</b><small>'+esc([d.bild.marke,d.bild.produkt].filter(Boolean).join(': '))+'</small>':'<small>Kein passendes Produktbild vorhanden.</small>'}</div></div>
  ${d?'<div class="box"><div class="zk"><h2>Nährwerte '+je(d)+'</h2></div>'+nwTab(d)+(d.eigen?'':'<p class="fuss">Richtwerte. Je nach Marke können sie leicht abweichen.</p>')+'</div>':'<div class="box"><p class="fuss" style="margin:0">Für diese Zutat sind keine Nährwerte hinterlegt.</p></div>'}
  ${d?.eigen?'<div class="zweier"><button class="zweit" id="pb">Bearbeiten</button><button class="zweit rot" id="pl">Löschen</button></div>':''}
  <h3>${l.length?'Kommt vor in '+l.length+(l.length===1?' Rezept':' Rezepten'):'Kommt in keinem Rezept vor'}</h3><div class="karten">${l.map(({r,n})=>'<a class="karte klein" href="#/r/'+r.id+'">'+(r.foto?'<img src="fotos/klein/'+r.foto+'" alt="" loading="lazy">':'')+'<div class="t"><b class="n" lang="de">'+esc(r.titel)+'</b>'+(norm(n)!==norm(x.name)?'<small>'+esc(n)+'</small>':'')+'</div></a>').join('')}</div>
  ${d?.bild||d?.img?'<p class="fuss">Foto: Open Food Facts, Lizenz CC BY-SA 3.0</p>':''}`);
  if(d?.eigen){ $('#pb').onclick=()=>produktForm(d,p=>{listeZeichnen();zutatInfo(zutatenAlle().find(y=>y.k==='d:'+p.name))});
    $('#pl').onclick=()=>{ if(!confirm('„'+d.name+'“ löschen?'+(l.length?' Es wird in '+l.length+(l.length===1?' Rezept':' Rezepten')+' verwendet und zählt dort dann nicht mehr mit.':'')))return; EP=EP.filter(p=>p.name!==d.name); merk('rz.produkte',EP); dbNeu(); zu(); listeZeichnen(); toast('Produkt gelöscht') } } }

/* ---------- Barcode & eigene Produkte (Daten: Open Food Facts) ---------- */
const pruefziffer=c=>{const z=[...c].map(Number), p=z.pop(); return (10-z.reverse().reduce((s,x,i)=>s+x*(i%2?1:3),0)%10)%10===p};
const codeOk=c=>/^(\d{8}|\d{12,14})$/.test(c)&&pruefziffer(c);
let leser=null;
async function leserLaden(){ if(leser) return leser;
  try{ if('BarcodeDetector' in window&&(await BarcodeDetector.getSupportedFormats()).includes('ean_13')){ const b=new BarcodeDetector({formats:['ean_13','ean_8','upc_a','upc_e']}); return leser=async c=>(await b.detect(c)).map(x=>x.rawValue) } }catch(_){}
  if(!window.ZXingWASM) await new Promise((ok,nein)=>{const s=document.createElement('script');s.src='lib/zxing-reader-3.1.9.js';s.onload=ok;s.onerror=()=>{s.remove();nein(new Error('leser'))};document.head.append(s)});
  const Zx=window.ZXingWASM; await Zx.prepareZXingModule({overrides:{locateFile:p=>new URL('lib/'+p.replace('.wasm','-3.1.9.wasm'),document.baseURI).href},fireImmediately:true});
  return leser=async c=>(await Zx.readBarcodes(c.getContext('2d',{willReadFrequently:true}).getImageData(0,0,c.width,c.height),{formats:['EAN13','EAN8','UPCA','UPCE'],tryHarder:true,maxNumberOfSymbols:1})).filter(x=>x.isValid!==false&&x.text).map(x=>x.text) }
async function produktHolen(code){ const ab=new AbortController(), t=setTimeout(()=>ab.abort(),15000);
  try{ const a=await fetch('https://world.openfoodfacts.org/api/v2/product/'+code+'.json?fields=code,product_name,product_name_de,brands,nutriments,image_front_small_url,product_quantity_unit',{signal:ab.signal});
    if(a.status===404) return null; if(!a.ok) throw 0; const j=await a.json(); if(!j.product||j.status===0) return null; const p=j.product, n=p.nutriments||{}, w=k=>{const v=n[k+'_100g'];return v==null||v===''||!isFinite(+v)?null:Math.round(v*10)/10};
    let img=''; if(p.image_front_small_url) try{ const b=await (await fetch(p.image_front_small_url,{signal:ab.signal})).blob(); if(b.size<6e4&&/^image\//.test(b.type)) img=await new Promise(o=>{const f=new FileReader();f.onload=()=>o(f.result);f.onerror=()=>o('');f.readAsDataURL(b)}) }catch(_){}
    return {code,name:(p.product_name_de||p.product_name||'').trim(),marke:(Array.isArray(p.brands)?p.brands[0]:(p.brands||'').split(',')[0]||'').trim(),kcal:w('energy-kcal')??(w('energy')!=null?Math.round(w('energy')/4.184):null),eiweiss:w('proteins'),kh:w('carbohydrates'),fett:w('fat'),gesFett:w('saturated-fat'),ballast:w('fiber'),ml:p.product_quantity_unit==='ml',img} }
  finally{clearTimeout(t)} }
const vollst=p=>!!p.name&&NK.every(k=>p[k]!=null);
const stimmig=p=>{const k=4*p.eiweiss+4*p.kh+9*p.fett; return Math.abs(k-p.kcal)<=Math.max(25,.2*p.kcal)};
function produktSichern(p,alt){ let n=p.name.trim(); const belegt=x=>DB.some(d=>norm(d.name)===norm(x)&&!(d.eigen&&(d.name===alt?.name||p.code&&d.code===p.code)));
  if(belegt(n)) n=n+' ('+(p.marke||p.code||'eigenes')+')'; if(belegt(n)) n=n+' '+(p.code||Date.now().toString(36));
  const q={...p,name:n,eigen:true,alias:[]}; if(typeof q.zuordnung!=='string') q.zuordnung=erkenneFam(q.name,q.marke); if(q.ml)q.dichte=1; else delete q.dichte; for(const k of['gesFett','ballast'])if(q[k]==null)delete q[k];
  const weg=EP.filter(d=>d.name===alt?.name||p.code&&d.code===p.code), namen=weg.map(d=>d.name); EP=[...EP.filter(d=>!weg.includes(d)),q];
  if(namen.some(x=>x!==n)){ for(const z of Object.values(S)){ (z.extra||[]).forEach(x=>{if(namen.includes(x.db))x.db=n}); Object.values(z.tausch||{}).forEach(x=>{if(namen.includes(x.db))x.db=n}) } merk('rz.rezepte',S) }
  merk('rz.produkte',EP); dbNeu(); if(namen.some(x=>x!==n)){ let ge=false; RK.forEach(x=>{if(namen.includes(x.db)){x.db=n;ge=true}}); if(ge) rkMerk() } return dbVon(n) }
function scanSheet(fertig,knopf){ let laeuft=true, strom=null;
  sheet(`<div class="shk"><h2>Zutat scannen</h2><button data-zu>Abbrechen</button></div>
  <div class="kamera" id="ka"><video id="kv" playsinline muted autoplay></video><i class="rahmen"></i><span id="ks">Kamera wird gestartet …</span></div><div id="kf"></div>
  <h3>Oder Barcode eintippen</h3><form class="codez" id="cf"><input class="feld" id="cc" inputmode="numeric" autocomplete="off" maxlength="18" placeholder="z. B. 4250519647258" aria-label="Barcode-Nummer"><button class="gross" type="submit">Suchen</button></form><div id="cm" role="alert"></div>
  <button class="scanb" id="ch">Ohne Barcode von Hand eintragen</button>`,true);
  const stopp=()=>{laeuft=false; strom?.getTracks().forEach(t=>t.stop())}; beimZu=stopp;
  const fehler=t=>{ if(!laeuft)return; $('#ka').hidden=true; $('#kf').innerHTML='<div class="warn">'+t+'</div>' };
  const los=c=>{ stopp(); produktSuchen(c,fertig,knopf) };
  $('#cf').onsubmit=e=>{e.preventDefault(); const c=$('#cc').value.replace(/\D/g,''); if(!codeOk(c)){$('#cm').innerHTML='<div class="warn">⚠ Diese Nummer stimmt nicht. Bitte alle Ziffern unter dem Strichcode eintippen (8 oder 13 Stellen).</div>';return} los(c)};
  $('#ch').onclick=()=>produktForm({},fertig);
  (async()=>{ if(!navigator.mediaDevices?.getUserMedia) return fehler('Die Kamera ist hier nicht verfügbar. Du kannst den Barcode unten eintippen.');
    try{ strom=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:720}}}) }
    catch(e){ return fehler(e.name==='NotAllowedError'||e.name==='SecurityError'?'<b>Kamera-Zugriff nicht erlaubt.</b> Auf dem iPhone: Einstellungen → Apps → Safari → Kamera auf „Fragen“ oder „Erlauben“ stellen, dann die App neu öffnen. Den Barcode kannst du auch unten eintippen.':e.name==='NotFoundError'||e.name==='OverconstrainedError'?'Keine Kamera gefunden. Du kannst den Barcode unten eintippen.':'Die Kamera konnte nicht gestartet werden. Schließe andere Apps, die sie benutzen, oder tippe den Barcode unten ein.') }
    if(!laeuft) return strom.getTracks().forEach(t=>t.stop());
    const v=$('#kv'); v.srcObject=strom; try{await v.play()}catch(_){} let lesen; try{lesen=await leserLaden()}catch(_){strom.getTracks().forEach(t=>t.stop());return fehler('Der Barcode-Leser konnte nicht geladen werden. Prüfe das Internet oder tippe den Barcode unten ein.')}
    if(!laeuft)return; $('#ks').textContent='Barcode in den Rahmen halten'; const c=document.createElement('canvas'); let letzter='';
    while(laeuft){ if(v.videoWidth&&!document.hidden){ const w=v.videoWidth,h=v.videoHeight,f=Math.min(1,1280/Math.max(w,h)); c.width=w*f;c.height=h*f; c.getContext('2d',{willReadFrequently:true}).drawImage(v,0,0,c.width,c.height);
        try{ const x=(await lesen(c)).find(codeOk); if(x&&laeuft){ if(x===letzter){navigator.vibrate?.(60);return los(x)} letzter=x } }catch(_){} }
      await new Promise(o=>setTimeout(o,140)) } })() }
async function produktSuchen(code,fertig,knopf){ const c13=code.length===12?'0'+code:code, da=EP.find(p=>p.code===c13);
  if(da) return produktZeigen(dbVon(da.name),fertig,knopf,true);
  let ab=false; sheet('<div class="shk"><h2>Produkt suchen</h2><button data-zu>Abbrechen</button></div><div class="leer"><b>Suche '+esc(c13)+' …</b>Open Food Facts wird abgefragt.</div>',true); beimZu=()=>{ab=true};
  let p; try{p=await produktHolen(c13)}catch(_){p=undefined} if(ab)return;
  if(p&&vollst(p)) return produktZeigen(p,fertig,knopf);
  produktForm(p||{code:c13},fertig,p===undefined?'Keine Verbindung zu Open Food Facts. Du kannst die Werte von der Packung selbst eintragen oder es später noch einmal versuchen.':p?'Das Produkt ist bekannt, aber die Angaben sind unvollständig. Bitte die fehlenden Werte von der Packung ergänzen.':'Dieser Barcode ist bei Open Food Facts nicht bekannt. Trag Name und Nährwerte von der Packung ein, dann erkennt die App ihn beim nächsten Mal.') }
function produktZeigen(p,fertig,knopf,da){
  sheet(`<div class="shk"><h2>${esc(p.name)}</h2><button data-zu>Abbrechen</button></div><div class="zkopf">${bildHtml(p,'zgross')}<div><b>${esc(p.marke||'Produkt gefunden')}</b><small>${esc(p.code||'')}</small>${da?'<small>Schon auf diesem Gerät gespeichert</small>':''}</div></div>
  <div class="box"><div class="zk"><h2>Nährwerte ${je(p)}</h2></div>${nwTab(p)}</div>${stimmig(p)?'':'<div class="warn">⚠ Kalorien und Nährstoffe passen nicht ganz zusammen. Bitte mit der Packung vergleichen.</div>'}
  <p class="fuss">Angaben aus Open Food Facts, von Nutzern eingetragen. Ein kurzer Blick auf die Packung lohnt sich.</p>
  ${da?'':'<h3>In Rezepten zur Auswahl bei</h3>'+zuordHtml(erkenneFam(p.name,p.marke),'pz')+'<p class="fuss" id="pzh"></p>'}
  <button class="gross" id="pk">${esc(knopf==='Fertig'?(da?'Anzeigen':'Speichern'):knopf)}</button><button class="scanb" id="pe">Werte korrigieren</button>`,true);
  if(!da) zuordBinden('pz',p.name,p.marke);
  $('#pk').onclick=()=>{ const q=da?p:produktSichern({...p,zuordnung:$('#pz')?.value??erkenneFam(p.name,p.marke)}); zu(); if(!da)toast('„'+q.name+'“ gespeichert · Auswahl: '+famTitel(q.zuordnung)); fertig(q) }; $('#pe').onclick=()=>produktForm({...p,zuordnung:$('#pz')?.value},fertig) }
const zuordHtml=(id,eid)=>`<select class="feld" id="${eid}" aria-label="In Rezepten zur Auswahl bei"><option value=""${id?'':' selected'}>Keiner Auswahl</option>${FAM.map(f=>`<option value="${f[0]}"${f[0]===id?' selected':''}>${esc(f[1])}</option>`).join('')}</select>`;
function zuordBinden(eid,name,marke){ const s=$('#'+eid), hz=$('#'+(eid==='pz'?'pzh':'fzh')); let auto=erkenneFam(name,marke);
  const txt=()=>{ if(!hz)return; hz.textContent=s.value?(s.value===auto?'Am Namen erkannt. ':'')+'Steht ab jetzt bei '+(famTitel(s.value))+' in den Rezepten zur Auswahl.':(auto?'':'Am Namen nicht eindeutig erkannt. ')+'Erscheint in keiner Auswahl. Du kannst das hier oder später unter „Bearbeiten“ ändern.' }; txt();
  s.onchange=()=>{s.dataset.m='1';txt()};
  return neuName=>{ if(s.dataset.m) return; const a=erkenneFam(neuName,marke); auto=a; s.value=a; txt() } }
function produktForm(p,fertig,hinweis){ const f=[['kcal','Kalorien (kcal)',1],['eiweiss','Eiweiß (g)',1],['kh','Kohlenhydrate (g)',1],['fett','Fett (g)',1],['gesFett','davon gesättigt (g)',0],['ballast','Ballaststoffe (g)',0]]; let ml=!!p.ml; const alt=p.eigen?p:null;
  sheet(`<div class="shk"><h2>${alt?'Produkt bearbeiten':'Produkt eintragen'}</h2><button data-zu>Abbrechen</button></div>${hinweis?'<div class="vorschau un">'+esc(hinweis)+'</div>':''}
  ${p.code?'<p class="fuss">Barcode '+esc(p.code)+'</p>':''}<h3>Name</h3><input class="feld" id="fn" autocomplete="off" maxlength="80" aria-label="Name" value="${esc(p.name||'')}">
  <h3>Nährwerte laut Packung</h3><div class="seg" id="fm" style="margin-top:0"><button data-m="">je 100 g</button><button data-m="1">je 100 ml</button></div>
  <div class="nform">${f.map(([k,t,m])=>'<label>'+t+(m?'':' <small>freiwillig</small>')+'<input class="feld" id="f_'+k+'" inputmode="decimal" autocomplete="off" value="'+(p[k]!=null?eingTxt(p[k],''):'')+'"></label>').join('')}</div><h3>In Rezepten zur Auswahl bei</h3>${zuordHtml(typeof p.zuordnung==='string'?p.zuordnung:erkenneFam(p.name,p.marke),'fz')}<p class="fuss" id="fzh"></p>
  <div id="fw" role="alert"></div><button class="gross" id="fs">Speichern</button>`,true);
  const zNeu=zuordBinden('fz',p.name,p.marke); if(typeof p.zuordnung==='string'&&p.zuordnung!==erkenneFam(p.name,p.marke)) $('#fz').dataset.m='1';
  $('#fn').oninput=()=>zNeu($('#fn').value);
  const seg=()=>$$('#fm button').forEach(b=>b.classList.toggle('an',!!b.dataset.m===ml)); seg(); $('#fm').onclick=e=>{const b=e.target.closest('button');if(b){ml=!!b.dataset.m;seg()}};
  let gewarnt=''; $('#fs').onclick=()=>{ const q={...p,name:$('#fn').value.trim(),ml,zuordnung:$('#fz').value}, feh=[]; delete q.k; if(!q.name)feh.push('Name');
    f.forEach(([k,t,m])=>{const s=$('#f_'+k).value.trim(), v=zahl(s); if(!s&&!m){q[k]=null;return} if(!(v>=0)||v>(k==='kcal'?950:100))feh.push(t.replace(/ \(.*/,'')); else q[k]=v});
    if(feh.length){$('#fw').innerHTML='<div class="warn">⚠ Bitte prüfen: '+esc(feh.join(', '))+'</div>';$('#fw').scrollIntoView({block:'nearest'});return}
    const st=JSON.stringify(q); if((!stimmig(q)||q.eiweiss+q.kh+q.fett>101)&&gewarnt!==st){gewarnt=st;$('#fw').innerHTML='<div class="warn">⚠ Kalorien und Nährstoffe passen nicht zusammen. Bitte vergleichen. Wenn es so auf der Packung steht, noch einmal auf Speichern tippen.</div>';$('#fw').scrollIntoView({block:'nearest'});return}
    const n=produktSichern(q,alt); zu(); toast('„'+n.name+'“ gespeichert · Auswahl: '+famTitel(n.zuordnung)); if(akt){zutatenZeichnen();auffrischen()} fertig(n) } }

/* ---------- Zutat ersetzen / weglassen ---------- */
function aendernSheet(r,x,prod){ const z=Z(r), a=aenderung(z,x), tb=tauschbar(x), orig=tb&&sicher(x), pw=n=>x.tausch==='wraps'&&istPW(n), e0=x.einheit==='ml'?'ml':'g', m1=e0==='ml'?x.menge:x.nw?.g;
  let wahl=(prod&&(gramm(prod,1,e0)||pw(prod.name))?prod.name:a?.t?.db)||null;
  const l=tb?TG[x.tausch].zutaten.filter(n=>n!==x.nw.db).map(dbVon).filter(d=>d&&gramm(d,1,e0)):[], lg=l.length; if(tb) l.push(...EP.filter(d=>(gramm(d,1,e0)||pw(d.name))&&(famVon(famVonProdukt(d))?.[2].includes(x.tausch)||!famVonProdukt(d)||d.name===a?.t?.db)));
  sheet(`<div class="shk"><h2>${esc(x.name)}</h2><button data-zu>Schließen</button></div>
  ${a?'<button class="zweit" id="tz">↺ Original wiederherstellen</button>':''}
  ${l.length?`<h3>Ersetzen durch</h3><div class="wahl" id="tw">${l.map((d,i)=>(i===lg?'<p class="fuss">Eigene Produkte – prüfe selbst, ob sie zum Rezept passen:</p>':'')+`<button data-i="${i}"><b>${esc(d.name)}</b><small>${de(d.kcal,0)} kcal · ${de(d.eiweiss,1)} g Eiweiß je 100 g</small></button>`).join('')}</div><button class="scanb" id="ts">${IC.scan} Produkt scannen</button>
  <div id="tm" hidden><h3>Menge <span style="font-weight:500;color:var(--sub)" id="tme">(${e0}, gesamt)</span></h3><input class="feld" id="ti" inputmode="decimal" enterkeyhint="done" autocomplete="off" aria-label="Menge des Ersatzes"><div class="vorschau" id="tp" aria-live="polite"></div><button class="gross" id="to">Ersetzen</button></div>`:''}
  ${a?.art==='aus'?'':'<h3>Ohne diese Zutat</h3><button class="zweit" id="tl">Weglassen (auf 0 setzen)</button><div id="th" role="alert"></div>'}`);
  const zk=$('#tz'); if(zk) zk.onclick=()=>{zu();zurueck(r,x)};
  const tl=$('#tl'); if(tl) tl.onclick=()=>{ if(x.weg===true){zu();weglassen(r,x)} else {$('#th').innerHTML='<div class="warn">⚠ '+esc(nichtWeg(x))+'</div>';$('#th').scrollIntoView({block:'nearest'})} };
  if(!l.length) return; $('#ts').onclick=()=>scanSheet(p=>{aendernSheet(r,x,p); if(!gramm(p,1,e0)&&!pw(p.name)) toast('Für dieses Rezept wird die Menge in '+e0+' gebraucht.'); else $('#to').scrollIntoView({block:'nearest'})},'Als Ersatz verwenden');
  const ti=$('#ti'), qz=qVon(z,x); let e=e0;
  // roh: Menge des Ersatzes (Basis, unskaliert) in der Einheit e; Protein-Wraps in Stück
  let roh=(a?.t?.menge??m1); // ungerundet, solange nichts eingetippt wird
  if(a?.t&&pw(a.t.db)){ e='Stück'; if(a.t.einheit!=='Stück'){ const g=gramm(dbVon(a.t.db)||{},a.t.menge,a.t.einheit); roh=g>0?g/pwGramm(dbVon(a.t.db)):a.t.menge } }
  if(prod&&wahl===prod.name&&!a?.t&&x.tausch==='wraps'){ const w=wrapGramm(x,prod); if(w!=null){ if(pw(prod.name)){ e='Stück'; roh=w/prod.gStueck } else roh=w } }
  const anzeige=()=>{ $('#tme').textContent=e==='Stück'?'(Stück, gesamt – Protein-Wraps in halben Stück)':'('+e+', gesamt)'; ti.setAttribute('inputmode','decimal') };
  ti.value=eingTxt(roh*z.f*qz,e); anzeige();
  const neu=()=>{ $$('#tw button').forEach((b,i)=>{b.classList.toggle('an',l[i].name===wahl);b.setAttribute('aria-pressed',l[i].name===wahl)}); $('#tm').hidden=!wahl; if(!wahl)return;
    const ok=roh>0&&roh<=1e5; $('#to').disabled=!ok; let fz=z.f*qz; let v=ok?aenderung({aus:[],tausch:{[x.k]:{db:wahl,menge:roh,einheit:e}}},x):null;
    if(v&&Math.abs(qz-1)>1e-9){ const w=zutatNW({aus:[],tausch:{[x.k]:{db:wahl,menge:roh,einheit:e}}},x), o=nwG(sicher(x),x.nw.g); v={...v,d:w?Object.fromEntries(NK.map(k=>[k,w[k]*qz-o[k]])):undefined}; fz=z.f }
    $('#tp').textContent=v?(basis(r,z.v)?'Gesamt '+diffTxt(v.d,fz)+' · pro '+r.portionen.einheit+' '+diffTxt(v.d,fz/z.n):'Für dieses Rezept sind keine Nährwerte angegeben.'):'Bitte eine Menge über 0 eingeben.' };
  $('#tw').onclick=ev=>{const b=ev.target.closest('button'); if(b){wahl=l[+b.dataset.i].name; if(x.tausch==='wraps'){ const m=ersatzMenge(x,a?.t,wahl); e=m.einheit; roh=m.menge; if(e==='Stück') roh=ganz(roh*z.f*qz)/(z.f*qz); ti.value=eingTxt(roh*z.f*qz,e); anzeige() } neu();$('#to').scrollIntoView({block:'nearest'})}};
  ti.onfocus=()=>ti.select(); ti.oninput=()=>{roh=zahl(ti.value)/(z.f*qz);neu()}; ti.onkeydown=ev=>{if(ev.key==='Enter')ti.blur()};
  ti.onblur=()=>{ if(e!=='Stück')return; const v=zahl(ti.value); if(v>0){ const g=ganz(v); if(g!==v) ti.value=eingTxt(g,e); roh=g/(z.f*qz); neu() } };
  $('#to').onclick=()=>{ if(!(roh>0)||!wahl)return; const z=Z(r); if(e==='Stück') roh=ganz(roh*z.f*qz)/(z.f*qz); z.aus=z.aus.filter(k=>k!==x.k); z.tausch={...z.tausch,[x.k]:{db:wahl,menge:roh,einheit:e}}; setZ(r,z); akt.i=null; zu(); zutatenZeichnen(); auffrischen(); toast('„'+x.name+'“ ersetzt') }; neu() }

/* ---------- Zutat hinzufügen ---------- */
function zutatSheet(r,prod){ let e=prod?(istPW(prod.name)?'Stück':prod.ml?'ml':'g'):'g', gewaehlt=prod||null, eAuto=!prod||istPW(prod.name); const n0=r.portionen.anzahl;
  sheet(`<div class="shk"><h2>Zutat hinzufügen</h2><button data-zu>Abbrechen</button></div>
  <h3>Name</h3><input class="feld" id="an" autocomplete="off" autocorrect="off" maxlength="60" placeholder="z. B. Magerquark" aria-label="Name der Zutat" value="${esc(prod?.name||'')}"><div class="vor" id="av"></div>${prod?'':'<button class="scanb" id="as">'+IC.scan+' Barcode scannen</button>'}
  <h3>Menge <span style="font-weight:500;color:var(--sub)">(für alle ${esc(de(Z(r).n,1))} ${esc(Z(r).n>1?r.portionen.mehrzahl:r.portionen.einheit)} zusammen)</span></h3><input class="feld" id="am" inputmode="decimal" enterkeyhint="done" autocomplete="off" placeholder="z. B. 100" aria-label="Menge">
  <div class="seg" id="ae">${['g','ml','Stück','EL','TL'].map(x=>'<button data-e="'+x+'">'+x+'</button>').join('')}</div>
  <div class="vorschau" id="ap" aria-live="polite"></div><button class="gross" id="ao">Hinzufügen</button>`,true);
  const an=$('#an'),am=$('#am');
  const neu=()=>{ const n=an.value.trim(), m=zahl(am.value), d=gewaehlt||dbFind(n), p=$('#ap'); $$('#ae button').forEach(b=>b.classList.toggle('an',b.dataset.e===e));
    const v=d?[]:dbSuche(n); $('#av').innerHTML=v.map(d=>'<button>'+esc(d.name)+'</button>').join('');
    $$('#av button').forEach((b,i)=>b.onclick=()=>{gewaehlt=v[i];an.value=v[i].name;if(istPW(v[i].name)){e='Stück';eAuto=true}else if(e==='g'&&v[i].dichte&&!am.value)e='ml';neu();am.focus()});
    $('#ao').disabled=!(n&&m>0&&m<=1e5); p.className='vorschau';
    if(!n) p.textContent='Name eingeben – bekannte Zutaten werden mit Nährwerten vorgeschlagen.';
    else if(!d){p.classList.add('un');p.textContent=v.length?'Meinst du eine der Zutaten oben? Sonst wird „'+n+'“ ohne Nährwerte hinzugefügt.':'„'+n+'“ kenne ich nicht. Die Zutat wird hinzugefügt, ihre Nährwerte werden aber nicht mitgezählt.'}
    else if(!(m>0)) p.textContent=d.name+': '+de(d.kcal,0)+' kcal · '+de(d.eiweiss,1)+' g Eiweiß je 100 g (Richtwert)';
    else {const w=extraNW({name:n,db:d.name,menge:m,einheit:e}); if(w.grund){p.classList.add('un');p.textContent=(w.grund+' – sonst nicht mitgezählt.').replace(/^./,c=>c.toUpperCase())} else p.textContent='+ '+kc(w.kcal)+' kcal · '+gr(w.eiweiss)+' g Eiweiß · '+gr(w.kh)+' g KH · '+gr(w.fett)+' g Fett'+(e==='g'?'':' (ca. '+de(w.g,0)+' g)')} };
  an.oninput=()=>{gewaehlt=null; if(eAuto||istPW(an.value)){ e=istPW(an.value)?'Stück':'g'; eAuto=true } neu()}; am.oninput=neu; $('#ae').onclick=x=>{const b=x.target.closest('button');if(b){e=b.dataset.e;eAuto=false;neu()}};
  if($('#as'))$('#as').onclick=()=>scanSheet(p=>zutatSheet(r,p),'Für dieses Rezept verwenden');
  const ok=()=>{ if($('#ao').disabled)return; const z=Z(r), d=gewaehlt||dbFind(an.value), n=an.value.trim(); let m=zahl(am.value); if(e==='Stück'&&istPW(d?.name||n)) m=ganz(m); z.extra=[...z.extra,{id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),name:n,menge:m/z.f,einheit:e,...(d?{db:d.name}:{})}]; setZ(r,z); zu(); zutatenZeichnen(); auffrischen(); const l=$$('.z.eig').pop(); l?.scrollIntoView({block:'center'}); toast('„'+n+'“ hinzugefügt') };
  $('#ao').onclick=ok; am.onkeydown=x=>{if(x.key==='Enter')ok()}; neu(); (prod?am:an).focus() }

let tt; function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('an');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('an'),2400)}

/* ---------- Nährwerte-Rechner: Zutaten sammeln und Summe berechnen (Liste bleibt auf dem Gerät) ---------- */
const RK6=['kcal','eiweiss','kh','fett','gesFett','ballast'];
let RK=lies('rz.rechner',[]); if(!Array.isArray(RK)) RK=[]; let RKS=null;
const rkMerk=()=>merk('rz.rechner',RK);
const rkDb=x=>dbVon(x.db);
function rkWert(x){ const d=rkDb(x); if(!d) return null; const g=gramm(d,x.menge,x.einheit); if(!(g>=0)) return null; const o={d,g}; RK6.forEach(k=>o[k]=d[k]!=null?d[k]*g/100:null); return o }
function rkSeite(){ const el=$('#liste');
  el.innerHTML=`<div class="kopf"><h1>Nährwerte-Rechner</h1>${RK.length?'<button class="leeren" id="rkl">Leeren</button>':''}</div>
  <p class="fuss" style="margin:-6px 0 12px">Zutaten mit Menge eintragen – die Summe wird sofort berechnet. Die Liste bleibt gespeichert, bis du sie leerst.</p>
  <div class="box rkadd"><h3 style="margin-top:0">Zutat hinzufügen</h3><div class="suche"><input id="rq" type="search" enterkeyhint="search" autocomplete="off" autocorrect="off" placeholder="z. B. Magerquark" aria-label="Zutat suchen">${IC.such}<button id="rqx" aria-label="Suche löschen" hidden><i>✕</i></button></div>
  <div class="rkvor" id="rv"></div><div id="rw"></div><button class="scanb" id="rs">${IC.scan} Barcode scannen</button></div>
  <div id="rsum"></div><div class="box" id="rl"></div>`;
  const q=$('#rq'); q.oninput=()=>{RKS=null; rkSuche()}; q.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault(); const b=$('#rv .zkarte'); if(b&&!RKS) b.click()}};
  $('#rqx').onclick=()=>{q.value='';RKS=null;rkSuche();q.focus()};
  $('#rs').onclick=()=>scanSheet(p=>rkWahl(dbVon(p.name)||p),'In den Rechner übernehmen');
  const lb=$('#rkl'); if(lb) lb.onclick=()=>{ if(!confirm('Alle Zutaten aus dem Rechner entfernen?'))return; RK=[]; rkMerk(); RKS=null; rkSeite(); toast('Rechner geleert') };
  rkSuche(); rkListe(); tabs() }
function rkSuche(){ const q=$('#rq'); if(!q)return; const t=q.value, w=norm(t).split(' ').filter(Boolean); $('.rkadd .suche').classList.toggle('an',!!t); $('#rqx').hidden=!t;
  let l=[];
  if(w.length){ l=DB.map(d=>{ const ks=d.k, mt=norm([d.marke||'',d.bild?.marke||'',d.bild?.produkt||''].join(' '));
      const p=ks.some(k=>k===norm(t))?0:ks.some(k=>k.startsWith(norm(t)))?1:w.every(y=>ks.some(k=>wortTreffer(k,y)))?2:w.every(y=>wortTreffer(ks.join(' ')+' '+mt,y))?3:9; return {d,p} }).filter(x=>x.p<9).sort((a,b)=>a.p-b.p||a.d.name.length-b.d.name.length).slice(0,8).map(x=>x.d) }
  $('#rv').innerHTML=l.length?'<div class="zkarten">'+l.map(d=>'<button class="zkarte" data-n="'+esc(d.name)+'">'+bildHtml(d,'zb')+'<span class="zt"><b>'+esc(d.name)+'</b><small>'+de(d.kcal,0)+' kcal · '+de(d.eiweiss,1)+' g Eiweiß '+je(d)+(d.eigen?' · eigenes Produkt':'')+'</small></span></button>').join('')+'</div>'
    :w.length?'<div class="leer" style="padding:18px 10px"><b>Keine Zutat gefunden</b>Scanne das Produkt oder trag es von Hand ein.</div>':'';
  $('#rv').onclick=e=>{const b=e.target.closest('.zkarte'); if(b) rkWahl(dbVon(b.dataset.n))};
  rkWahlZeigen() }
function rkWahl(d){ if(!d)return; RKS={d,e:istPW(d.name)&&!d.ml?'Stück':d.ml?'ml':'g'}; const q=$('#rq'); if(q){q.value=d.name; rkSuche(); $('#rm')?.focus()} }
function rkWahlZeigen(){ const w=$('#rw'); if(!w)return; if(!RKS){w.innerHTML='';return} const d=RKS.d, ml=!!d.dichte;
  w.innerHTML=`<div class="rkwahl"><div class="zkopf" style="margin:12px 0 4px">${bildHtml(d,'zb')}<div><b>${esc(d.name)}</b><small>${de(d.kcal,0)} kcal · ${de(d.eiweiss,1)} g Eiweiß ${je(d)}</small></div></div>
  <div class="rkzeile"><label class="m"><input id="rm" inputmode="decimal" enterkeyhint="done" autocomplete="off" placeholder="Menge" aria-label="Menge ${esc(d.name)}"><span id="re">${RKS.e}</span></label>${ml?'<div class="seg" id="ru"><button data-e="g">g</button><button data-e="ml">ml</button></div>':istPW(d.name)?'<div class="seg" id="ru"><button data-e="Stück">Stück</button><button data-e="g">g</button></div>':''}<button class="gross" id="ro">Hinzufügen</button></div><div class="vorschau" id="rp" aria-live="polite"></div></div>`;
  const rm=$('#rm'), neu=()=>{ const m=zahl(rm.value), ok=m>0&&m<=1e5; $('#ro').disabled=!ok; $$('#ru button').forEach(b=>b.classList.toggle('an',b.dataset.e===RKS.e)); $('#re').textContent=RKS.e;
    const v=ok?rkWert({db:d.name,menge:m,einheit:RKS.e}):null; $('#rp').textContent=v?kc(v.kcal)+' kcal · '+gr(v.eiweiss)+' g Eiweiß · '+gr(v.kh)+' g KH · '+gr(v.fett)+' g Fett'+(RKS.e==='g'?'':' (ca. '+de(v.g,0)+' g)'):'' };
  const ok=()=>{ let m=zahl(rm.value); if(!(m>0&&m<=1e5))return; if(RKS.e==='Stück'&&istPW(d.name)) m=ganz(m); RK=[...RK,{id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),db:d.name,menge:m,einheit:RKS.e}]; rkMerk(); RKS=null; const q=$('#rq'); q.value=''; rkSeite(); toast('„'+d.name+'“ hinzugefügt') };
  rm.oninput=neu; rm.onkeydown=e=>{if(e.key==='Enter')ok()}; $('#ro').onclick=ok;
  if($('#ru')) $('#ru').onclick=e=>{const b=e.target.closest('button'); if(b){RKS.e=b.dataset.e;neu()}}; neu() }
function rkListe(){ rkSumme();
  const l=$('#rl'); l.innerHTML=`<div class="zk"><h2>Zutaten</h2><span>${RK.length?'Menge antippen zum Ändern':''}</span></div>`+(RK.length?RK.map(x=>{ const v=rkWert(x); return `<div class="z rkz" data-id="${esc(x.id)}"><div class="n">${esc(v?v.d.name:x.db)}<small class="${v?'':'un'}">${v?kc(v.kcal)+' kcal · '+gr(v.eiweiss)+' g Eiweiß · '+gr(v.kh)+' g KH · '+gr(v.fett)+' g Fett':'⚠ nicht mehr gespeichert, nicht mitgezählt'}</small></div>${v?`<label class="m"><input inputmode="decimal" enterkeyhint="done" autocomplete="off" aria-label="Menge ${esc(v.d.name)}"><span>${esc(x.einheit)}</span></label>`:''}<button class="weg" aria-label="${esc(x.db)} entfernen">✕</button></div>`}).join(''):'<div class="leer" style="padding:26px 10px"><b>Noch keine Zutaten</b>Suche oben eine Zutat oder scanne ein Produkt.</div>');
  $$('.rkz',l).forEach(row=>{ const x=RK.find(y=>y.id===row.dataset.id), inp=$('input',row); if(!inp)return;
    inp.value=eingTxt(x.menge,x.einheit); inp.style.width=Math.max(34,Math.min(92,inp.value.length*10.5+8))+'px';
    inp.onfocus=()=>inp.select(); inp.onkeydown=e=>{if(e.key==='Enter')inp.blur()};
    inp.oninput=()=>{ const v=zahl(inp.value); if(!(v>0)||v>1e5) return; x.menge=v; rkMerk(); rkSummeUndZeile(row,x); inp.style.width=Math.max(34,Math.min(92,inp.value.length*10.5+8))+'px' };
    inp.onblur=()=>{ if(!(zahl(inp.value)>0)) return rkListe(); if(x.einheit==='Stück'&&istPW(x.db)){ const g=ganz(zahl(inp.value)); if(g!==x.menge){ x.menge=g; rkMerk(); rkListe() } } } });
  $$('.rkz .weg',l).forEach(b=>b.onclick=()=>{ const id=b.closest('.z').dataset.id, x=RK.find(y=>y.id===id); RK=RK.filter(y=>y.id!==id); rkMerk(); rkSeite(); toast('„'+x.db+'“ entfernt') }) }
// Menge geändert: nur Summe und die Zeile auffrischen, damit das Eingabefeld den Fokus behält
function rkSummeUndZeile(row,x){ rkSumme(); const v=rkWert(x), sm=$('small',row); if(v&&sm) sm.textContent=kc(v.kcal)+' kcal · '+gr(v.eiweiss)+' g Eiweiß · '+gr(v.kh)+' g KH · '+gr(v.fett)+' g Fett' }
function rkSumme(){ const sum={kcal:0,eiweiss:0,kh:0,fett:0,gesFett:0,ballast:0}, fehlt={gesFett:0,ballast:0}; let unbekannt=0;
  RK.forEach(x=>{ const v=rkWert(x); if(!v){unbekannt++;return} NK.forEach(k=>sum[k]+=v[k]||0); ['gesFett','ballast'].forEach(k=>{ if(v[k]==null) fehlt[k]++; else sum[k]+=v[k] }) });
  const gs=RK.length-unbekannt, voll=RK.length&&gs>0;
  const teil=k=>fehlt[k]>=gs?'':fehlt[k]?' (mind.)':'';
  $('#rsum').innerHTML=voll?'<div class="naehr"><div class="nz ges" style="border-top:0"><h2>Summe <small>für '+(RK.length===1?'1 Zutat':RK.length+' Zutaten')+'</small></h2>'+[['kcal','kcal',kc(sum.kcal)],['eiweiss','Eiweiß',gr(sum.eiweiss)+' g'],['kh','Kohlenh.',gr(sum.kh)+' g'],['fett','Fett',gr(sum.fett)+' g']].map(([k,t,v])=>'<div class="'+(k==='eiweiss'?'p':'')+'"><b'+(v.length>7?' style="font-size:13.5px"':'')+'>'+v+'</b><span>'+t+'</span></div>').join('')+'</div></div>'
   +'<p class="fuss" id="rfx">'+(fehlt.gesFett<gs?'davon gesättigte Fettsäuren: '+gr(sum.gesFett)+' g'+teil('gesFett'):'')+(fehlt.ballast<gs?(fehlt.gesFett<gs?' · ':'')+'Ballaststoffe: '+gr(sum.ballast)+' g'+teil('ballast'):'')+(fehlt.gesFett&&fehlt.gesFett<gs||fehlt.ballast&&fehlt.ballast<gs?'<br>„mind.“: Für manche Zutaten ist dieser Wert nicht hinterlegt.':'')+'</p>'
   +(unbekannt?'<div class="warn">⚠ '+(unbekannt===1?'1 Zutat ist':unbekannt+' Zutaten sind')+' nicht mitgezählt, weil das Produkt nicht mehr gespeichert ist.</div>':''):'' }

/* ---------- Navigation & Start ---------- */
function route(){ zu(); const m=location.hash.match(/^#\/r\/(.+)$/); if(m) detail(decodeURIComponent(m[1])); else { akt=null; $('#detail').hidden=true; $('#detail').innerHTML=''; $('#liste').hidden=$('#tabs').hidden=false; listeZeichnen(); scrollTo(0,scrollY0) } }
document.addEventListener('click',e=>{const a=e.target.closest('a.karte'); if(a){e.preventDefault();scrollY0=scrollY;history.pushState({ausListe:1},'',a.getAttribute('href'));route()}});
addEventListener('popstate',route); addEventListener('hashchange',route);
async function laden(){ const [a,b]=await Promise.all(['data/rezepte.json','data/naehrwerte-db.json'].map(u=>fetch(u).then(r=>{if(!r.ok)throw 0;return r.json()}))); D=a; DB0=b.zutaten; dbNeu(); TG=b.tauschgruppen||{}; ladezeit=Date.now() }
history.scrollRestoration='manual';
laden().then(()=>{route(); if('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').then(()=>navigator.serviceWorker.ready).then(r=>setTimeout(()=>r.active?.postMessage('fotos'),1500)).catch(()=>{}); navigator.storage?.persist?.().catch(()=>{}) })
 .catch(()=>{$('#liste').innerHTML='<div class="leer"><b>Rezepte konnten nicht geladen werden</b>Prüfe die Internetverbindung.<br><button class="chip" style="margin-top:14px" onclick="location.reload()">Neu laden</button></div>'});
// Beim Zurückkehren in die App nach neuen Rezepten schauen
document.addEventListener('visibilitychange',()=>{ if(!document.hidden&&ladezeit&&Date.now()-ladezeit>6e5){ const alt=JSON.stringify(D); laden().then(()=>{ if(JSON.stringify(D)!==alt){ if(!akt&&$('#sheet').hidden) listeZeichnen(); navigator.serviceWorker?.controller?.postMessage('fotos') } }).catch(()=>{}) } });
