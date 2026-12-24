// Offline-Speicher: Seite und Rezepte immer zuerst frisch aus dem Netz, sonst aus dem Speicher. Fotos zuerst aus dem Speicher.
const SHELL='rezepte-shell-v15', FOTOS='rezepte-fotos-v1';
const DATEIEN=['./','style.css','app.js','manifest.webmanifest','data/rezepte.json','data/naehrwerte-db.json','icons/icon-192.png','icons/apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(SHELL).then(c=>c.addAll(DATEIEN.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('rezepte-')&&x!==SHELL&&x!==FOTOS).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
async function fotosLaden(){
  const r=await caches.match('data/rezepte.json')||await fetch('data/rezepte.json'); const d=await r.clone().json(); const c=await caches.open(FOTOS);
  const u=d.rezepte.filter(x=>x.foto).flatMap(x=>['fotos/klein/'+x.foto,'fotos/'+x.foto]);
  try{const z=await (await caches.match('data/naehrwerte-db.json')||await fetch('data/naehrwerte-db.json')).clone().json(); u.push(...z.zutaten.filter(x=>x.bild).map(x=>'fotos/zutaten/'+x.bild.datei),'lib/zxing-reader-3.1.9.js','lib/zxing_reader-3.1.9.wasm')}catch(_){}
  for(const x of u){ if(!await c.match(x)){ try{const a=await fetch(x); if(a.ok) await c.put(x,a)}catch(_){return} } }
}
self.addEventListener('message',e=>{if(e.data==='fotos')e.waitUntil(fotosLaden())});
async function netzZuerst(req){
  const c=await caches.open(SHELL); const ziel=req.mode==='navigate'?'./':req;
  const netz=fetch(req.url,{cache:'no-cache'}).then(a=>{if(a.ok)c.put(ziel,a.clone());return a});
  netz.catch(()=>{});
  const zeit=new Promise(r=>setTimeout(r,3500));
  try{const a=await Promise.race([netz,zeit]); if(a&&a.ok) return a}catch(_){}
  return (await c.match(ziel,{ignoreSearch:true}))||netz;
}
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url); if(e.request.method!=='GET'||u.origin!==location.origin||!u.href.startsWith(self.registration.scope)) return;
  if(/\/(fotos|lib)\//.test(u.pathname)) e.respondWith(caches.open(FOTOS).then(async c=>await c.match(e.request)||fetch(e.request).then(a=>{if(a.ok)c.put(e.request,a.clone());return a})));
  else e.respondWith(netzZuerst(e.request));
});
