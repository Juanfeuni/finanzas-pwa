const C='libreta-v1',F=['./','index.html','app.js','manifest.json','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);
if(q.method=='POST'&&u.searchParams.has('share'))return e.respondWith((async()=>{const f=(await q.formData()).get('img');if(f)await(await caches.open('share')).put('img',new Response(f));return Response.redirect('./?share=1',303)})());
if(q.method!='GET')return;
e.respondWith(caches.match(q,{ignoreSearch:u.origin==location.origin}).then(h=>h||fetch(q).then(r=>{const k=r.clone();caches.open(C).then(c=>c.put(q,k));return r})))});
