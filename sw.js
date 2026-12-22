const C='libreta-v15',F=['./','index.html','manifest.json','icon4-192.png','icon4-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>Promise.allSettled(F.map(f=>c.add(new Request(f,{cache:'reload'}))))).then(()=>skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!=C&&n!='share').map(n=>caches.delete(n)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);
if(q.method=='POST'&&u.searchParams.has('share'))return e.respondWith((async()=>{const f=(await q.formData()).get('img');if(f)await(await caches.open('share')).put('img',new Response(f));return Response.redirect('./?share=1',303)})());
if(q.method!='GET'||['www.googleapis.com','accounts.google.com','www.datos.gov.co'].includes(u.hostname))return;
const own=u.origin==location.origin,save=r=>{if(r.ok||r.type=='opaque'){const k=r.clone();caches.open(C).then(c=>c.put(q,k))}return r};
e.respondWith(own?fetch(q,{cache:'no-cache'}).then(save).catch(()=>caches.match(q,{ignoreSearch:true})):caches.match(q).then(h=>h||fetch(q).then(save)))});
