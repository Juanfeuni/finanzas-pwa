const C='libreta-v23',F=['./','index.html','manifest.json','icon4-192.png','icon4-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>Promise.allSettled(F.map(f=>c.add(new Request(f,{cache:'reload'}))))).then(()=>skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!=C&&n!='share').map(n=>caches.delete(n)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);
if(q.method=='POST'&&u.searchParams.has('share'))return e.respondWith((async()=>{const f=(await q.formData()).get('img');if(f)await(await caches.open('share')).put('img',new Response(f));return Response.redirect('./?share=1',303)})());
if(q.method!='GET'||['www.googleapis.com','accounts.google.com','www.datos.gov.co'].includes(u.hostname))return;
const own=u.origin==location.origin,save=r=>{if(r.ok||r.type=='opaque'){const k=r.clone();caches.open(C).then(c=>c.put(q,k))}return r};
e.respondWith(own?fetch(q,{cache:'no-cache'}).then(save).catch(()=>caches.match(q,{ignoreSearch:true})):caches.match(q).then(h=>h||fetch(q).then(save)))});
const idb=()=>new Promise((ok,no)=>{const r=indexedDB.open('libreta',1);r.onupgradeneeded=()=>r.result.createObjectStore('s');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const rq=r=>new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
async function avisar(){if(self.Notification?.permission!='granted')return;const db=await idb(),st=m=>db.transaction('s',m).objectStore('s');
const L=await rq(st().get('avisos'))||[],seen=await rq(st().get('vistos'))||{},day=new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
for(const a of L)if(a.from<=day&&seen[a.id]!=day){await registration.showNotification(a.title,{body:a.body,tag:a.id,icon:'icon4-192.png'});seen[a.id]=day}
await rq(st('readwrite').put(seen,'vistos'));db.close()}
self.addEventListener('periodicsync',e=>{if(e.tag=='avisos')e.waitUntil(avisar())});
self.addEventListener('message',e=>{if(e.data=='avisos')e.waitUntil(avisar())});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window'}).then(w=>w[0]?w[0].focus():clients.openWindow('./')))});
