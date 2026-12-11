const SHELL='mn-shell-v1',LIB='mn-lib-v1',MAP='mn-map-v1';
const FILES=["./", "index.html", "manifest.json", "icon-192.png", "icon-512.png", "apple-touch-icon.png", "https://cdn.tailwindcss.com", "https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css", "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap", "https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.css", "https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.js"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(SHELL).then(c=>Promise.allSettled(FILES.map(async u=>{
  const r=await fetch(new Request(u,{cache:'reload',mode:u.startsWith('https://cdn.tailwind')?'no-cors':'cors'}));
  if(r.ok||r.type==='opaque')await c.put(u,r);}))).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>![SHELL,LIB,MAP].includes(n)).map(n=>caches.delete(n)))).then(()=>self.clients.claim()));});
const keep=async(name,req,res)=>{if(res.ok||res.type==='opaque'){const c=await caches.open(name);await c.put(req,res.clone());
  if(name===MAP){const k=await c.keys();for(let i=0;i<k.length-800;i++)await c.delete(k[i]);}}return res;};
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!=='GET')return;
  // halaman: cuba internet dulu, guna simpanan bila offline
  if(q.mode==='navigate'){e.respondWith(fetch(q).then(r=>keep(SHELL,'index.html',r)).catch(()=>caches.match('index.html')));return;}
  const tile=/tiles\.openfreemap\.org|tile\.openstreetmap\.org/.test(u.host);
  const lib=u.origin===location.origin||/cdn\.|cdnjs|unpkg|jsdelivr|fonts\.(googleapis|gstatic)/.test(u.host);
  if(!tile&&!lib)return;
  e.respondWith(caches.match(q).then(hit=>{const net=fetch(q).then(r=>keep(tile?MAP:LIB,q,r));
    if(hit){net.catch(()=>{});return hit;}return net;}));});
